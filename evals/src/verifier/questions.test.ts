import { describe, expect, it } from "vitest";
import { foldOf } from "./choose.ts";
import {
  allAnswers,
  answersFor,
  averaged,
  lettersOf,
  type Reader,
} from "./questions.ts";

const COUNT = 50;
const reader =
  (
    share: (letters: string, where: string, i: number) => number | boolean,
  ): Reader =>
  (_, answers, where) =>
    Array.from({ length: COUNT }, (_, i) => ({
      pair: `pair ${i}`,
      hit: Number(share(lettersOf(answers), where, i)),
      within: null,
    }));
const every = () => true;
const answered = (read: Reader) =>
  lettersOf(answersFor(read, "any", every).answers);

describe("the three questions after the choice", () => {
  it("change nothing when nothing wins by more than a standard error", () => {
    expect(answered(reader(() => 0.5))).toBe("nyn");
    expect(
      answered(
        reader((letters, _, i) =>
          letters === "nyn" ? i < 25 : i > 0 && i < 27,
        ),
      ),
    ).toBe("nyn");
  });

  it("take spoiled frames for a gain under noise that costs the clean ones little", () => {
    const gains = (loss: number) =>
      reader((letters, where, i) =>
        where === "spoiled"
          ? i < (letters[0] === "y" ? 35 : 20)
          : i < (letters[0] === "y" ? 30 - loss : 30),
      );
    expect(answered(gains(0))).toBe("yyn");
    expect(answered(gains(8))).toBe("nyn");
  });

  it("take the own size alone when it wins at both sizes together", () => {
    expect(
      answered(
        reader((letters, where, i) =>
          where === "far"
            ? i < (letters[1] === "n" ? 28 : 10)
            : i < (letters[1] === "n" ? 29 : 30),
        ),
      ),
    ).toBe("nnn");
  });

  it("take the light numbers when they win, with what was answered before", () => {
    const read = reader((letters, where, i) => {
      const noisy = letters[0] === "y" && where === "spoiled" ? 15 : 0;
      const light = letters[0] === "y" && letters[2] === "y" ? 12 : 0;
      return i < 20 + noisy + light;
    });
    expect(answered(read)).toBe("yyy");
  });

  it("go through the folds, and where these disagree nothing changes", () => {
    const sure = allAnswers(
      reader((letters, _, i) => i < (letters[2] === "y" ? 40 : 20)),
      ["a", "a", "b", "a", "a"],
      "a",
    );
    expect(sure.folds.map(({ setting }) => setting)).toEqual([
      "a",
      "a",
      "b",
      "a",
      "a",
    ]);
    expect(lettersOf(sure.taken.answers)).toBe("nyy");
    const torn = allAnswers(
      reader(
        (letters, _, i) => letters[2] === "y" && foldOf(`pair ${i}`) === 0,
      ),
      [],
      "a",
    );
    expect(new Set(torn.folds.map(({ answers }) => answers.light)).size).toBe(
      2,
    );
    expect(torn.taken.answers.light).toBe(false);
  });

  it("average a picture over its conditions", () => {
    const [one] = averaged([
      [{ pair: "a", hit: true, within: 0.5 }],
      [{ pair: "a", hit: false, within: null }],
    ]);
    expect(one).toEqual({ pair: "a", hit: 0.5, within: 0.5 });
  });
});
