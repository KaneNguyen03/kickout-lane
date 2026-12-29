const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const CROP = 224;
const YOLO = 416;
const FRAME = { width: 1280, height: 720 };
const BELT = "#16191c";
const NO_SPINNING = {
  session: { intra_op: { allow_spinning: "0" }, force_spinning_stop: "1" },
};

let ort;
let backbone;
let yolox;
let frames = [];
let config;

const now = () =>
  config?.coarseClockMs
    ? Math.floor(performance.now() / config.coarseClockMs) *
      config.coarseClockMs
    : performance.now();

const busyWait = (ms) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    continue;
  }
};

export const kernel = () => {
  const start = performance.now();
  let total = 0;
  for (let i = 1; i < 4_000_000; i += 1) {
    total += Math.sqrt(i) % 7;
  }
  return { ms: performance.now() - start, total };
};

const clockStep = () => {
  let smallest = Infinity;
  let last = now();
  const end = performance.now() + 20;
  while (performance.now() < end) {
    const value = now();
    if (value > last) {
      smallest = Math.min(smallest, value - last);
      last = value;
    }
  }
  return smallest;
};

const benchmarkIndex = () => {
  const start = performance.now();
  let rounds = 0;
  while (performance.now() - start < 250) {
    const values = new Array(10_000);
    for (let i = 0; i < values.length; i += 1) {
      values[i] = i * 2;
    }
    rounds += 1;
  }
  return Math.round((rounds * 1000) / (performance.now() - start));
};

const pixels = (source, sx, sy, sw, sh, width, height) => {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(source, sx, sy, sw, sh, 0, 0, width, height);
  return context.getImageData(0, 0, width, height).data;
};

const otsu = (histogram, count) => {
  let sum = 0;
  for (let level = 0; level < 256; level += 1) {
    sum += level * histogram[level];
  }
  let below = 0;
  let belowSum = 0;
  let best = 0;
  let level = 0;
  for (let t = 0; t < 256; t += 1) {
    below += histogram[t];
    if (below === 0 || below === count) {
      continue;
    }
    belowSum += t * histogram[t];
    const above = count - below;
    const spread =
      below * above * (belowSum / below - (sum - belowSum) / above) ** 2;
    if (spread > best) {
      best = spread;
      level = t;
    }
  }
  return level;
};

const morph = (mask, width, height, radius, keep) => {
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = keep;
      for (let dy = -radius; dy <= radius && value === keep; dy += 1) {
        const row = Math.min(height - 1, Math.max(0, y + dy)) * width;
        for (let dx = -radius; dx <= radius; dx += 1) {
          const column = Math.min(width - 1, Math.max(0, x + dx));
          if (mask[row + column] !== keep) {
            value = 1 - keep;
            break;
          }
        }
      }
      out[y * width + x] = value;
    }
  }
  return out;
};

const borderCloth = (data, width, height) => {
  const edge = Math.max(2, Math.round(Math.min(width, height) * 0.03));
  const border = [[], [], []];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (x < edge || y < edge || x >= width - edge || y >= height - edge) {
        const at = (y * width + x) * 4;
        border[0].push(data[at]);
        border[1].push(data[at + 1]);
        border[2].push(data[at + 2]);
      }
    }
  }
  return border.map((values) => {
    values.sort((a, b) => a - b);
    return values[values.length >> 1];
  });
};

const classicalBoxes = (data, width, height, minimumPixels, cloth) => {
  const score = new Uint8Array(width * height);
  const histogram = new Uint32Array(256);
  const clothTop = Math.max(...cloth);
  const clothColour = clothTop - Math.min(...cloth);
  for (let i = 0; i < score.length; i += 1) {
    const at = i * 4;
    const top = Math.max(data[at], data[at + 1], data[at + 2]);
    const colour = top - Math.min(data[at], data[at + 1], data[at + 2]);
    const value = Math.max(
      0,
      Math.min(255, Math.max(top - clothTop, colour - clothColour)),
    );
    score[i] = value;
    histogram[value] += 1;
  }
  const level = otsu(histogram, score.length);
  let mask = new Uint8Array(score.length);
  for (let i = 0; i < score.length; i += 1) {
    mask[i] = score[i] > level ? 1 : 0;
  }
  mask = morph(morph(mask, width, height, 1, 1), width, height, 1, 0);
  const label = new Int32Array(mask.length).fill(-1);
  const boxes = [];
  const queue = new Int32Array(mask.length);
  for (let start = 0; start < mask.length; start += 1) {
    if (mask[start] === 0 || label[start] !== -1) {
      continue;
    }
    let head = 0;
    let tail = 0;
    queue[tail++] = start;
    label[start] = start;
    let left = width;
    let top = height;
    let right = 0;
    let bottom = 0;
    while (head < tail) {
      const at = queue[head++];
      const x = at % width;
      const y = (at - x) / width;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      for (const next of [at - 1, at + 1, at - width, at + width]) {
        if (next < 0 || next >= mask.length || mask[next] === 0) {
          continue;
        }
        if (Math.abs((next % width) - x) > 1 || label[next] !== -1) {
          continue;
        }
        label[next] = start;
        queue[tail++] = next;
      }
    }
    if (tail >= minimumPixels) {
      boxes.push([left, top, right - left + 1, bottom - top + 1]);
    }
  }
  return boxes;
};

