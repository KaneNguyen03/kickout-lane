import type { Rgb } from "./image.ts";

export const ZIGZAG = Uint8Array.from([
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40,
  48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29,
  22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54,
  47, 55, 62, 63,
]);

const F0298 = 2446;
const F0390 = 3196;
const F0541 = 4433;
const F0765 = 6270;
const F0899 = 7373;
const F1175 = 9633;
const F1501 = 12299;
const F1847 = 15137;
const F1961 = 16069;
const F2053 = 16819;
const F2562 = 20995;
const F3072 = 25172;

const POST_IDCT = Uint8Array.from({ length: 1024 }, (_, index) => {
  const value = index < 512 ? index : index - 1024;
  return Math.max(0, Math.min(255, value + 128));
});

const workspace = new Int32Array(64);

export const inverseDct = (
  coefficients: Int32Array,
  quant: Int32Array,
  out: Uint8Array,
  offset: number,
  stride: number,
) => {
  const ws = workspace;
  const c = coefficients;
  const q = quant;
  const limit = POST_IDCT;
  for (let col = 0; col < 8; col += 1) {
    if (
      (c[8 + col] ?? 0) === 0 &&
      (c[16 + col] ?? 0) === 0 &&
      (c[24 + col] ?? 0) === 0 &&
      (c[32 + col] ?? 0) === 0 &&
      (c[40 + col] ?? 0) === 0 &&
      (c[48 + col] ?? 0) === 0 &&
      (c[56 + col] ?? 0) === 0
    ) {
      const dc = ((c[col] ?? 0) * (q[col] ?? 0)) << 2;
      ws[col] = dc;
      ws[8 + col] = dc;
      ws[16 + col] = dc;
      ws[24 + col] = dc;
      ws[32 + col] = dc;
      ws[40 + col] = dc;
      ws[48 + col] = dc;
      ws[56 + col] = dc;
      continue;
    }
    let z2 = (c[16 + col] ?? 0) * (q[16 + col] ?? 0);
    let z3 = (c[48 + col] ?? 0) * (q[48 + col] ?? 0);
    let z1 = (z2 + z3) * F0541;
    let tmp2 = z1 - z3 * F1847;
    let tmp3 = z1 + z2 * F0765;
    z2 = (c[col] ?? 0) * (q[col] ?? 0);
    z3 = (c[32 + col] ?? 0) * (q[32 + col] ?? 0);
    let tmp0 = (z2 + z3) * 8192;
    let tmp1 = (z2 - z3) * 8192;
    const tmp10 = tmp0 + tmp3;
    const tmp13 = tmp0 - tmp3;
    const tmp11 = tmp1 + tmp2;
    const tmp12 = tmp1 - tmp2;
    tmp0 = (c[56 + col] ?? 0) * (q[56 + col] ?? 0);
    tmp1 = (c[40 + col] ?? 0) * (q[40 + col] ?? 0);
    tmp2 = (c[24 + col] ?? 0) * (q[24 + col] ?? 0);
    tmp3 = (c[8 + col] ?? 0) * (q[8 + col] ?? 0);
    z1 = tmp0 + tmp3;
    z2 = tmp1 + tmp2;
    z3 = tmp0 + tmp2;
    let z4 = tmp1 + tmp3;
    const z5 = (z3 + z4) * F1175;
    tmp0 *= F0298;
    tmp1 *= F2053;
    tmp2 *= F3072;
    tmp3 *= F1501;
    z1 *= -F0899;
    z2 *= -F2562;
    z3 = z3 * -F1961 + z5;
    z4 = z4 * -F0390 + z5;
    tmp0 += z1 + z3;
    tmp1 += z2 + z4;
    tmp2 += z2 + z3;
    tmp3 += z1 + z4;
    ws[col] = (tmp10 + tmp3 + 1024) >> 11;
    ws[56 + col] = (tmp10 - tmp3 + 1024) >> 11;
    ws[8 + col] = (tmp11 + tmp2 + 1024) >> 11;
    ws[48 + col] = (tmp11 - tmp2 + 1024) >> 11;
    ws[16 + col] = (tmp12 + tmp1 + 1024) >> 11;
    ws[40 + col] = (tmp12 - tmp1 + 1024) >> 11;
    ws[24 + col] = (tmp13 + tmp0 + 1024) >> 11;
    ws[32 + col] = (tmp13 - tmp0 + 1024) >> 11;
  }
  for (let row = 0; row < 8; row += 1) {
    const b = row * 8;
    const t = offset + row * stride;
    const w0 = ws[b] ?? 0;
    const w1 = ws[b + 1] ?? 0;
    const w2 = ws[b + 2] ?? 0;
    const w3 = ws[b + 3] ?? 0;
    const w4 = ws[b + 4] ?? 0;
    const w5 = ws[b + 5] ?? 0;
    const w6 = ws[b + 6] ?? 0;
    const w7 = ws[b + 7] ?? 0;
    if ((w1 | w2 | w3 | w4 | w5 | w6 | w7) === 0) {
      const dc = limit[((w0 + 16) >> 5) & 1023] ?? 0;
      out.fill(dc, t, t + 8);
      continue;
    }
    let z1 = (w2 + w6) * F0541;
    const even2 = z1 - w6 * F1847;
    const even3 = z1 + w2 * F0765;
    const even0 = (w0 + w4) * 8192;
    const even1 = (w0 - w4) * 8192;
    const tmp10 = even0 + even3;
    const tmp13 = even0 - even3;
    const tmp11 = even1 + even2;
    const tmp12 = even1 - even2;
    z1 = w7 + w1;
    let z2 = w5 + w3;
    let z3 = w7 + w3;
    let z4 = w5 + w1;
    const z5 = (z3 + z4) * F1175;
    z1 *= -F0899;
    z2 *= -F2562;
    z3 = z3 * -F1961 + z5;
    z4 = z4 * -F0390 + z5;
    const tmp0 = w7 * F0298 + z1 + z3;
    const tmp1 = w5 * F2053 + z2 + z4;
    const tmp2 = w3 * F3072 + z2 + z3;
    const tmp3 = w1 * F1501 + z1 + z4;
    out[t] = limit[((tmp10 + tmp3 + 131072) >> 18) & 1023] ?? 0;
    out[t + 7] = limit[((tmp10 - tmp3 + 131072) >> 18) & 1023] ?? 0;
    out[t + 1] = limit[((tmp11 + tmp2 + 131072) >> 18) & 1023] ?? 0;
    out[t + 6] = limit[((tmp11 - tmp2 + 131072) >> 18) & 1023] ?? 0;
    out[t + 2] = limit[((tmp12 + tmp1 + 131072) >> 18) & 1023] ?? 0;
    out[t + 5] = limit[((tmp12 - tmp1 + 131072) >> 18) & 1023] ?? 0;
    out[t + 3] = limit[((tmp13 + tmp0 + 131072) >> 18) & 1023] ?? 0;
    out[t + 4] = limit[((tmp13 - tmp0 + 131072) >> 18) & 1023] ?? 0;
  }
};

