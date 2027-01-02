export type Good = {
  readonly features: number;
  readonly mean: Float64Array;
  readonly whitening: Float64Array;
};

export const lowerHalf = (features: number) => (features * (features + 1)) / 2;

export const heatOf = (
  { features, mean, whitening }: Good,
  maps: Float32Array,
): Float32Array => {
  const cells = mean.length / features;
  const isAlone = whitening.length === mean.length;
  const size = isAlone ? features : lowerHalf(features);
  const heat = new Float32Array(cells);
  const white = new Float64Array(features);
  for (let cell = 0; cell < cells; cell += 1) {
    white.fill(0);
    let at = cell * size;
    for (let f = 0; f < features; f += 1) {
      const i = cell * features + f;
      const away = (maps[i] ?? NaN) - (mean[i] ?? NaN);
      for (let g = isAlone ? f : 0; g <= f; g += 1) {
        white[g] = (white[g] ?? 0) + away * (whitening[at] ?? NaN);
        at += 1;
      }
    }
    heat[cell] = Math.sqrt(white.reduce((sum, one) => sum + one * one, 0));
  }
  return heat;
};

export const highestIn = (heat: Float32Array) => {
  let cell = 0;
  for (let i = 1; i < heat.length; i += 1) {
    if ((heat[i] ?? NaN) > (heat[cell] ?? NaN)) {
      cell = i;
    }
  }
  return { cell, value: heat[cell] ?? NaN };
};

export const middleOf = (values: Float32Array): number => {
  const sorted = values.slice().sort();
  const half = sorted.length >> 1;
  const upper = sorted[half] ?? NaN;
  return sorted.length % 2 === 1
    ? upper
    : Math.fround(Math.fround((sorted[half - 1] ?? NaN) + upper) / 2);
};
