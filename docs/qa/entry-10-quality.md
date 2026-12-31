# Entry 10: the quality gate

Plan entry 10 (`docs/plan.md`, section 7), begun on 30 December 2026 (UTC) on Linux aarch64 with Node 26, on a machine shared with other agents, so no time on this page is a speed of the project. The rule is in [../quality-rule.md](../quality-rule.md).

## The log of looks

Every time somebody looked at figures of calibration or test, in order.

| When                                              | What was looked at                                                                                                                                                                                                                                                               | What it changed                                                              |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| before the first rule was pushed                  | **Test, by a slip, and no result:** to try the reading command it was run on one test sequence, since calibration's pictures are not on this machine. Only the file's shape was checked (one row, 86 frames, 21 columns). No figure of it was printed, and the file was deleted. | nothing                                                                      |
| after `fb6d6af`, run 52762220216                  | **Calibration, the first round:** all 10,000 sequences and 13 other ways of making a fault on 40 photographs, by the rule as it had been pushed (`evals/results/quality/calibration-first.json`).                                                                                | three measures changed, one dropped; the second rule                         |
| after the first round, on the same stored figures | **Calibration, looking for the reasons:** for motion, defocus and shake, how three ratios of steps and the largest jerk of 5, 10 and 15 frames lie between moderate and severe.                                                                                                  | steps over 3 px against 8 px, and half a second, were chosen from these      |
| after `10811d1`, run 52784118832                  | **Calibration, the second round,** by the second rule as it had been pushed, once: all 10,000 sequences, the five folds, the phone's rate, and 15 other ways on 40 photographs (`evals/results/quality/calibration.json`).                                                       | the limits were frozen as they came out                                      |
| after the fit                                     | **Calibration, the marks:** when clean frames are called "moving", and entry 7's other gates for the oracle behind the gate, clean and under severe drops.                                                                                                                       | two sentences of the page                                                    |
| 31 December, at `ace3b09`                         | **Calibration, by four readers** who had not seen the design: the fit written again from the page's words, and what the code does beside what the rule says.                                                                                                                     | the code was mended to its rule: a shift that is not sure counts for nothing |
| 31 December, before the mended code was pushed    | **Calibration, the stored figures of run 52784118832** with every unsure shift taken out, to see whether the readers were right. The pushed rule then gives "coverage alone" for shake, limit 10.8, and 0.32 of the pictures under severe shake covered.                         | nothing: the mend had been decided whatever comes out                        |

**Test has not been looked at** but for the slip in the first row. The pull request is opened only after the coordinator's word, because its run makes test pictures.

## What was wrong on the way

1. **The first gate knew the kit and not the fault.** "Too much glare" counted bright cells. It met its ceiling, and only the table with the belt taken away showed that it held every clean candle.
2. **The first rule asked each frame and not the moment.** A shaken camera stands still again and again.
3. **The gate cost 34 to 40 ms of processor time a frame at first,** 5 after it was written with one half-size picture and sampled blocks. The last speed-up was checked bit for bit against the code that the runners had read with, on 170 made frames of five sizes.
4. **Eight pictures under severe drops are held as "moving".** A gap spoils the shift. It is on the page.

## Red once

| Planted fault                                                                           | Red in                                                                 |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| a gate that is always shut, and one that is always open                                 | `calibration.test.ts`: all 18 floors, all seven ceilings, on every run |
| each of the five measures taken out                                                     | `calibration.test.ts`: its own severe kinds go through, on every run   |
| a white part that travels, a white sheet, a lamp, a rail, a still picture               | `core/src/quality.test.ts`                                             |
| two faults at once in every pair                                                        | `core/src/gate.test.ts`: the word that stands first                    |
| moderate and severe on each other; one category lost; only entry 7's lines within reach | `rule.test.ts`                                                         |
| a measure that holds what another kind asks to be covered                               | `rule.test.ts`: what gives way, in its order                           |
| a fold unlike the others                                                                | `rule.test.ts`                                                         |
| a gate missed that is not on the list                                                   | `open.test.ts`                                                         |
| a changed limit, measure, order or list                                                 | `calibration.test.ts`, by the plan's hashes                            |