const fdctPass = (
  data: Int32Array,
  first: number,
  step: number,
  oddShift: number,
  pass: number,
) => {
  const at = (i: number) => data[first + i * step] ?? 0;
  const d0 = at(0);
  const d1 = at(1);
  const d2 = at(2);
  const d3 = at(3);
  const d4 = at(4);
  const d5 = at(5);
  const d6 = at(6);
  const d7 = at(7);
  const tmp0 = d0 + d7;
  let tmp7 = d0 - d7;
  const tmp1 = d1 + d6;
  let tmp6 = d1 - d6;
  const tmp2 = d2 + d5;
  let tmp5 = d2 - d5;
  const tmp3 = d3 + d4;
  let tmp4 = d3 - d4;
  const tmp10 = tmp0 + tmp3;
  const tmp13 = tmp0 - tmp3;
  const tmp11 = tmp1 + tmp2;
  const tmp12 = tmp1 - tmp2;
  if (pass === 0) {
    data[first] = (tmp10 + tmp11) * 4;
    data[first + 4 * step] = (tmp10 - tmp11) * 4;
  } else {
    data[first] = (tmp10 + tmp11 + 2) >> 2;
    data[first + 4 * step] = (tmp10 - tmp11 + 2) >> 2;
  }
  const round = 1 << (oddShift - 1);
  let z1 = (tmp12 + tmp13) * F0541;
  data[first + 2 * step] = (z1 + tmp13 * F0765 + round) >> oddShift;
  data[first + 6 * step] = (z1 - tmp12 * F1847 + round) >> oddShift;
  z1 = tmp4 + tmp7;
  let z2 = tmp5 + tmp6;
  let z3 = tmp4 + tmp6;
  let z4 = tmp5 + tmp7;
  const z5 = (z3 + z4) * F1175;
  tmp4 *= F0298;
  tmp5 *= F2053;
  tmp6 *= F3072;
  tmp7 *= F1501;
  z1 *= -F0899;
  z2 *= -F2562;
  z3 = z3 * -F1961 + z5;
  z4 = z4 * -F0390 + z5;
  data[first + 7 * step] = (tmp4 + z1 + z3 + round) >> oddShift;
  data[first + 5 * step] = (tmp5 + z2 + z4 + round) >> oddShift;
  data[first + 3 * step] = (tmp6 + z2 + z3 + round) >> oddShift;
  data[first + step] = (tmp7 + z1 + z4 + round) >> oddShift;
};

