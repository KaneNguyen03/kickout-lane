import type { Gate } from "./gates.ts";
import {
  CATEGORIES,
  OF_THE_PICTURE,
  type Results,
  type Scored,
} from "./results.ts";
import type { Figure, FigureName } from "./types.ts";

export const SENTENCE =
  "These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.";

const WHAT_IT_SHOWS =
  "A gate that is met shows that the defective part was ranked above its neighbours, or that the defect was pointed at and its part failed. It does not show that this took more than light and colour. The review found a pointer that learned only what good parts look like, in lightness and colour. It pointed at the defect in 0.50 of the candle and 0.46 of the cashew pictures, 50 of each and a verdict on every one, and met the peak's gate in both. Whether more than that is needed was read on test, off a network's difference to such a pointer on the same pictures and never off a gate, and it may be said of no category.";

type Severe = Gate & { readonly defectPlain?: string };

const shown = (value: number | null | undefined) =>
  value === null || value === undefined ? "–" : value.toFixed(2);

const table = (
  head: readonly string[],
  rows: readonly (readonly string[])[],
) => {
  const all = [head, ...rows];
  const widths = head.map((_, i) =>
    Math.max(3, ...all.map((row) => (row[i] ?? "").length)),
  );
  const line = (row: readonly string[]) =>
    `| ${row.map((cell, i) => (i === 0 ? cell.padEnd(widths[i] ?? 0) : cell.padStart(widths[i] ?? 0))).join(" | ")} |`;
  return [
    line(head),
    `| ${widths.map((width, i) => (i === 0 ? "-".repeat(width) : `${"-".repeat(width - 1)}:`)).join(" | ")} |`,
    ...rows.map(line),
  ];
};

const pick = (
  figures: readonly Figure[],
  figure: FigureName,
  category: string,
  condition = "clean",
) =>
  figures.find(
    (row) =>
      row.figure === figure &&
      row.category === category &&
      row.condition === condition,
  );

const gateCell = (
  inspector: Scored,
  gate: "same photograph" | "peak on the defect",
  category: string,
) => {
  const row = inspector.gates.find(
    (item) => item.gate === gate && item.category === category,
  );
  const there = pick(inspector.calibration, gate, category);
  return row
    ? `${shown(row.value)} from ${shown(row.low)}${row.met ? " **met**" : ""}; ${shown(there?.value)}`
    : "–";
};

const extremes = (inspector: Scored, ending: string, least: boolean) => {
  const values = inspector.gates
    .filter(
      ({ condition, figure }) =>
        figure === "coverage" &&
        condition.endsWith(ending) &&
        condition !== "drops-severe",
    )
    .map(({ value }) => value ?? 0);
  return shown(least ? Math.min(...values) : Math.max(...values));
};

export const failedGates = (inspector: Scored) => [
  ...new Set(inspector.gates.filter(({ met }) => !met).map(({ gate }) => gate)),
];