const iou = (p, q) => {
  const x = Math.max(p[0], q[0]);
  const y = Math.max(p[1], q[1]);
  const w = Math.min(p[0] + p[2], q[0] + q[2]) - x;
  const h = Math.min(p[1] + p[3], q[1] + q[3]) - y;
  const inter = w > 0 && h > 0 ? w * h : 0;
  return inter / (p[2] * p[3] + q[2] * q[3] - inter);
};

export const partsFound = (found, expected) => {
  if (found.length !== expected.length) {
    return false;
  }
  const free = new Set(found.keys());
  return expected.every((box) => {
    const match = [...free].find((index) => iou(box, found[index]) >= 0.5);
    if (match === undefined) {
      return false;
    }
    free.delete(match);
    return true;
  });
};

const photographCloth = (picture) => {
  const height = Math.round((picture.height * 416) / picture.width);
  return borderCloth(
    pixels(picture, 0, 0, picture.width, picture.height, 416, height),
    416,
    height,
  );
};

const frameOf = (picture, item, firstMeasurement) => {
  const canvas = new OffscreenCanvas(FRAME.width, FRAME.height);
  const context = canvas.getContext("2d");
  const cloth = photographCloth(picture);
  const fill = firstMeasurement ? 0.9 : 1;
  const scale = Math.min(
    (FRAME.height * fill) / picture.height,
    FRAME.width / picture.width,
  );
  const width = picture.width * scale;
  const height = picture.height * scale;
  const left = (FRAME.width - width) / 2;
  const top = (FRAME.height - height) / 2;
  context.fillStyle = firstMeasurement ? BELT : `rgb(${cloth.join(",")})`;
  context.fillRect(0, 0, FRAME.width, FRAME.height);
  context.drawImage(picture, left, top, width, height);
  return {
    bitmap: canvas.transferToImageBitmap(),
    cloth: firstMeasurement ? null : cloth,
    share: firstMeasurement ? 0.002 : item.share,
    photographShare: firstMeasurement
      ? 1
      : (width * height) / (FRAME.width * FRAME.height),
    expected: item.boxes.map(([x, y, w, h]) => [
      left + x * scale,
      top + y * scale,
      w * scale,
      h * scale,
    ]),
    toPhotograph: (box) => [
      (box[0] - left) / scale,
      (box[1] - top) / scale,
      box[2] / scale,
      box[3] / scale,
    ],
  };
};

const locate = (frame, width) => {
  const source = frame.bitmap;
  const height = Math.round((source.height * width) / source.width);
  const data = pixels(source, 0, 0, source.width, source.height, width, height);
  if (config.plantSleepMs) {
    busyWait(config.plantSleepMs);
  }
  const scale = source.width / width;
  const minimumPixels = frame.share * frame.photographShare * width * height;
  return classicalBoxes(
    data,
    width,
    height,
    minimumPixels,
    frame.cloth ?? borderCloth(data, width, height),
  ).map((box) => box.map((value) => value * scale));
};