export const forwardDct = (data: Int32Array) => {
  for (let row = 0; row < 8; row += 1) {
    fdctPass(data, row * 8, 1, 11, 0);
  }
  for (let col = 0; col < 8; col += 1) {
    fdctPass(data, col, 8, 15, 1);
  }
};

const fixed = (value: number) => Math.floor(value * 65536 + 0.5);

export const CR_R = Int32Array.from(
  { length: 256 },
  (_, i) => (fixed(1.402) * (i - 128) + 32768) >> 16,
);
export const CB_B = Int32Array.from(
  { length: 256 },
  (_, i) => (fixed(1.772) * (i - 128) + 32768) >> 16,
);
export const CR_G = Int32Array.from(
  { length: 256 },
  (_, i) => -fixed(0.71414) * (i - 128),
);
export const CB_G = Int32Array.from(
  { length: 256 },
  (_, i) => -fixed(0.34414) * (i - 128) + 32768,
);

export const byte = (value: number) =>
  value < 0 ? 0 : value > 255 ? 255 : value;

export const fancyUpsample = (
  plane: Uint8Array,
  stride: number,
  sampleWidth: number,
  sampleHeight: number,
  width: number,
  height: number,
): Uint8Array => {
  const out = new Uint8Array(width * height);
  const row = new Uint8Array(sampleWidth * 2);
  for (let y = 0; y < height; y += 1) {
    const inRow = y >> 1;
    const other =
      y & 1 ? Math.min(sampleHeight - 1, inRow + 1) : Math.max(0, inRow - 1);
    const near = inRow * stride;
    const far = other * stride;
    const sum = (x: number) =>
      (plane[near + x] ?? 0) * 3 + (plane[far + x] ?? 0);
    let thisSum = sum(0);
    let nextSum = sampleWidth > 1 ? sum(1) : thisSum;
    let lastSum = thisSum;
    row[0] = (thisSum * 4 + 8) >> 4;
    row[1] = (thisSum * 3 + nextSum + 7) >> 4;
    lastSum = thisSum;
    thisSum = nextSum;
    for (let x = 2; x < sampleWidth; x += 1) {
      nextSum = sum(x);
      row[2 * x - 2] = (thisSum * 3 + lastSum + 8) >> 4;
      row[2 * x - 1] = (thisSum * 3 + nextSum + 7) >> 4;
      lastSum = thisSum;
      thisSum = nextSum;
    }
    if (sampleWidth > 1) {
      row[2 * sampleWidth - 2] = (thisSum * 3 + lastSum + 8) >> 4;
      row[2 * sampleWidth - 1] = (thisSum * 4 + 7) >> 4;
    }
    out.set(row.subarray(0, width), y * width);
  }
  return out;
};

