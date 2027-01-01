import type { Box, Pose, Size } from "@kickout-lane/core";

export const HOLD_REASONS = [
  "too dark",
  "blurred",
  "moving",
  "too small",
  "partly out of view",
  "not a known part",
  "too noisy",
  "too much glare",
  "too compressed",
  "not enough looks",
  "movement not known",
  "not sure",
  "did not move",
] as const;
export type HoldReason = (typeof HOLD_REASONS)[number];

export type Word = "PASS" | "FAIL" | "HOLD";

export type HandedTrack = {
  readonly track: number;
  readonly box: Box;
  readonly verdict: Word | null;
  readonly reason?: HoldReason;
  readonly score: number | null;
  readonly peak: readonly [x: number, y: number, value: number] | null;
};

export type HandedFrame = {
  readonly frame: number;
  readonly tracks: readonly HandedTrack[];
};

export type HandedSequence = {
  readonly sequence: string;
  readonly stood: number | null;
  readonly frames: readonly HandedFrame[];
};

export type HandIn = {
  readonly format: 1;
  readonly inspector: string;
  readonly sequences: readonly HandedSequence[];
};

export type ScenePart = {
  readonly box: Box;
  readonly defective: boolean;
  readonly touching: boolean;
};

export type Scene = {
  readonly sequence: string;
  readonly picture: string;
  readonly category: string;
  readonly condition: string;
  readonly label: "normal" | "anomaly";
  readonly photo: Size;
  readonly scaled: Size;
  readonly parts: readonly ScenePart[];
  readonly defects: readonly Box[];
  readonly frames: readonly { readonly frame: number; readonly pose: Pose }[];
};

export type Reading = {
  readonly picture: string;
  readonly category: string;
  readonly condition: string;
  readonly label: "normal" | "anomaly";
  readonly verdict: Word;
  readonly onAPart: boolean;
  readonly reason: string | null;
  readonly time: number | null;
  readonly score: number | null;
  readonly parts: readonly {
    readonly word: Word;
    readonly reason: string | null;
    readonly score: number | null;
    readonly defective: boolean;
    readonly touching: boolean;
  }[];
  readonly within: number | null;
  readonly peak: { readonly hit: boolean; readonly chance: number } | null;
  readonly onNothing: number;
  readonly doubles: number;
  readonly switches: number;
  readonly early: number;
  readonly revised: number;
  readonly offset: number | null;
};

export type FigureName =
  | "coverage"
  | "early verdicts"
  | "defect recall"
  | "false alarm"
  | "committed wrong"
  | "time p50"
  | "time p95"
  | "same photograph"
  | "peak on the defect"
  | "chance"
  | "picture AUROC"
  | "part recall"
  | "part false alarm";

export type Figure = {
  readonly figure: FigureName;
  readonly condition: string;
  readonly category: string;
  readonly value: number | null;
  readonly of: number;
  readonly low: number | null;
  readonly high: number | null;
  readonly coverage: number;
};
