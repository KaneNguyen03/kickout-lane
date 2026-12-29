# Documentation

Every document in this repository is listed here. Add a row when you add a document.

| Document                                   | What it holds                                                                                                                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [plan.md](plan.md)                         | The approved build plan: the demo, architecture, free limits, evaluation, privacy, design, the entries, the owner's decisions and the risks.                                                                        |
| [data.md](data.md)                         | The dataset of entry 2: the four VisA categories, how they are fetched, counted, boxed, split and checked for near duplicates, the test pack, and what later entries must know.                                     |
| [design/](design/README.md)                | The design of entry 3: the brief, two directions for the inspector, the seven screens and their states as HTML mock-ups and screenshots, the loop, the contrast of the tokens, and what entries 18 to 22 must know. |
| [spikes/s1.md](spikes/s1.md)               | Spike S1 of entry 4: whether the locator and the backbone run in a browser in time, on four GitHub runners: the pass bar, the answer, what the numbers cannot say and what entries 9, 14, 15, 18 and 21 must know.  |
| [spikes/s1-tables.md](spikes/s1-tables.md) | Every table of spike S1, made byte for byte from the raw logs in `spikes/s1/logs/` by `spikes/s1/tables.mjs`.                                                                                                       |
| [qa/](qa/README.md)                        | Test logs, one per entry.                                                                                                                                                                                           |
| [../AGENTS.md](../AGENTS.md)               | The layout, what may import what, the commands and the rules every pull request follows.                                                                                                                            |
| [../README.md](../README.md)               | What the project is, its status and how to run the checks.                                                                                                                                                          |
| [../LICENSE](../LICENSE)                   | The MIT licence of the code. The pictures and masks in `data/pack/` are VisA's, under CC BY 4.0, with their notice in [../data/pack/NOTICE.md](../data/pack/NOTICE.md).                                             |

`plan.md` is left out of Prettier (`.prettierignore`) so that it stays as Kane approved it.
