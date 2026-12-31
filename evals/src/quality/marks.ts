import {
  MEASURES,
  QUALITY_WORDS,
  type Quality,
  type QualityWord,
} from "@kickout-lane/core";

const ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const MEASURED = QUALITY_WORDS.filter((word) => MEASURES[word] !== null);
const GLARE_NOT_KNOWN = 2 ** MEASURED.length;

export const markOf = ({ over, notKnown }: Quality) => {
  const bits = MEASURED.reduce(
    (sum, word, i) => sum + (over.includes(word) ? 2 ** i : 0),
    notKnown.includes("too much glare") ? GLARE_NOT_KNOWN : 0,
  );
  const mark = ALPHABET[bits];
  if (mark === undefined) {
    throw new Error(`${MEASURED.length} measures do not fit one letter`);
  }
  return mark;
};

export const qualityFrom = (
  mark: string,
  without: QualityWord | null = null,
): Quality => {
  const bits = ALPHABET.indexOf(mark);
  if (bits < 0 || mark.length !== 1) {
    throw new Error(`"${mark}" is no mark`);
  }
  const over = MEASURED.filter(
    (word, i) => word !== without && Math.floor(bits / 2 ** i) % 2 === 1,
  );
  return {
    over,
    word: over[0] ?? null,
    notKnown: bits >= GLARE_NOT_KNOWN ? ["too much glare"] : [],
  };
};