type Huffman = {
  lookup: Int32Array;
  maxCode: Int32Array;
  valueOffset: Int32Array;
  values: Uint8Array;
};

const buildHuffman = (counts: Uint8Array, values: Uint8Array): Huffman => {
  const maxCode = new Int32Array(18).fill(-1);
  const valueOffset = new Int32Array(18);
  const lookup = new Int32Array(512).fill(-1);
  let code = 0;
  let k = 0;
  for (let length = 1; length <= 16; length += 1) {
    const count = counts[length - 1] ?? 0;
    valueOffset[length] = k - code;
    for (let i = 0; i < count; i += 1) {
      if (length <= 9) {
        const shift = 9 - length;
        for (let fill = 0; fill < 1 << shift; fill += 1) {
          lookup[(code << shift) | fill] = (length << 8) | (values[k] ?? 0);
        }
      }
      code += 1;
      k += 1;
    }
    maxCode[length] = count ? code - 1 : -1;
    code <<= 1;
  }
  maxCode[17] = 0x7fffffff;
  return { lookup, maxCode, valueOffset, values };
};

class Bits {
  private buffer = 0;
  private count = 0;
  private hitMarker = false;
  private readonly data: Uint8Array;
  private position: number;

  constructor(data: Uint8Array, position: number) {
    this.data = data;
    this.position = position;
  }

  private fill() {
    while (this.count <= 24) {
      let next = 0;
      if (!this.hitMarker && this.position < this.data.length) {
        next = this.data[this.position] ?? 0;
        if (next === 0xff) {
          const after = this.data[this.position + 1] ?? 0;
          if (after === 0) {
            this.position += 2;
          } else {
            this.hitMarker = true;
            next = 0;
          }
        } else {
          this.position += 1;
        }
      }
      this.buffer = ((this.buffer << 8) | next) >>> 0;
      this.count += 8;
    }
  }

  peek(bits: number): number {
    if (this.count < bits) {
      this.fill();
    }
    return (this.buffer >>> (this.count - bits)) & ((1 << bits) - 1);
  }

  skip(bits: number) {
    this.count -= bits;
  }

  read(bits: number): number {
    if (bits === 0) {
      return 0;
    }
    const value = this.peek(bits);
    this.skip(bits);
    return value;
  }

  decode(table: Huffman): number {
    const look = table.lookup[this.peek(9)] ?? -1;
    if (look >= 0) {
      this.skip(look >> 8);
      return look & 255;
    }
    let code = this.read(1);
    let length = 1;
    while (code > (table.maxCode[length] ?? 0x7fffffff)) {
      code = (code << 1) | this.read(1);
      length += 1;
      if (length > 16) {
        throw new Error("a JPEG Huffman code is longer than 16 bits");
      }
    }
    return table.values[code + (table.valueOffset[length] ?? 0)] ?? 0;
  }

  restart() {
    this.buffer = 0;
    this.count = 0;
    this.hitMarker = false;
    while (
      this.position + 1 < this.data.length &&
      !(
        this.data[this.position] === 0xff &&
        (this.data[this.position + 1] ?? 0) >= 0xd0 &&
        (this.data[this.position + 1] ?? 0) <= 0xd7
      )
    ) {
      this.position += 1;
    }
    this.position += 2;
  }
}

const extend = (value: number, bits: number) =>
  bits === 0 ? 0 : value < 1 << (bits - 1) ? value - (1 << bits) + 1 : value;

