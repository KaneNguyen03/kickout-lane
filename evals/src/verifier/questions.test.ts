import { describe, expect, it } from "vitest";
import { foldOf } from "./choose.ts";
import {
  allAnswers,
  agreedOn,
  answersFor,
  askedAgain,
  averaged,
  lettersOf,
  overLevels,
  runsWhere,
  type At,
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

const at =
  (hits: Readonly<Record<"clean" | "mild" | "moderate", number>>): At =>
  (where) =>
    Array.from({ length: COUNT }, (_, i) => ({
      pair: `pair ${i}`,
      hit: Number(i < (hits[where as keyof typeof hits] ?? 0)),
      within: null,
    }));

describe("the first question asked again, and what runs", () => {
  it("weighs clean, mild and moderate alike", () => {
    const own = overLevels(at({ clean: 50, mild: 25, moderate: 0 }));
    expect(own.reduce((sum, { hit }) => sum + Number(hit), 0)).toBeCloseTo(
      25,
      10,
    );
  });

  it("takes spoiled frames when the three levels together win, though clean belts lose", () => {
    const clean = at({ clean: 38, mild: 25, moderate: 20 });
    const gains = at({ clean: 35, mild: 33, moderate: 30 });
    const loses = at({ clean: 20, mild: 27, moderate: 22 });
    expect(askedAgain(clean, gains, every).spoiled).toBe(true);
    expect(askedAgain(clean, loses, every).spoiled).toBe(false);
    expect(askedAgain(clean, clean, every).spoiled).toBe(false);
    expect(askedAgain(clean, gains, every).told.gain).toBeCloseTo(
      (35 - 38 + 33 - 25 + 30 - 20) / 150,
      10,
    );
  });

  it("needs every fold to agree", () => {
    expect(agreedOn([true, true, true])).toBe(true);
    expect(agreedOn([true, false, true])).toBe(false);
    expect(agreedOn([])).toBe(false);
  });

  it("lets the backbone run only where it beats light by more than a standard error", () => {
    const some = (hit: (i: number) => boolean) =>
      Array.from({ length: COUNT }, (_, i) => ({
        pair: `pair ${i}`,
        hit: Number(hit(i)),
        within: null,
      }));
    const light = some((i) => i < 30);
    expect(
      runsWhere(
        some((i) => i < 40),
        light,
      ).runs,
    ).toBe("the backbone");
    expect(runsWhere(light, light).runs).toBe("light");
    expect(
      runsWhere(
        some((i) => i >= 5 && i < 36),
        light,
      ).runs,
    ).toBe("light");
  });
});