export const resultsPage = (
  { inspectors, sequences, beside, thresholds, run }: Results,
  gates: readonly Severe[],
) =>
  [
    "# Results",
    "",
    "Made by `node evals/src/run.ts page` from `evals/results/nightly.json`; a test holds the two equal. What the words mean is in [harness.md](harness.md).",
    "",
    `> ${SENTENCE}`,
    "",
    `**No whole inspector exists yet, so no score of one is here.** Entry 13's verifier was read on test behind boxes from the truth, and its figures stand in [verifier.md](../verifier.md). What follows are inspectors made to fail, and one that knows the truth, on ${sequences.test.toLocaleString("en-US")} sequences of the 400 test pictures (${run}) and the ${sequences.calibration} clean sequences of calibration. Thresholds: \`evals/src/harness/thresholds.json\`, SHA-256 \`${thresholds}\`.`,
    "",
    "## The two gates that look at the defect",
    "",
    WHAT_IT_SHOWS,
    "",
    "Each cell: the figure on the clean test sequences, from the lower end of its 95 % interval, which the gate asks to be above the floor; then the figure on calibration, where the cheats learned what they know.",
    "",
    ...table(
      [
        "Made inspector",
        ...["candle", "capsules"].map((name) => `same photograph, ${name}`),
        ...CATEGORIES.map((name) => `peak, ${name}`),
      ],
      [
        [
          "floor",
          ...["candle", "capsules"].map((category) =>
            shown(
              gates.find(
                (gate) =>
                  gate.gate === "same photograph" && gate.category === category,
              )?.lowEndAbove,
            ),
          ),
          ...CATEGORIES.map((category) =>
            shown(
              gates.find(
                (gate) =>
                  gate.gate === "peak on the defect" &&
                  gate.category === category,
              )?.lowEndAbove,
            ),
          ),
        ],
        ...inspectors.map((inspector) => [
          inspector.name,
          ...["candle", "capsules"].map((category) =>
            gateCell(inspector, "same photograph", category),
          ),
          ...CATEGORIES.map((category) =>
            gateCell(inspector, "peak on the defect", category),
          ),
        ]),
      ],
    ),
    "",
    `Pictures counted: ${["candle", "capsules"].map((category) => `${gates.find((gate) => gate.gate === "same photograph" && gate.category === category)?.over} ${category}`).join(" and ")} for the same photograph, 50 of each category for the peak. Chance for a point thrown evenly: ${CATEGORIES.map((category) => `${category} ${shown(pick(inspectors[0]?.figures ?? [], "chance", category)?.value)}`).join(", ")}.`,
    "",
    "## The other gates, and the gate named beforehand",
    "",
    ...table(
      [
        "Made inspector",
        "Fails at, named beforehand",
        "Fails at",
        "Coverage, clean",
        "Least covered mild",
        "Least covered moderate",
        "Most committed severe, without drops",
        "Coverage, severe drops",
        "Time, median and 95th",
      ],
      inspectors.map((inspector) => {
        const gate = (condition: string) =>
          shown(
            inspector.gates.find(
              (row) => row.figure === "coverage" && row.condition === condition,
            )?.value,
          );
        const time = (figure: FigureName) =>
          inspector.gates.find((row) => row.figure === figure)?.value ?? "–";
        return [
          inspector.name,
          inspector.failsAt ?? "nothing",
          failedGates(inspector).join("; ") || "nothing",
          gate("clean"),
          extremes(inspector, "-mild", true),
          extremes(inspector, "-moderate", true),
          extremes(inspector, "-severe", false),
          gate("drops-severe"),
          `${time("time p50")}, ${time("time p95")}`,
        ];
      }),
    ),
    "",
    "Severe drops test the tracker and the scheduler, not the eye: the frames that arrive show the defect as plainly as the clean ones. That is the rule for every severe kind. By entry 6's readers, agents and not people, two a round, the defect was plain in:",
    "",
    ...table(
      ["Severe kind", "Defect plain", "Gate"],
      gates
        .filter(({ defectPlain }) => defectPlain)
        .map(({ condition, defectPlain, atMost, atLeast }) => [
          condition.replace("-severe", ""),
          defectPlain ?? "",
          atMost === undefined
            ? `at least ${shown(atLeast)}`
            : `at most ${shown(atMost)}`,
        ]),
    ),
    "",
    "## Figures of the whole picture, for comparison only",
    "",
    "On VisA the photographs of the two labels differ apart from the defect, so none of these can show that a defect was found, and no gate rests on them (plan section 4, amendment of 28 December 2026). Beside them, on the same pictures: what the background alone gives, and what the trivial reader gets from the frame's border and from the file's size, each as an AUROC.",
    "",
    ...table(
      [
        "Made inspector",
        "Category",
        ...OF_THE_PICTURE,
        "Coverage",
        "Background",
        "Border",
        "File size",
      ],
      inspectors
        .filter(({ name }) => name.startsWith("reads "))
        .flatMap(({ name, figures }) =>
          CATEGORIES.map((category) => [
            name,
            category,
            ...OF_THE_PICTURE.map((figure) =>
              shown(pick(figures, figure, category)?.value),
            ),
            shown(pick(figures, "coverage", category)?.value),
            shown(beside[category]?.background),
            shown(beside[category]?.border),
            shown(beside[category]?.file),
          ]),
        ),
    ),
    "",
    "Clean sequences, 50 normal and 50 anomalous pictures in each row.",
    "",
  ].join("\n");

const START = "<!-- results: made by node evals/src/run.ts page -->";
const END = "<!-- end of results -->";

export const readmeWith = (readme: string, results: Results) => {
  const cheats = results.inspectors.filter(({ name }) =>
    /^(reads|points|random) /.test(name),
  );
  const best = (
    gate: "same photograph" | "peak on the defect",
    category: string,
  ) => {
    const rows = cheats.flatMap(({ gates }) =>
      gates.filter((row) => row.gate === gate && row.category === category),
    );
    const top = rows.reduce((a, b) =>
      (b.value ?? 0) > (a.value ?? 0) ? b : a,
    );
    return [
      shown(top.value),
      shown(top.low),
      shown(top.lowEndAbove),
      String(top.of),
    ];
  };
  const least = Math.min(
    ...cheats.map(
      ({ figures }) => pick(figures, "coverage", "all")?.value ?? 0,
    ),
  );
  const everyPicture = least === 1;
  const block = [
    START,
    "",
    "**No whole inspector is scored yet.** What the verifier by itself reached behind boxes from the truth stands above and not in this table. The bar an inspector will have to clear was set before one existed, from what simple readers of light, size and place had got until then: at most 0.849 within a photograph (44 capsule pictures) and 0.30 at the defect (50 pictures), on still photographs and with no picture held back. The table has the best of the simple readers that this repository keeps and that were made to fail, on the moving ones.",
    "",
    WHAT_IT_SHOWS,
    "",
    ...table(
      [
        "On clean test sequences",
        "Best of the readers made to fail",
        "Lower end of its interval",
        "That end must lie above",
        "Pictures",
      ],
      [
        ...["candle", "capsules"].map((category) => [
          `defective over good parts of one photograph, ${category}`,
          ...best("same photograph", category),
        ]),
        ...CATEGORIES.map((category) => [
          `points at the defect and fails that part, ${category}`,
          ...best("peak on the defect", category),
        ]),
      ],
    ),
    "",
    `${everyPicture ? "Each gave a verdict on every picture." : `Each gave a verdict on at least ${shown(least)} of the pictures.`} ${SENTENCE}`,
    "",
    END,
  ].join("\n");
  const from = readme.indexOf(START);
  const to = readme.indexOf(END);
  if (from < 0 || to < 0) {
    throw new Error("the README has no place for the results");
  }
  return readme.slice(0, from) + block + readme.slice(to + END.length);
};
