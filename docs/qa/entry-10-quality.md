# Entry 10: the quality gate

Plan entry 10 (`docs/plan.md`, section 7), begun on 30 December 2026 (UTC) on Linux aarch64 with Node 26, on a machine shared with other agents, so no time on this page is a speed of the project. The rule is in [../quality-rule.md](../quality-rule.md).

## The log of looks

Every time somebody looked at figures of calibration or test, in order.

| When                                              | What was looked at                                                                                                                                                                                                                                                               | What it changed                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| before the first rule was pushed                  | **Test, by a slip, and no result:** to try the reading command it was run on one test sequence, since calibration's pictures are not on this machine. Only the file's shape was checked (one row, 86 frames, 21 columns). No figure of it was printed, and the file was deleted. | nothing                                                                 |
| after `fb6d6af`, run 52762220216                  | **Calibration, the first round:** all 10,000 sequences and 13 other ways of making a fault on 40 photographs, by the rule as it had been pushed (`evals/results/quality/calibration-first.json`).                                                                                | three measures changed, one dropped; the second rule                    |
| after the first round, on the same stored figures | **Calibration, looking for the reasons:** for motion, defocus and shake, how three ratios of steps and the largest jerk of 5, 10 and 15 frames lie between moderate and severe.                                                                                                  | steps over 3 px against 8 px, and half a second, were chosen from these |
