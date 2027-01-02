export type Plane = {
  readonly width: number;
  readonly height: number;
  readonly channels: number;
  readonly data: Float32Array;
};

type Tap = readonly [to: number, from: number, weight: number];

const HARDLY = 1e-3;

const areaTaps = (size: number, side: number): readonly Tap[] => {
  const scale = size / side;
  return Array.from({ length: side }, (_, to) => to).flatMap((to) => {
    const start = to * scale;
    const end = start + scale;
    const covered = Math.min(scale, size - start);
    const last = Math.min(Math.floor(end), size - 1);
    const first = Math.min(Math.ceil(start), last);
    const taps: Tap[] = [];
    if (first - start > HARDLY) {
      taps.push([to, first - 1, Math.fround((first - start) / covered)]);
    }
    for (let from = first; from < last; from += 1) {
      taps.push([to, from, Math.fround(1 / covered)]);
    }
    if (end - last > HARDLY) {
      const share = Math.min(end - last, 1, covered);
      taps.push([to, last, Math.fround(share / covered)]);
    }
    return taps;
  });
};

const drawnOutTaps = (size: number, side: number): readonly Tap[] => {
  const grown = side / size;
  const scale = 1 / grown;
  return Array.from({ length: side }, (_, to) => to).flatMap((to) => {
    const from = Math.floor(to * scale);
    const over = Math.fround(to + 1 - (from + 1) * grown);
    const share =
      over <= 0 || from >= size - 1 ? 0 : Math.fround(over - Math.floor(over));
    const own = Math.min(from, size - 1);
    return [
      [to, own, Math.fround(1 - share)],
      [to, Math.min(own + 1, size - 1), share],
    ] as const;
  });
};

const byTaps = (
  { width, height, channels, data }: Plane,
  side: number,
  across: readonly Tap[],
  down: readonly Tap[],
): Plane => {
  const line = side * channels;
  const rows = new Float32Array(height * line);
  for (const [to, from, weight] of across) {
    for (let y = 0; y < height; y += 1) {
      for (let c = 0; c < channels; c += 1) {
        const at = y * line + to * channels + c;
        const value = data[(y * width + from) * channels + c] ?? 0;
        rows[at] = (rows[at] ?? 0) + Math.fround(value * weight);
      }
    }
  }
  const out = new Float32Array(side * line);
  for (const [to, from, weight] of down) {
    for (let x = 0; x < line; x += 1) {
      const at = to * line + x;
      out[at] =
        (out[at] ?? 0) + Math.fround((rows[from * line + x] ?? 0) * weight);
    }
  }
  return { width: side, height: side, channels, data: out };
};

const IN_ONE_GO = 4;

const byWholeCells = (
  { width, height, channels, data }: Plane,
  side: number,
): Plane => {
  const [wide, high] = [width / side, height / side];
  const offsets = Int32Array.from(
    { length: wide * high },
    (_, i) => (Math.floor(i / wide) * width + (i % wide)) * channels,
  );
  const share = Math.fround(1 / offsets.length);
  const out = new Float32Array(side * side * channels);
  for (let y = 0; y < side; y += 1) {
    for (let x = 0; x < side; x += 1) {
      for (let c = 0; c < channels; c += 1) {
        const from = (y * high * width + x * wide) * channels + c;
        let sum = 0;
        for (let i = 0; i < offsets.length; i += IN_ONE_GO) {
          let few = data[from + (offsets[i] ?? 0)] ?? 0;
          for (
            let k = i + 1;
            k < Math.min(i + IN_ONE_GO, offsets.length);
            k += 1
          ) {
            few = Math.fround(few + (data[from + (offsets[k] ?? 0)] ?? 0));
          }
          sum = Math.fround(sum + few);
        }
        out[(y * side + x) * channels + c] = Math.fround(sum * share);
      }
    }
  }
  return { width: side, height: side, channels, data: out };
};

export const shrunkTo = (plane: Plane, side: number): Plane => {
  const { width, height } = plane;
  if (width % side === 0 && height % side === 0) {
    return byWholeCells(plane, side);
  }
  const tapsOf = width >= side && height >= side ? areaTaps : drawnOutTaps;
  return byTaps(plane, side, tapsOf(width, side), tapsOf(height, side));
};
