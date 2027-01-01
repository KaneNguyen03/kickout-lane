export type Sample = {
  readonly picture: string;
  readonly condition: string;
  readonly isBad: boolean;
  readonly score: number;
};
export type Ratio = { readonly slope: number; readonly height: number };

const STEPS = 100;
const CLOSE = 1e-10;
const STEEPEST = 1e3;

export const ratioOf = ({ slope, height }: Ratio, score: number) =>
  slope * score + height;

export const weighed = (samples: readonly Sample[]) => {
  const tree = new Map<boolean, Map<string, Map<string, number>>>();
  for (const { isBad, condition, picture } of samples) {
    const side = tree.get(isBad) ?? new Map<string, Map<string, number>>();
    const pictures = side.get(condition) ?? new Map<string, number>();
    tree.set(isBad, side.set(condition, pictures));
    pictures.set(picture, (pictures.get(picture) ?? 0) + 1);
  }
  return samples.map(({ isBad, condition, picture }) => {
    const side = tree.get(isBad);
    const pictures = side?.get(condition);
    return (
      1 /
      (2 *
        (side?.size ?? 1) *
        (pictures?.size ?? 1) *
        (pictures?.get(picture) ?? 1))
    );
  });
};

export const ratioFrom = (samples: readonly Sample[]): Ratio => {
  const weights = weighed(samples);
  const sum = (value: (sample: Sample) => number) =>
    samples.reduce((all, one, i) => all + (weights[i] ?? 0) * value(one), 0);
  if (new Set(samples.map(({ isBad }) => isBad)).size < 2) {
    throw new Error("a ratio needs good parts and defective ones");
  }
  const middle = sum(({ score }) => score);
  const spread = Math.sqrt(sum(({ score }) => (score - middle) ** 2));
  let [slope, height] = [0, 0];
  for (let step = 0; step < STEPS; step += 1) {
    const at = ({ score }: Sample) => (score - middle) / spread;
    const chance = (one: Sample) =>
      1 / (1 + Math.exp(-(slope * at(one) + height)));
    const missed = (one: Sample) => Number(one.isBad) - chance(one);
    const curve = (one: Sample) => chance(one) * (1 - chance(one));
    const [down, across] = [sum(missed), sum((one) => missed(one) * at(one))];
    const a = sum(curve);
    const b = sum((one) => curve(one) * at(one));
    const c = sum((one) => curve(one) * at(one) ** 2);
    const size = a * c - b * b;
    const [up, turn] = [
      (c * down - b * across) / size,
      (a * across - b * down) / size,
    ];
    height += up;
    slope += turn;
    if (!(Math.abs(slope) < STEEPEST && Math.abs(height) < STEEPEST)) {
      break;
    }
    if (Math.abs(up) + Math.abs(turn) < CLOSE) {
      return {
        slope: slope / spread,
        height: height - (slope * middle) / spread,
      };
    }
  }
  throw new Error("the scores part good and defective wholly: no ratio fits");
};
