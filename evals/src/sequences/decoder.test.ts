import { describe, expect, it } from "vitest";
import { decodeJpeg } from "@kickout-lane/core";
import { files, readJson, sha256 } from "./system.ts";

type Sources = {
  pictures: { id: string; file: string; decoded_rgb_sha256: string }[];
};

describe("the JPEG decoder of the core", () => {
  const sources = readJson<Sources>("data/sequence-sources.json");
  const sample = ["candle", "capsules", "cashew", "pcb1"].flatMap((category) =>
    sources.pictures
      .filter((picture) => picture.id.startsWith(`${category}/`))
      .slice(0, 2),
  );

  it.each(sample)("gives OpenCV's pixels for $file", (picture) => {
    const image = decodeJpeg(files.readFileSync(`data/pack/${picture.file}`));
    expect(sha256(image.data)).toBe(picture.decoded_rgb_sha256);
  });
});
