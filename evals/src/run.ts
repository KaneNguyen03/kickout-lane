import { status } from "@kickout-lane/core";
import { report } from "./index.ts";

type StandardStreams = {
  writeFileSync: (descriptor: number, data: string) => void;
};

const streamsWithoutNodeTypes = "node:fs";
const { writeFileSync }: StandardStreams = await import(
  streamsWithoutNodeTypes
);

writeFileSync(1, `${report(status)}\n`);
