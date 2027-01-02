# The verifier in TypeScript

Plan entry 14. The question: **does TypeScript make of a crop what the frozen Python makes of it, closely enough that no word of the machine changes?** Two mistakes matter: a reading that is nearly the same and turns some words, and a test that stays green on a wrong one.

Entry 13 fitted and measured the verifier in Python ([verifier.md](verifier.md)). A browser runs no Python, so the reading is written again in `core/`, which the page and the evaluation share. **Python is what was measured, and TypeScript follows it.** Where Python and the words of [verifier.md](verifier.md) differ, Python counts.

This page is about light, the map of five numbers of light and colour that runs for candles, cashews and boards. The network for capsules comes in a second pull request with a rule of its own.

**There is no answer yet.** The rule below was written first.

## The rule for light

2 January 2027, 10:05 UTC. Pushed before any code of the reading and of the comparison. The coordinator agreed to it beforehand. What had been seen by then stands at its end.

**The reference** is the frozen Python on GitHub's x86 runners, where every figure of entry 13 was measured. It reads the same crops, byte for byte. The name of the processor stands beside each reference.

### What is held, and how near

| What                                                                                        | How near                                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------- |
| OpenCV's 8-bit L\*a\*b\*                                                                    | the same for each of the 16,777,216 colours |
| the crop that is cut from the frame, and which way a board lies                             | the same, always                            |
| each of a cell's five numbers                                                               | 0.0002, on OpenCV's scale of 0 to 255       |
| the distance of a cell                                                                      | 0.001                                       |
| the score and the middle cell, at the four decimals that Python keeps                       | 0.001                                       |
| the point, which is the highest cell                                                        | the same cell                               |
| the ratio, before the clip                                                                  | 0.0002                                      |
| "not a known part"                                                                          | the same                                    |
| the machine's word for each number in each frame, its reason, and who is looked at and when | the same                                    |

- **Where the bounds come from.** The last bit of a 32-bit number at 255 is 0.00003, and a cell's number goes through a few such steps. Light's steepest cell multiplies an error in all five numbers by at most 4.8. The steepest slope of a ratio is 0.19. Each bound is the one above it, carried on and rounded up.
- **The bound on what decides is the rule,** and the bound on the cells explains it.
- **The ratio is held before the clip,** because the gate's score is the mean of the ratios before it. A clip in the wrong place would change no word and still be wrong.
- **Python keeps four decimals** of the score and of the middle cell, and takes the ratio and the limit from those. TypeScript does the same.

### How often a word may change

**Never, with one exception that is named here.** Right code can lose a word to the last bit. A number that lies near a rounding edge comes out 0.0001 apart, and the ratio then 0.00002. Over roughly 150,000 looks that the machine takes at three paces and under 17 conditions, the estimate is one chance in three that one sum crosses its limit by that alone.

So a changed word, point or "not a known part" is **red, unless Python's own deciding number lies within its bound of the limit:**

- the sum within 0.0002 for each look that it holds, of the limit for PASS or for FAIL;
- a ratio within 0.0002 of nought;
- the middle cell within 0.001 of the limit for "not a known part";
- the two highest cells within 0.001 of each other.

Each such case is listed by name with both numbers, **and with what it would have done to the part in the end:** the last word with Python's reading and with TypeScript's, and whether the part is good or defective. **Three such cases in the whole run are red too.**

### On which crops

Pictures of calibration alone. Nothing of test is read, scored or counted. **At least 3,000 crops in each row and category,** so that a fault in one of a thousand crops shows with a chance of 0.95.

| Row                                                                                   | The fault that it is there for                                                         |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| every look that the three paces ask for, right boxes, clean, with the machine's words | rows and columns change places; the square of 0.3 lies elsewhere; the clip comes first |
| the same under the 16 mild and moderate conditions                                    | a colour that is read wrongly only where it is dark or very bright                     |
| the same on bent boxes, clean, boxes on nothing among them                            | "not a known part" is held against another limit                                       |
| the same parts as small pictures, their longer side from 20 px to their own           | half a pixel is lost where a side is under 112 px and is drawn out                     |
| boxes pushed to each edge of the frame and over it, and boxes of one to eight pixels  | the crop is not cut at the edge                                                        |

Each planted fault runs on each row. **A row that no fault needs goes,** and the page says which.

**No look comes of** a box without an area, a box with a number that is not finite, a box that lies wholly outside the frame, or a score that is not finite. Python stops at some of these. The browser must not, so there is nothing of Python's to follow, and a test of its own holds it.

### The faults

Each alone, in a copy of the repository, never in the workspace. Each has to be red in a test that runs on every pull request, by what it does and not by a file's hash.

1. Light takes red for blue.
2. Light's middle cell is the mean and not the median.
3. The crop is not asked which way a board lies.
4. Rows and columns change places.
5. The shrinking loses half a pixel.
6. The clip comes before the mean.
7. The square of 0.3 lies elsewhere, or has another side.
8. The statistics have 0.01 of each number's own variance on their diagonal, and not of the mean of the five.
9. The crop is not cut at the picture's edge.
10. A part smaller than the map is read by the other branch.
11. A number that is not finite is handed on.
12. An empty box is read.
13. The statistics are those of another category.

Two more that [verifier.md](verifier.md) names are the network's: the middle cell of all cells that count, and the smoothing. They belong to the second pull request.

### Python against itself

**First of all, before the code:** the same drawn pictures go through the frozen Python on several runners, AMD and Intel, and on GitHub's ARM runner. If AMD and Intel give other bits, this rule is not enough, and the coordinator is told before anything is compared. ARM is no reference. It shows how much of a difference is arithmetic alone.

### What had been seen before

OpenCV's steps had been written again in a scratch script and tried on drawn pixels, on an ARM machine. The colours agree on all 16,777,216, with two entries of OpenCV's table set by hand that lie on a rounding edge. The shrinkings of 18 sizes, the means over 5 by 5 cells and the Gaussian are off by at most the last bit. From the statistics' files: how steep each cell is, and their sizes. No photograph, no look and no word had been read or counted for this entry.
