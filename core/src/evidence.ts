import type { Box } from "./scene.ts";

export const THRESHOLD = Math.log(19);
export const VIEWS_NEEDED = { FAIL: 3, PASS: 4 } as const;
export const STRANGE = "not a known part";
const CLIP = 1.5;
const AGREES = 0.3;
const ROUNDING = 1e-9;

export type Verdict = "PASS" | "FAIL";

export type View = {
  readonly ratio: number;
  readonly defectInPart: Box | null;
};
export type Look = View | typeof STRANGE;

export type Evidence = {
  readonly sum: number;
  readonly views: number;
  readonly good: number;
  readonly strange: number;
  readonly defects: readonly Box[];
};

export const NO_EVIDENCE: Evidence = {
  sum: 0,
  views: 0,
  good: 0,
  strange: 0,
  defects: [],
};

export const withLook = (evidence: Evidence, look: Look): Evidence => {
  const { sum, views, good, strange, defects } = evidence;
  if (look === STRANGE) {
    return { ...evidence, strange: strange + 1 };
  }
  const { ratio, defectInPart } = look;
  return {
    sum: sum + Math.min(CLIP, Math.max(-CLIP, ratio)),
    views: views + 1,
    good: good + (ratio < 0 ? 1 : 0),
    strange,
    defects: defectInPart && ratio > 0 ? [...defects, defectInPart] : defects,
  };
};

const agree = (a: Box, b: Box) => {
  const shared =
    Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) *
    Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  return shared > 0 && shared >= AGREES * (a[2] * a[3] + b[2] * b[3] - shared);
};

const mostThatAgree = (defects: readonly Box[]) => {
  let most = Math.min(1, defects.length);
  defects.forEach((a, i) => {
    const near = defects.slice(i + 1).filter((b) => agree(a, b));
    const threeAgree = near.some((b, j) =>
      near.slice(j + 1).some((c) => agree(b, c)),
    );
    most = Math.max(most, threeAgree ? 3 : near.length > 0 ? 2 : 1);
  });
  return most;
};

export const verdictFrom = (
  { sum, views, good, strange, defects }: Evidence,
  before: Verdict | null,
): Verdict | null => {
  if (strange >= views) {
    return before;
  }
  if (
    sum >= THRESHOLD - ROUNDING &&
    mostThatAgree(defects) >= VIEWS_NEEDED.FAIL
  ) {
    return "FAIL";
  }
  return sum <= -THRESHOLD + ROUNDING && good >= VIEWS_NEEDED.PASS
    ? "PASS"
    : before;
};

export const viewsNeeded = ({
  sum,
  views,
  good,
  strange,
  defects,
}: Evidence) => {
  const forSum = (left: number) => Math.ceil((left - ROUNDING) / CLIP);
  const forFail = Math.max(
    forSum(THRESHOLD - sum),
    VIEWS_NEEDED.FAIL - mostThatAgree(defects),
  );
  const forPass = Math.max(forSum(THRESHOLD + sum), VIEWS_NEEDED.PASS - good);
  return Math.max(
    strange + 1 - views,
    1,
    views === 0 ? VIEWS_NEEDED.PASS : Math.min(forFail, forPass),
  );
};
