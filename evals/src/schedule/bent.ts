import type * as Core from "@kickout-lane/core";
import { files } from "../sequences/system.ts";

type Module = { stripTypeScriptTypes: (source: string) => string };

const names = { module: "node:module", buffer: "node:buffer" };
const { stripTypeScriptTypes }: Module = await import(names.module);
const {
  Buffer,
}: {
  Buffer: { from: (text: string) => { toString: (as: "base64") => string } };
} = await import(names.buffer);

export type Bend = {
  readonly file: string;
  readonly from: string;
  readonly to: string;
};

export const coreWith = async (
  entry: string,
  bend: Bend | null,
): Promise<typeof Core> => {
  const made = new Map<string, string>();
  const addressOf = (name: string): string => {
    const known = made.get(name);
    if (known) {
      return known;
    }
    const source = files.readFileSync(`core/src/${name}`, "utf8");
    if (bend?.file === name && source.split(bend.from).length !== 2) {
      throw new Error(`${name} does not hold once: ${bend.from}`);
    }
    const bent =
      bend?.file === name ? source.replace(bend.from, () => bend.to) : source;
    const linked = stripTypeScriptTypes(bent).replace(
      /from "\.\/([^"]+)"/g,
      (_, other: string) => `from "${addressOf(other)}"`,
    );
    const address = `data:text/javascript;base64,${Buffer.from(linked).toString("base64")}`;
    made.set(name, address);
    return address;
  };
  return (await import(addressOf(entry))) as typeof Core;
};
