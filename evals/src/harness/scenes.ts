import {
  conditionName,
  planPose,
  scaledSize,
  type Condition,
  type Plan,
} from "@kickout-lane/core";
import { sequenceId, type Entry } from "../sequences/catalogue.ts";
import { planFor } from "../sequences/make.ts";
import { sha256 } from "../sequences/system.ts";
import type { Scene } from "./types.ts";

export const opaqueName = (entry: Entry, condition: Condition) =>
  sha256(`kickout-lane-hand-in-1:${sequenceId(entry, condition)}`).slice(0, 16);

export const sceneOf = (
  entry: Entry,
  condition: Condition,
  plan: Plan = planFor(entry, condition),
): Scene => ({
  sequence: opaqueName(entry, condition),
  picture: `${entry.set}/${entry.id}`,
  category: entry.category,
  condition: conditionName(condition),
  label: entry.label === "anomaly" ? "anomaly" : "normal",
  photo: { width: entry.width, height: entry.height },
  scaled: scaledSize(entry, plan.path),
  parts: entry.parts.map((box, i) => ({
    box,
    defective: entry.defective[i] ?? false,
    touching: entry.touching[i] ?? false,
  })),
  defects: entry.defects,
  frames: Array.from({ length: plan.path.frames }, (_, frame) => frame)
    .filter((frame) => !plan.dropped[frame])
    .map((frame) => ({ frame, pose: planPose(plan, frame) })),
});