type Component = {
  id: number;
  h: number;
  v: number;
  quantTable: number;
  dcTable: number;
  acTable: number;
  blocksWide: number;
  blocksHigh: number;
  plane: Uint8Array;
  previousDc: number;
};

export const decodeJpeg = (data: Uint8Array): Rgb => {
  const u16 = (at: number) => ((data[at] ?? 0) << 8) | (data[at + 1] ?? 0);
  if (u16(0) !== 0xffd8) {
    throw new Error("not a JPEG");
  }
  const quant: Int32Array[] = [];
  const dcTables: Huffman[] = [];
  const acTables: Huffman[] = [];
  const components: Component[] = [];
  let width = 0;
  let height = 0;
  let restartInterval = 0;
  let position = 2;
  let scanned = false;
  while (position < data.length && !scanned) {
    if (data[position] !== 0xff) {
      throw new Error("a JPEG marker is missing");
    }
    const marker = data[position + 1] ?? 0;
    const length = u16(position + 2);
    const start = position + 4;
    const end = position + 2 + length;
    if (marker === 0xdb) {
      let at = start;
      while (at < end) {
        const info = data[at] ?? 0;
        const wide = info >> 4;
        const table = new Int32Array(64);
        for (let i = 0; i < 64; i += 1) {
          table[ZIGZAG[i] ?? 0] = wide
            ? u16(at + 1 + 2 * i)
            : (data[at + 1 + i] ?? 0);
        }
        quant[info & 15] = table;
        at += 1 + (wide ? 128 : 64);
      }
    } else if (marker === 0xc4) {
      let at = start;
      while (at < end) {
        const info = data[at] ?? 0;
        const counts = data.subarray(at + 1, at + 17);
        const total = counts.reduce((sum, count) => sum + count, 0);
        const values = data.subarray(at + 17, at + 17 + total);
        (info >> 4 ? acTables : dcTables)[info & 15] = buildHuffman(
          counts,
          values,
        );
        at += 17 + total;
      }
    } else if (marker === 0xc0 || marker === 0xc1) {
      if (data[start] !== 8) {
        throw new Error("only 8-bit JPEGs are decoded");
      }
      height = u16(start + 1);
      width = u16(start + 3);
      const count = data[start + 5] ?? 0;
      for (let i = 0; i < count; i += 1) {
        const at = start + 6 + i * 3;
        const sampling = data[at + 1] ?? 0;
        components.push({
          id: data[at] ?? 0,
          h: sampling >> 4,
          v: sampling & 15,
          quantTable: data[at + 2] ?? 0,
          dcTable: 0,
          acTable: 0,
          blocksWide: 0,
          blocksHigh: 0,
          plane: new Uint8Array(0),
          previousDc: 0,
        });
      }
    } else if (
      marker >= 0xc2 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      throw new Error("only baseline sequential JPEGs are decoded");
    } else if (marker === 0xdd) {
      restartInterval = u16(start);
    } else if (marker === 0xda) {
      const count = data[start] ?? 0;
      for (let i = 0; i < count; i += 1) {
        const id = data[start + 1 + i * 2] ?? 0;
        const tables = data[start + 2 + i * 2] ?? 0;
        const component = components.find((entry) => entry.id === id);
        if (!component) {
          throw new Error("a JPEG scan names an unknown component");
        }
        component.dcTable = tables >> 4;
        component.acTable = tables & 15;
      }
      if (count !== components.length) {
        throw new Error("only single-scan JPEGs are decoded");
      }
      position = end;
      scanned = true;
      break;
    }
    position = end;
  }
  if (!scanned || components.length === 0) {
    throw new Error("the JPEG has no scan");
  }
  const maxH = Math.max(...components.map((entry) => entry.h));
  const maxV = Math.max(...components.map((entry) => entry.v));
  const mcusWide = Math.ceil(width / (8 * maxH));
  const mcusHigh = Math.ceil(height / (8 * maxV));
  const single = components.length === 1;
  for (const component of components) {
    component.blocksWide = single
      ? Math.ceil(width / 8)
      : mcusWide * component.h;
    component.blocksHigh = single
      ? Math.ceil(height / 8)
      : mcusHigh * component.v;
    component.plane = new Uint8Array(
      component.blocksWide * 8 * component.blocksHigh * 8,
    );
  }
  const bits = new Bits(data, position);
  const coefficients = new Int32Array(64);
  const decodeBlock = (component: Component, row: number, col: number) => {
    const dc = dcTables[component.dcTable];
    const ac = acTables[component.acTable];
    const table = quant[component.quantTable];
    if (!dc || !ac || !table) {
      throw new Error("a JPEG table is missing");
    }
    coefficients.fill(0);
    const size = bits.decode(dc);
    component.previousDc += extend(bits.read(size), size);
    coefficients[0] = component.previousDc;
    for (let k = 1; k < 64;) {
      const symbol = bits.decode(ac);
      const run = symbol >> 4;
      const magnitude = symbol & 15;
      if (magnitude === 0) {
        if (run === 15) {
          k += 16;
          continue;
        }
        break;
      }
      k += run;
      coefficients[ZIGZAG[k] ?? 0] = extend(bits.read(magnitude), magnitude);
      k += 1;
    }
    const stride = component.blocksWide * 8;
    inverseDct(
      coefficients,
      table,
      component.plane,
      row * 8 * stride + col * 8,
      stride,
    );
  };
  const totalUnits = single
    ? (components[0]?.blocksWide ?? 0) * (components[0]?.blocksHigh ?? 0)
    : mcusWide * mcusHigh;
  for (let unit = 0; unit < totalUnits; unit += 1) {
    if (restartInterval && unit > 0 && unit % restartInterval === 0) {
      bits.restart();
      for (const component of components) {
        component.previousDc = 0;
      }
    }
    if (single) {
      const component = components[0];
      if (component) {
        decodeBlock(
          component,
          Math.floor(unit / component.blocksWide),
          unit % component.blocksWide,
        );
      }
      continue;
    }
    const mcuRow = Math.floor(unit / mcusWide);
    const mcuCol = unit % mcusWide;
    for (const component of components) {
      for (let v = 0; v < component.v; v += 1) {
        for (let h = 0; h < component.h; h += 1) {
          decodeBlock(
            component,
            mcuRow * component.v + v,
            mcuCol * component.h + h,
          );
        }
      }
    }
  }
  const out = new Uint8Array(width * height * 3);
  const full = components.map((component) => {
    const stride = component.blocksWide * 8;
    if (component.h === maxH && component.v === maxV) {
      return { plane: component.plane, stride };
    }
    if (maxH === 2 && maxV === 2 && component.h === 1 && component.v === 1) {
      return {
        plane: fancyUpsample(
          component.plane,
          stride,
          Math.ceil(width / 2),
          Math.ceil(height / 2),
          width,
          height,
        ),
        stride: width,
      };
    }
    throw new Error("only 4:4:4 and 4:2:0 JPEGs are decoded");
  });
  const [luma, blue, red] = full;
  if (!luma) {
    throw new Error("the JPEG has no luma");
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const target = (y * width + x) * 3;
      const l = luma.plane[y * luma.stride + x] ?? 0;
      if (!blue || !red) {
        out[target] = l;
        out[target + 1] = l;
        out[target + 2] = l;
        continue;
      }
      const cb = blue.plane[y * blue.stride + x] ?? 0;
      const cr = red.plane[y * red.stride + x] ?? 0;
      out[target] = byte(l + (CR_R[cr] ?? 0));
      out[target + 1] = byte(l + (((CB_G[cb] ?? 0) + (CR_G[cr] ?? 0)) >> 16));
      out[target + 2] = byte(l + (CB_B[cb] ?? 0));
    }
  }
  return { width, height, data: out };
};
