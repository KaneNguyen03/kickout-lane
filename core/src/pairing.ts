export type Pair = {
  readonly track: number;
  readonly box: number;
  readonly score: number;
};
export type Pairing = "best first" | "greatest sum";

const bestFirst = (pairs: readonly Pair[]): readonly Pair[] => {
  const tracks = new Set<number>();
  const boxes = new Set<number>();
  return [...pairs]
    .sort((a, b) => b.score - a.score || a.track - b.track || a.box - b.box)
    .filter(({ track, box }) => {
      if (tracks.has(track) || boxes.has(box)) {
        return false;
      }
      tracks.add(track);
      boxes.add(box);
      return true;
    });
};

const alike = (pairs: readonly Pair[], side: "track" | "box") => {
  const own = new Map<number, Pair[]>();
  for (const pair of pairs) {
    const group = own.get(pair[side]);
    if (group) {
      group.push(pair);
    } else {
      own.set(pair[side], [pair]);
    }
  }
  return own;
};

const apart = (pairs: readonly Pair[]): readonly (readonly Pair[])[] => {
  const byTrack = alike(pairs, "track");
  const byBox = alike(pairs, "box");
  const reached = new Set<Pair>();
  return pairs.flatMap((first) => {
    if (reached.has(first)) {
      return [];
    }
    const group: Pair[] = [];
    const next = [first];
    for (let pair = next.pop(); pair; pair = next.pop()) {
      if (reached.has(pair)) {
        continue;
      }
      reached.add(pair);
      group.push(pair);
      next.push(
        ...(byTrack.get(pair.track) ?? []),
        ...(byBox.get(pair.box) ?? []),
      );
    }
    return [group];
  });
};

const greatestOf = (pairs: readonly Pair[]): readonly Pair[] => {
  const [only, second] = pairs;
  if (only && !second) {
    return [only];
  }
  const ascending = (a: number, b: number) => a - b;
  const tracks = [...new Set(pairs.map(({ track }) => track))].sort(ascending);
  const boxes = [...new Set(pairs.map(({ box }) => box))].sort(ascending);
  const size = Math.max(tracks.length, boxes.length);
  const width = size + 1;
  const gains = new Float64Array(width * width);
  for (const { track, box, score } of pairs) {
    gains[(tracks.indexOf(track) + 1) * width + boxes.indexOf(box) + 1] = score;
  }
  const ofRow = new Float64Array(width);
  const ofColumn = new Float64Array(width);
  const rowAt = new Int32Array(width);
  const way = new Int32Array(width);
  for (let row = 1; row <= size; row += 1) {
    const least = new Float64Array(width).fill(Infinity);
    const used = new Uint8Array(width);
    rowAt[0] = row;
    let column = 0;
    do {
      used[column] = 1;
      const at = rowAt[column] ?? 0;
      let delta = Infinity;
      let next = 0;
      for (let j = 1; j <= size; j += 1) {
        if (used[j]) {
          continue;
        }
        const now =
          -(gains[at * width + j] ?? 0) - (ofRow[at] ?? 0) - (ofColumn[j] ?? 0);
        if (now < (least[j] ?? Infinity)) {
          least[j] = now;
          way[j] = column;
        }
        if ((least[j] ?? Infinity) < delta) {
          delta = least[j] ?? Infinity;
          next = j;
        }
      }
      for (let j = 0; j <= size; j += 1) {
        if (used[j]) {
          const own = rowAt[j] ?? 0;
          ofRow[own] = (ofRow[own] ?? 0) + delta;
          ofColumn[j] = (ofColumn[j] ?? 0) - delta;
        } else {
          least[j] = (least[j] ?? Infinity) - delta;
        }
      }
      column = next;
    } while (rowAt[column] !== 0);
    while (column !== 0) {
      const from = way[column] ?? 0;
      rowAt[column] = rowAt[from] ?? 0;
      column = from;
    }
  }
  return pairs.filter(
    ({ track, box }) =>
      rowAt[boxes.indexOf(box) + 1] === tracks.indexOf(track) + 1,
  );
};

export const paired = (
  pairs: readonly Pair[],
  pairing: Pairing,
): readonly Pair[] =>
  pairing === "best first"
    ? bestFirst(pairs)
    : apart(pairs).flatMap(greatestOf);