const verify = async (frame, boxes) => {
  const count = config.crops;
  const input = new Float32Array(count * 3 * CROP * CROP);
  for (let index = 0; index < count; index += 1) {
    const [x, y, w, h] = boxes.length
      ? boxes[index % boxes.length]
      : [0, 0, CROP, CROP];
    const data = pixels(
      frame.bitmap,
      x,
      y,
      Math.max(1, w),
      Math.max(1, h),
      CROP,
      CROP,
    );
    const base = index * 3 * CROP * CROP;
    for (let i = 0; i < CROP * CROP; i += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        input[base + channel * CROP * CROP + i] =
          (data[i * 4 + channel] / 255 - MEAN[channel]) / STD[channel];
      }
    }
  }
  const tensor = new ort.Tensor("float32", input, [count, 3, CROP, CROP]);
  const outputs = await backbone.run({ image: tensor });
  return Object.values(outputs).map((output) => output.dims);
};

const detect = async (frame) => {
  const source = frame.bitmap;
  const data = pixels(source, 0, 0, source.width, source.height, YOLO, YOLO);
  const input = new Float32Array(3 * YOLO * YOLO);
  for (let i = 0; i < YOLO * YOLO; i += 1) {
    input[i] = data[i * 4 + 2];
    input[YOLO * YOLO + i] = data[i * 4 + 1];
    input[2 * YOLO * YOLO + i] = data[i * 4];
  }
  const name = yolox.inputNames[0];
  const outputs = await yolox.run({
    [name]: new ort.Tensor("float32", input, [1, 3, YOLO, YOLO]),
  });
  const rows = Object.values(outputs)[0];
  let found = 0;
  for (let at = 4; at < rows.data.length; at += rows.dims[2]) {
    if (rows.data[at] > 0.3) {
      found += 1;
    }
  }
  return found;
};

const iteration = async (index) => {
  const frame = frames[index % frames.length];
  const t0 = now();
  const boxes = config.locator ? locate(frame, config.locatorWidth) : [];
  const t1 = now();
  if (backbone) {
    await verify(frame, boxes);
  }
  const t2 = now();
  if (yolox) {
    await detect(frame);
  }
  const t3 = now();
  return {
    locator: t1 - t0,
    verifier: t2 - t1,
    yolox: t3 - t2,
    pipeline: t2 - t0,
    boxes: boxes.length,
    found: config.locator && partsFound(boxes, frame.expected),
  };
};

const picture = async (url) =>
  createImageBitmap(await (await fetch(url)).blob());

export const load = async (settings) => {
  config = settings;
  const t0 = performance.now();
  ort = await import(settings.runtime);
  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = settings.threads;
  ort.env.wasm.proxy = false;
  const options = {
    executionProviders: ["wasm"],
    ...(settings.noSpinning ? { extra: NO_SPINNING } : {}),
  };
  const t1 = performance.now();
  backbone = settings.verifier
    ? await ort.InferenceSession.create("/models/backbone.onnx", options)
    : null;
  yolox = settings.yolox
    ? await ort.InferenceSession.create("/models/yolox_nano.onnx", options)
    : null;
  const t2 = performance.now();
  frames = await Promise.all(
    settings.frames.map(async (item) =>
      frameOf(await picture(item.url), item, settings.firstMeasurement),
    ),
  );
  const first = await iteration(0);
  return {
    runtimeMs: t1 - t0,
    sessionsMs: t2 - t1,
    first,
    isolated: self.crossOriginIsolated,
    threadsAsked: settings.threads,
    threadsSet: ort.env.wasm.numThreads,
    hardwareConcurrency: self.navigator.hardwareConcurrency,
    clockStep: clockStep(),
    benchmarkIndex: benchmarkIndex(),
    kernel: kernel().ms,
  };
};

export const warm = async (count) => {
  const rows = [];
  const start = performance.now();
  for (let index = 1; index <= count; index += 1) {
    rows.push(await iteration(index));
  }
  return {
    rows,
    wallMs: performance.now() - start,
    clockStep: clockStep(),
    kernel: kernel().ms,
  };
};

export const locateAll = async (items, width, framed) => {
  const found = [];
  for (const item of items) {
    const bitmap = await picture(item.url);
    if (framed) {
      const frame = frameOf(bitmap, item, false);
      found.push(locate(frame, width).map(frame.toPhotograph));
      continue;
    }
    const height = Math.round((bitmap.height * width) / bitmap.width);
    const data = pixels(
      bitmap,
      0,
      0,
      bitmap.width,
      bitmap.height,
      width,
      height,
    );
    const scale = bitmap.width / width;
    found.push(
      classicalBoxes(
        data,
        width,
        height,
        item.share * width * height,
        borderCloth(data, width, height),
      ).map((box) => box.map((value) => value * scale)),
    );
  }
  return found;
};
