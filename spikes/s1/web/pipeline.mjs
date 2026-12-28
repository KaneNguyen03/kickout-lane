const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const CROP = 224;
const YOLO = 416;
const FRAME = { width: 1280, height: 720 };

let ort;
let backbone;
let yolox;
let frames = [];
let config;

const now = () => performance.now();

const busyWait = (ms) => {
  const end = now() + ms;
  while (now() < end) {
    continue;
  }
};

export const kernel = () => {
  const start = now();
  let total = 0;
  for (let i = 1; i < 4_000_000; i += 1) {
    total += Math.sqrt(i) % 7;
  }
  return { ms: now() - start, total };
};

const benchmarkIndex = () => {
  const start = now();
  let rounds = 0;
  while (now() - start < 250) {
    const values = new Array(10_000);
    for (let i = 0; i < values.length; i += 1) {
      values[i] = i * 2;
    }
    rounds += 1;
  }
  return Math.round((rounds * 1000) / (now() - start));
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

const classicalBoxes = (data, width, height, minimumShare) => {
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
  const cloth = border.map((values) => {
    values.sort((a, b) => a - b);
    return values[values.length >> 1];
  });
  const score = new Uint8Array(width * height);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < score.length; i += 1) {
    const at = i * 4;
    const red = data[at];
    const green = data[at + 1];
    const blue = data[at + 2];
    const brighter =
      Math.max(red, green, blue) - Math.max(cloth[0], cloth[1], cloth[2]);
    const colour =
      Math.max(red, green, blue) -
      Math.min(red, green, blue) -
      (Math.max(...cloth) - Math.min(...cloth));
    const value = Math.max(0, Math.min(255, Math.max(brighter, colour)));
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
    label[start] = boxes.length;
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
        label[next] = boxes.length;
        queue[tail++] = next;
      }
    }
    if (tail >= minimumShare * mask.length) {
      boxes.push([left, top, right - left + 1, bottom - top + 1]);
    }
  }
  return boxes;
};

const locate = (frame, width) => {
  const height = Math.round((frame.height * width) / frame.width);
  const data = pixels(frame, 0, 0, frame.width, frame.height, width, height);
  if (config.plantSleepMs) {
    busyWait(config.plantSleepMs);
  }
  const scale = frame.width / width;
  return classicalBoxes(data, width, height, config.minimumShare).map((box) =>
    box.map((value) => value * scale),
  );
};

const verify = async (frame, boxes) => {
  const count = config.crops ?? 2;
  const chosen = [...boxes, [0, 0, CROP, CROP], [0, 0, CROP, CROP]].slice(
    0,
    count,
  );
  const input = new Float32Array(count * 3 * CROP * CROP);
  chosen.forEach(([x, y, w, h], index) => {
    const data = pixels(
      frame,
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
  });
  const tensor = new ort.Tensor("float32", input, [count, 3, CROP, CROP]);
  const outputs = await backbone.run({ image: tensor });
  return Object.values(outputs).map((output) => output.dims);
};

const detect = async (frame) => {
  const data = pixels(frame, 0, 0, frame.width, frame.height, YOLO, YOLO);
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
  const boxes = locate(frame, config.locatorWidth);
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
  };
};

export const load = async (settings) => {
  config = settings;
  const t0 = now();
  ort = await import(settings.runtime);
  ort.env.wasm.wasmPaths = "/ort/";
  ort.env.wasm.numThreads = settings.threads;
  ort.env.wasm.proxy = false;
  const providers = settings.webgpu ? ["webgpu"] : ["wasm"];
  const t1 = now();
  if (settings.models !== false) {
    backbone = await ort.InferenceSession.create("/models/backbone.onnx", {
      executionProviders: providers,
    });
    yolox = await ort.InferenceSession.create("/models/yolox_nano.onnx", {
      executionProviders: providers,
    });
  }
  const t2 = now();
  frames = await Promise.all(
    settings.frames.map(async (url) =>
      createImageBitmap(await (await fetch(url)).blob()),
    ),
  );
  frames = frames.map((picture) => {
    const canvas = new OffscreenCanvas(FRAME.width, FRAME.height);
    const context = canvas.getContext("2d");
    context.fillStyle = "#16191c";
    context.fillRect(0, 0, FRAME.width, FRAME.height);
    const height = FRAME.height * 0.9;
    const width = (picture.width * height) / picture.height;
    context.drawImage(
      picture,
      (FRAME.width - width) / 2,
      FRAME.height * 0.05,
      width,
      height,
    );
    return canvas.transferToImageBitmap();
  });
  const first = await iteration(0);
  const gpu = self.navigator.gpu
    ? await self.navigator.gpu.requestAdapter()
    : null;
  return {
    runtimeMs: t1 - t0,
    sessionsMs: t2 - t1,
    first,
    isolated: self.crossOriginIsolated,
    sharedMemory: typeof SharedArrayBuffer !== "undefined",
    threadsAsked: settings.threads,
    threadsSet: ort.env.wasm.numThreads,
    hardwareConcurrency: self.navigator.hardwareConcurrency,
    webgpuAdapter: gpu !== null,
    benchmarkIndex: benchmarkIndex(),
    kernel: kernel().ms,
  };
};

export const warm = async (count) => {
  const rows = [];
  const start = now();
  for (let index = 1; index <= count; index += 1) {
    rows.push(await iteration(index));
  }
  return { rows, wallMs: now() - start, kernel: kernel().ms };
};

export const locateAll = async (urls) => {
  const found = [];
  for (const url of urls) {
    const picture = await createImageBitmap(await (await fetch(url)).blob());
    const height = Math.round(
      (picture.height * config.locatorWidth) / picture.width,
    );
    const data = pixels(
      picture,
      0,
      0,
      picture.width,
      picture.height,
      config.locatorWidth,
      height,
    );
    const scale = picture.width / config.locatorWidth;
    found.push(
      classicalBoxes(
        data,
        config.locatorWidth,
        height,
        config.minimumShare,
      ).map((box) => box.map((value) => value * scale)),
    );
  }
  return found;
};
