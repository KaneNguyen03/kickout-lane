# The verifier on test

Every table of plan entry 13's one look at **test,** as it came out, with calibration's row under each. What the columns mean, what may be claimed and what not stands in [verifier.md](verifier.md).

Read once, on 2 January 2027, by run 53240257768 on `2d95719`, after everything was frozen: 400 photographs, 400 candles, 1,855 capsules, 100 cashews and 100 boards, of which 52, 51, 50 and 48 are defective. Calibration is 400 other photographs, with 56 of 400 candles, 46 of 1,837 capsules, 50 of 100 cashews and 49 of 100 boards defective. The report is `evals/results/verifier/test.json`; the tables come from `node evals/src/verifier/main.ts beside`, and a test holds this page to them. The boxes come from the truth, as they are and, where it is said, bent on purpose.

**Calibration chose what is read here and test did not,** and calibration's pictures were read by folds and test's by what was frozen. No interval was drawn between the two, so two rows side by side are two counts and not a difference that was shown. Conditions and categories repeat the same photographs, so rows are not independent of each other.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

## Which gates are met

| Clean belts, right boxes                                      | set         | candle                         | capsules                          | cashew                            | pcb1                              |
| ------------------------------------------------------------- | ----------- | ------------------------------ | --------------------------------- | --------------------------------- | --------------------------------- |
| gate of the peak, with the machine's word: low end above 0.30 | test        | 0.52 (low end 0.39) of 50, met | 0.06 (low end 0.02) of 50, missed | 0.42 (low end 0.29) of 50, missed | 0.22 (low end 0.13) of 50, missed |
| gate of the peak, with the machine's word: low end above 0.30 | calibration | 0.62 (low end 0.48) of 50, met | 0.04 (low end 0.01) of 50, missed | 0.44 (low end 0.31) of 50, met    | 0.24 (low end 0.14) of 50, missed |
| gate within the photograph: low end above 0.85                | test        | 0.92 (low end 0.86) of 50, met | 0.72 (low end 0.63) of 44, missed | –                                 | –                                 |
| gate within the photograph: low end above 0.85                | calibration | 0.92 (low end 0.87) of 50, met | 0.73 (low end 0.66) of 41, missed | –                                 | –                                 |
| its one point lies on the defect, whatever the word, of 50    | test        | 31                             | 4                                 | 31                                | 31                                |
| its one point lies on the defect, whatever the word, of 50    | calibration | 38                             | 5                                 | 35                                | 35                                |
| the same with the part at 160 px                              | test        | 31                             | 5                                 | 33                                | 34                                |
| the same with the part at 160 px                              | calibration | 39                             | 5                                 | 34                                | 35                                |
| the same with the part at 115 px                              | test        | 32                             | 7                                 | 35                                | 35                                |
| the same with the part at 115 px                              | calibration | 39                             | 5                                 | 33                                | 36                                |
| the same with the part at 80 px                               | test        | 29                             | 6                                 | 33                                | 33                                |
| the same with the part at 80 px                               | calibration | 39                             | 6                                 | 33                                | 34                                |
| a look that claims 1.5 is right, both sides weighed alike     | test        | 0.97                           | 0.48                              | 0.85                              | 0.94                              |
| a look that claims 1.5 is right, both sides weighed alike     | calibration | 0.97                           | 0.00                              | 0.90                              | 0.64                              |
| under the bar for PASS in all of 51 counts                    | test        | no                             | no                                | no                                | no                                |
| under the bar for PASS in all of 51 counts                    | calibration | no                             | no                                | no                                | no                                |

## Pointing alone, light beside the network

| Pointing alone, 173 ms: the backbone / light                         | set         | candle                  | capsules                | cashew                  | pcb1                    |
| -------------------------------------------------------------------- | ----------- | ----------------------- | ----------------------- | ----------------------- | ----------------------- |
| hits of 50, clean                                                    | test        | 38.0 / 31.0             | 4.0 / 6.0               | 32.0 / 31.0             | 34.0 / 31.0             |
| hits of 50, clean                                                    | calibration | 36.0 / 38.0             | 5.0 / 4.0               | 28.0 / 35.0             | 32.0 / 35.0             |
| hits, the backbone's share less light's [95%], clean                 | test        | +0.140 [+0.020, +0.280] | -0.040 [-0.140, +0.060] | +0.020 [-0.080, +0.120] | +0.060 [-0.080, +0.220] |
| hits, the backbone's share less light's [95%], clean                 | calibration | -0.040 [-0.180, +0.100] | +0.020 [-0.040, +0.080] | -0.140 [-0.280, 0.000]  | -0.060 [-0.220, +0.100] |
| within the photograph, clean                                         | test        | 0.960 / 0.908           | 0.702 / 0.580           | –                       | –                       |
| within the photograph, clean                                         | calibration | 0.947 / 0.908           | 0.714 / 0.574           | –                       | –                       |
| within the photograph, the difference [95%], clean                   | test        | +0.052 [-0.002, +0.117] | +0.122 [+0.048, +0.200] | –                       | –                       |
| within the photograph, the difference [95%], clean                   | calibration | +0.038 [-0.010, +0.092] | +0.140 [+0.070, +0.217] | –                       | –                       |
| hits of 50, over the three levels                                    | test        | 34.3 / 29.9             | 4.0 / 6.6               | 29.4 / 31.6             | 28.2 / 29.6             |
| hits of 50, over the three levels                                    | calibration | 32.9 / 36.6             | 4.0 / 4.0               | 28.4 / 34.0             | 29.4 / 32.4             |
| hits, the backbone's share less light's [95%], over the three levels | test        | +0.087 [-0.013, +0.197] | -0.053 [-0.141, +0.022] | -0.045 [-0.133, +0.047] | -0.028 [-0.154, +0.103] |
| hits, the backbone's share less light's [95%], over the three levels | calibration | -0.074 [-0.192, +0.041] | 0.000 [-0.058, +0.055]  | -0.111 [-0.224, +0.007] | -0.061 [-0.205, +0.092] |
| within the photograph, over the three levels                         | test        | 0.915 / 0.880           | 0.663 / 0.581           | –                       | –                       |
| within the photograph, over the three levels                         | calibration | 0.914 / 0.887           | 0.690 / 0.585           | –                       | –                       |
| within the photograph, the difference [95%], over the three levels   | test        | +0.035 [-0.010, +0.087] | +0.081 [+0.015, +0.148] | –                       | –                       |
| within the photograph, the difference [95%], over the three levels   | calibration | +0.028 [-0.015, +0.073] | +0.105 [+0.043, +0.175] | –                       | –                       |

## Right about a part

Each number whose looks were all at one and the same part, at 173 ms. Mild and moderate pool eight conditions each, so a part stands there up to eight times.

| Parts at 173 ms    | set         | Looked at, each at one part | Sum reached a side | Was what it said | Of those called bad | Of those called good |
| ------------------ | ----------- | --------------------------- | ------------------ | ---------------- | ------------------- | -------------------- |
| candle, clean      | test        | 348                         | 290                | 263 of 290       | 26 of 44            | 237 of 246           |
| candle, clean      | calibration | 341                         | 285                | 254 of 285       | 25 of 45            | 229 of 240           |
| candle, mild       | test        | 2359                        | 1676               | 1534 of 1676     | 158 of 237          | 1376 of 1439         |
| candle, mild       | calibration | 2326                        | 1709               | 1552 of 1709     | 161 of 242          | 1391 of 1467         |
| candle, moderate   | test        | 1625                        | 1002               | 814 of 1002      | 103 of 249          | 711 of 753           |
| candle, moderate   | calibration | 1628                        | 978                | 819 of 978       | 111 of 231          | 708 of 747           |
| capsules, clean    | test        | 395                         | 38                 | 33 of 38         | 0 of 5              | 33 of 33             |
| capsules, clean    | calibration | 419                         | 104                | 80 of 104        | 0 of 24             | 80 of 80             |
| capsules, mild     | test        | 3090                        | 206                | 175 of 206       | 1 of 32             | 174 of 174           |
| capsules, mild     | calibration | 3212                        | 634                | 482 of 634       | 1 of 153            | 481 of 481           |
| capsules, moderate | test        | 2531                        | 125                | 49 of 125        | 1 of 76             | 48 of 49             |
| capsules, moderate | calibration | 2591                        | 323                | 203 of 323       | 4 of 124            | 199 of 199           |
| cashew, clean      | test        | 100                         | 84                 | 64 of 84         | 24 of 29            | 40 of 55             |
| cashew, clean      | calibration | 100                         | 81                 | 67 of 81         | 27 of 30            | 40 of 51             |
| cashew, mild       | test        | 800                         | 665                | 493 of 665       | 169 of 203          | 324 of 462           |
| cashew, mild       | calibration | 800                         | 659                | 526 of 659       | 188 of 208          | 338 of 451           |
| cashew, moderate   | test        | 767                         | 459                | 340 of 459       | 131 of 152          | 209 of 307           |
| cashew, moderate   | calibration | 758                         | 457                | 361 of 457       | 138 of 153          | 223 of 304           |
| pcb1, clean        | test        | 100                         | 16                 | 12 of 16         | 11 of 14            | 1 of 2               |
| pcb1, clean        | calibration | 100                         | 25                 | 18 of 25         | 13 of 20            | 5 of 5               |
| pcb1, mild         | test        | 800                         | 143                | 112 of 143       | 67 of 85            | 45 of 58             |
| pcb1, mild         | calibration | 800                         | 197                | 141 of 197       | 90 of 139           | 51 of 58             |
| pcb1, moderate     | test        | 770                         | 90                 | 66 of 90         | 50 of 67            | 16 of 23             |
| pcb1, moderate     | calibration | 759                         | 141                | 96 of 141        | 65 of 105           | 31 of 36             |

## Right about a part, at the three paces

| Was what its sum said, of the parts that reached a side | set         | 173 ms, one crop | 223 ms, two crops | 30 a second, two crops |
| ------------------------------------------------------- | ----------- | ---------------- | ----------------- | ---------------------- |
| candle, clean                                           | test        | 263 of 290       | 301 of 333        | 352 of 394             |
| candle, clean                                           | calibration | 254 of 285       | 322 of 357        | 345 of 391             |
| candle, mild                                            | test        | 1534 of 1676     | 1835 of 2014      | 2773 of 3077           |
| candle, mild                                            | calibration | 1552 of 1709     | 1912 of 2100      | 2786 of 3105           |
| candle, moderate                                        | test        | 814 of 1002      | 975 of 1232       | 1468 of 1926           |
| candle, moderate                                        | calibration | 819 of 978       | 1037 of 1238      | 1466 of 1867           |
| capsules, clean                                         | test        | 33 of 38         | 19 of 25          | 851 of 905             |
| capsules, clean                                         | calibration | 80 of 104        | 104 of 128        | 1001 of 1174           |
| capsules, mild                                          | test        | 175 of 206       | 100 of 131        | 4664 of 5124           |
| capsules, mild                                          | calibration | 482 of 634       | 597 of 765        | 6560 of 7863           |
| capsules, moderate                                      | test        | 49 of 125        | 32 of 112         | 1885 of 3155           |
| capsules, moderate                                      | calibration | 203 of 323       | 226 of 373        | 3212 of 4625           |
| cashew, clean                                           | test        | 64 of 84         | 49 of 63          | 64 of 87               |
| cashew, clean                                           | calibration | 67 of 81         | 49 of 59          | 71 of 87               |
| cashew, mild                                            | test        | 493 of 665       | 380 of 503        | 505 of 692             |
| cashew, mild                                            | calibration | 526 of 659       | 413 of 511        | 554 of 698             |
| cashew, moderate                                        | test        | 340 of 459       | 263 of 341        | 406 of 566             |
| cashew, moderate                                        | calibration | 361 of 457       | 271 of 329        | 446 of 573             |
| pcb1, clean                                             | test        | 12 of 16         | 7 of 12           | 31 of 39               |
| pcb1, clean                                             | calibration | 18 of 25         | 13 of 19          | 34 of 44               |
| pcb1, mild                                              | test        | 112 of 143       | 68 of 98          | 252 of 323             |
| pcb1, mild                                              | calibration | 141 of 197       | 100 of 143        | 270 of 357             |
| pcb1, moderate                                          | test        | 66 of 90         | 35 of 53          | 185 of 252             |
| pcb1, moderate                                          | calibration | 96 of 141        | 70 of 107         | 189 of 263             |

## By the defect's size

| Defective parts whose sum reached a side, right, by the defect's least side as a share of the part's | set         | to 0.05    | to 0.1    | to 0.2   | more       |
| ---------------------------------------------------------------------------------------------------- | ----------- | ---------- | --------- | -------- | ---------- |
| candle, clean                                                                                        | test        | 8 of 9     | 3 of 6    | 1 of 5   | 14 of 15   |
| candle, clean                                                                                        | calibration | 2 of 4     | 1 of 4    | 6 of 12  | 16 of 16   |
| candle, mild                                                                                         | test        | 49 of 57   | 18 of 42  | 7 of 31  | 84 of 91   |
| candle, mild                                                                                         | calibration | 9 of 28    | 3 of 24   | 44 of 80 | 105 of 105 |
| candle, moderate                                                                                     | test        | 30 of 35   | 11 of 25  | 9 of 26  | 53 of 59   |
| candle, moderate                                                                                     | calibration | 8 of 19    | 2 of 11   | 28 of 45 | 73 of 75   |
| capsules, mild                                                                                       | test        | –          | –         | –        | 1 of 1     |
| capsules, mild                                                                                       | calibration | –          | 1 of 1    | –        | –          |
| capsules, moderate                                                                                   | test        | –          | –         | 1 of 2   | –          |
| capsules, moderate                                                                                   | calibration | –          | 1 of 1    | –        | 3 of 3     |
| cashew, clean                                                                                        | test        | 8 of 9     | 5 of 14   | 7 of 10  | 4 of 6     |
| cashew, clean                                                                                        | calibration | 15 of 17   | 8 of 13   | 3 of 6   | 1 of 2     |
| cashew, mild                                                                                         | test        | 60 of 69   | 36 of 114 | 42 of 77 | 31 of 47   |
| cashew, mild                                                                                         | calibration | 108 of 124 | 51 of 101 | 25 of 55 | 4 of 21    |
| cashew, moderate                                                                                     | test        | 44 of 51   | 30 of 81  | 32 of 61 | 25 of 36   |
| cashew, moderate                                                                                     | calibration | 79 of 90   | 37 of 74  | 21 of 40 | 1 of 15    |
| pcb1, clean                                                                                          | test        | –          | 2 of 2    | 4 of 5   | 5 of 5     |
| pcb1, clean                                                                                          | calibration | 2 of 2     | 8 of 8    | 1 of 1   | 2 of 2     |
| pcb1, mild                                                                                           | test        | 1 of 1     | 13 of 18  | 24 of 32 | 29 of 29   |
| pcb1, mild                                                                                           | calibration | 15 of 16   | 55 of 58  | 8 of 10  | 12 of 13   |
| pcb1, moderate                                                                                       | test        | 2 of 4     | 10 of 13  | 20 of 22 | 18 of 18   |
| pcb1, moderate                                                                                       | calibration | 10 of 10   | 41 of 43  | 6 of 8   | 8 of 9     |

## More looks

The same parts each time, all with at least six looks at 173 ms, and how many of their sums lie on the right side of nought.

| Sums with the right sign when nothing stops, of the same parts | set         | Parts | after 2 looks | after 3 looks | after 4 looks | after 5 looks | after 6 looks |
| -------------------------------------------------------------- | ----------- | ----- | ------------- | ------------- | ------------- | ------------- | ------------- |
| candle, clean, good                                            | test        | 348   | 322           | 322           | 321           | 321           | 321           |
| candle, clean, good                                            | calibration | 344   | 315           | 317           | 317           | 315           | 315           |
| candle, clean, defective                                       | test        | 52    | 36            | 36            | 36            | 36            | 36            |
| candle, clean, defective                                       | calibration | 56    | 37            | 36            | 36            | 36            | 36            |
| candle, mild, good                                             | test        | 2784  | 2582          | 2583          | 2587          | 2589          | 2590          |
| candle, mild, good                                             | calibration | 2752  | 2561          | 2575          | 2570          | 2572          | 2575          |
| candle, mild, defective                                        | test        | 416   | 269           | 265           | 265           | 264           | 264           |
| candle, mild, defective                                        | calibration | 448   | 278           | 277           | 277           | 277           | 277           |
| candle, moderate, good                                         | test        | 2784  | 2222          | 2224          | 2205          | 2200          | 2201          |
| candle, moderate, good                                         | calibration | 2752  | 2201          | 2203          | 2209          | 2203          | 2207          |
| candle, moderate, defective                                    | test        | 416   | 255           | 257           | 261           | 262           | 261           |
| candle, moderate, defective                                    | calibration | 448   | 277           | 277           | 275           | 277           | 280           |
| capsules, clean, good                                          | test        | 1719  | 1521          | 1532          | 1537          | 1541          | 1543          |
| capsules, clean, good                                          | calibration | 1724  | 1428          | 1436          | 1436          | 1440          | 1445          |
| capsules, clean, defective                                     | test        | 50    | 20            | 20            | 19            | 19            | 19            |
| capsules, clean, defective                                     | calibration | 46    | 16            | 16            | 16            | 15            | 15            |
| capsules, mild, good                                           | test        | 13751 | 11117         | 11182         | 11220         | 11228         | 11232         |
| capsules, mild, good                                           | calibration | 13793 | 10674         | 10731         | 10762         | 10779         | 10790         |
| capsules, mild, defective                                      | test        | 400   | 179           | 176           | 173           | 172           | 170           |
| capsules, mild, defective                                      | calibration | 368   | 157           | 155           | 151           | 148           | 152           |
| capsules, moderate, good                                       | test        | 13753 | 8790          | 8840          | 8845          | 8847          | 8852          |
| capsules, moderate, good                                       | calibration | 13795 | 8890          | 8898          | 8914          | 8920          | 8928          |
| capsules, moderate, defective                                  | test        | 400   | 189           | 192           | 191           | 192           | 197           |
| capsules, moderate, defective                                  | calibration | 368   | 172           | 168           | 166           | 168           | 171           |
| cashew, clean, good                                            | test        | 50    | 42            | 42            | 42            | 42            | 42            |
| cashew, clean, good                                            | calibration | 50    | 47            | 47            | 47            | 47            | 47            |
| cashew, clean, defective                                       | test        | 49    | 25            | 25            | 25            | 25            | 25            |
| cashew, clean, defective                                       | calibration | 50    | 30            | 29            | 29            | 29            | 29            |
| cashew, mild, good                                             | test        | 400   | 347           | 347           | 347           | 346           | 346           |
| cashew, mild, good                                             | calibration | 400   | 375           | 375           | 376           | 376           | 376           |
| cashew, mild, defective                                        | test        | 392   | 191           | 192           | 191           | 191           | 190           |
| cashew, mild, defective                                        | calibration | 400   | 221           | 220           | 221           | 220           | 219           |
| cashew, moderate, good                                         | test        | 400   | 326           | 329           | 332           | 337           | 338           |
| cashew, moderate, good                                         | calibration | 400   | 360           | 362           | 364           | 363           | 363           |
| cashew, moderate, defective                                    | test        | 392   | 162           | 163           | 163           | 164           | 164           |
| cashew, moderate, defective                                    | calibration | 400   | 190           | 189           | 192           | 190           | 188           |
| pcb1, clean, good                                              | test        | 50    | 41            | 41            | 41            | 40            | 40            |
| pcb1, clean, good                                              | calibration | 42    | 32            | 32            | 32            | 32            | 32            |
| pcb1, clean, defective                                         | test        | 46    | 21            | 21            | 21            | 21            | 21            |
| pcb1, clean, defective                                         | calibration | 43    | 25            | 25            | 25            | 25            | 25            |
| pcb1, mild, good                                               | test        | 400   | 336           | 336           | 334           | 335           | 336           |
| pcb1, mild, good                                               | calibration | 337   | 264           | 267           | 265           | 266           | 266           |
| pcb1, mild, defective                                          | test        | 368   | 147           | 149           | 149           | 150           | 150           |
| pcb1, mild, defective                                          | calibration | 344   | 187           | 185           | 185           | 184           | 182           |
| pcb1, moderate, good                                           | test        | 400   | 321           | 316           | 315           | 319           | 318           |
| pcb1, moderate, good                                           | calibration | 338   | 257           | 257           | 258           | 254           | 254           |
| pcb1, moderate, defective                                      | test        | 368   | 147           | 147           | 145           | 147           | 143           |
| pcb1, moderate, defective                                      | calibration | 342   | 181           | 182           | 182           | 178           | 177           |

## The machine's words at 173 ms with one crop

| 173 ms, one crop: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | set         | candle                       | capsules                    | cashew                    | pcb1                     |
| --------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------- | --------------------------- | ------------------------- | ------------------------ |
| clean                                                                                                     | test        | 18 / 233 / 348; 9 / 33 / 52  | 5 / 38 / 1804; 0 / 0 / 51   | 5 / 45 / 50; 15 / 39 / 50 | 3 / 4 / 52; 1 / 12 / 48  |
| clean                                                                                                     | calibration | 20 / 226 / 344; 11 / 36 / 56 | 24 / 103 / 1791; 0 / 0 / 46 | 3 / 43 / 50; 11 / 38 / 50 | 7 / 12 / 51; 0 / 12 / 49 |
| defocus-mild                                                                                              | test        | 3 / 87 / 348; 2 / 18 / 52    | 0 / 41 / 1804; 0 / 0 / 51   | 5 / 45 / 50; 17 / 37 / 50 | 3 / 9 / 52; 1 / 11 / 48  |
| defocus-mild                                                                                              | calibration | 4 / 81 / 344; 4 / 15 / 56    | 18 / 100 / 1791; 0 / 0 / 46 | 3 / 47 / 50; 13 / 36 / 50 | 6 / 12 / 51; 0 / 10 / 49 |
| defocus-moderate                                                                                          | test        | 0 / 0 / 348; 0 / 0 / 52      | 0 / 0 / 1804; 0 / 0 / 51    | 3 / 42 / 50; 18 / 34 / 50 | 0 / 4 / 52; 0 / 6 / 48   |
| defocus-moderate                                                                                          | calibration | 0 / 0 / 344; 0 / 0 / 56      | 1 / 10 / 1791; 0 / 0 / 46   | 2 / 46 / 50; 14 / 32 / 50 | 4 / 8 / 51; 0 / 4 / 49   |
| dim-mild                                                                                                  | test        | 4 / 195 / 348; 14 / 26 / 52  | 0 / 0 / 1804; 0 / 0 / 51    | 2 / 46 / 50; 23 / 38 / 50 | 0 / 25 / 52; 7 / 8 / 48  |
| dim-mild                                                                                                  | calibration | 4 / 196 / 344; 11 / 29 / 56  | 7 / 48 / 1791; 0 / 0 / 46   | 1 / 48 / 50; 24 / 40 / 50 | 3 / 22 / 51; 7 / 11 / 49 |
| dim-moderate                                                                                              | test        | 0 / 46 / 348; 3 / 4 / 52     | 0 / 0 / 1804; 0 / 0 / 51    | 0 / 16 / 50; 11 / 12 / 50 | 0 / 9 / 52; 6 / 6 / 48   |
| dim-moderate                                                                                              | calibration | 0 / 48 / 344; 3 / 8 / 56     | 1 / 12 / 1791; 0 / 0 / 46   | 0 / 23 / 50; 14 / 15 / 50 | 1 / 14 / 51; 5 / 5 / 49  |
| drops-mild                                                                                                | test        | 19 / 231 / 348; 9 / 33 / 52  | 6 / 37 / 1804; 0 / 0 / 51   | 5 / 44 / 50; 15 / 39 / 50 | 3 / 5 / 52; 1 / 12 / 48  |
| drops-mild                                                                                                | calibration | 18 / 224 / 344; 11 / 36 / 56 | 25 / 104 / 1791; 0 / 0 / 46 | 3 / 43 / 50; 11 / 38 / 50 | 7 / 12 / 51; 0 / 12 / 49 |
| drops-moderate                                                                                            | test        | 15 / 219 / 348; 8 / 31 / 52  | 4 / 35 / 1804; 1 / 1 / 51   | 5 / 44 / 50; 15 / 39 / 50 | 3 / 4 / 52; 1 / 11 / 48  |
| drops-moderate                                                                                            | calibration | 17 / 219 / 344; 11 / 36 / 56 | 19 / 95 / 1791; 0 / 0 / 46  | 3 / 41 / 50; 11 / 37 / 50 | 7 / 12 / 51; 0 / 11 / 49 |
| glare-mild                                                                                                | test        | 9 / 231 / 348; 12 / 31 / 52  | 2 / 35 / 1804; 0 / 0 / 51   | 2 / 43 / 50; 20 / 38 / 50 | 0 / 4 / 52; 1 / 4 / 48   |
| glare-mild                                                                                                | calibration | 10 / 237 / 344; 15 / 37 / 56 | 18 / 110 / 1791; 0 / 0 / 46 | 2 / 49 / 50; 17 / 36 / 50 | 6 / 11 / 51; 0 / 9 / 49  |
| glare-moderate                                                                                            | test        | 9 / 237 / 348; 17 / 32 / 52  | 1 / 7 / 1804; 0 / 0 / 51    | 2 / 41 / 50; 20 / 33 / 50 | 0 / 0 / 52; 0 / 2 / 48   |
| glare-moderate                                                                                            | calibration | 9 / 228 / 344; 15 / 34 / 56  | 13 / 77 / 1791; 0 / 1 / 46  | 2 / 45 / 50; 17 / 33 / 50 | 4 / 4 / 51; 0 / 4 / 49   |
| jpeg-mild                                                                                                 | test        | 13 / 119 / 348; 5 / 25 / 52  | 4 / 6 / 1804; 0 / 0 / 51    | 5 / 43 / 50; 16 / 40 / 50 | 3 / 3 / 52; 0 / 11 / 48  |
| jpeg-mild                                                                                                 | calibration | 11 / 125 / 344; 5 / 25 / 56  | 22 / 52 / 1791; 0 / 0 / 46  | 3 / 41 / 50; 13 / 40 / 50 | 5 / 7 / 51; 0 / 13 / 49  |
| jpeg-moderate                                                                                             | test        | 65 / 73 / 348; 0 / 24 / 52   | 8 / 8 / 1804; 0 / 0 / 51    | 3 / 6 / 50; 1 / 18 / 50   | 5 / 5 / 52; 0 / 12 / 48  |
| jpeg-moderate                                                                                             | calibration | 51 / 62 / 344; 0 / 22 / 56   | 23 / 26 / 1791; 0 / 1 / 46  | 2 / 11 / 50; 3 / 19 / 50  | 7 / 7 / 51; 0 / 11 / 49  |
| motion-mild                                                                                               | test        | 2 / 38 / 348; 3 / 11 / 52    | 2 / 33 / 1804; 0 / 0 / 51   | 5 / 47 / 50; 17 / 37 / 50 | 3 / 7 / 52; 1 / 11 / 48  |
| motion-mild                                                                                               | calibration | 3 / 38 / 344; 4 / 11 / 56    | 19 / 76 / 1791; 0 / 1 / 46  | 2 / 45 / 50; 14 / 36 / 50 | 7 / 11 / 51; 0 / 9 / 49  |
| motion-moderate                                                                                           | test        | 0 / 1 / 348; 0 / 0 / 52      | 0 / 0 / 1804; 0 / 0 / 51    | 1 / 32 / 50; 16 / 29 / 50 | 0 / 1 / 52; 0 / 2 / 48   |
| motion-moderate                                                                                           | calibration | 0 / 0 / 344; 0 / 0 / 56      | 0 / 3 / 1791; 0 / 0 / 46    | 1 / 28 / 50; 10 / 25 / 50 | 1 / 2 / 51; 0 / 1 / 49   |
| noise-mild                                                                                                | test        | 12 / 189 / 348; 7 / 31 / 52  | 11 / 11 / 1804; 0 / 1 / 51  | 5 / 45 / 50; 15 / 39 / 50 | 3 / 5 / 52; 1 / 11 / 48  |
| noise-mild                                                                                                | calibration | 13 / 183 / 344; 8 / 31 / 56  | 27 / 46 / 1791; 0 / 0 / 46  | 3 / 42 / 50; 11 / 38 / 50 | 6 / 11 / 51; 0 / 12 / 49 |
| noise-moderate                                                                                            | test        | 5 / 9 / 348; 0 / 13 / 52     | 42 / 42 / 1804; 0 / 0 / 51  | 4 / 28 / 50; 9 / 30 / 50  | 3 / 4 / 52; 0 / 8 / 48   |
| noise-moderate                                                                                            | calibration | 6 / 8 / 344; 0 / 15 / 56     | 36 / 36 / 1791; 0 / 1 / 46  | 2 / 19 / 50; 6 / 29 / 50  | 6 / 8 / 51; 0 / 11 / 49  |
| shake-mild                                                                                                | test        | 14 / 220 / 348; 9 / 34 / 52  | 6 / 42 / 1804; 0 / 0 / 51   | 5 / 45 / 50; 15 / 39 / 50 | 3 / 5 / 52; 1 / 12 / 48  |
| shake-mild                                                                                                | calibration | 16 / 222 / 344; 11 / 36 / 56 | 16 / 91 / 1791; 0 / 0 / 46  | 3 / 43 / 50; 10 / 37 / 50 | 6 / 10 / 51; 0 / 12 / 49 |
| shake-moderate                                                                                            | test        | 5 / 142 / 348; 9 / 25 / 52   | 1 / 12 / 1804; 0 / 0 / 51   | 2 / 19 / 50; 7 / 25 / 50  | 3 / 3 / 52; 0 / 7 / 48   |
| shake-moderate                                                                                            | calibration | 11 / 149 / 344; 10 / 30 / 56 | 16 / 46 / 1791; 0 / 0 / 46  | 2 / 21 / 50; 5 / 22 / 50  | 3 / 8 / 51; 0 / 9 / 49   |

## The machine's words at 223 ms with two crops

| 223 ms, two crops: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | set         | candle                       | capsules                    | cashew                    | pcb1                    |
| ---------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------- | --------------------------- | ------------------------- | ----------------------- |
| clean                                                                                                      | test        | 18 / 273 / 348; 14 / 44 / 52 | 6 / 25 / 1804; 0 / 0 / 51   | 4 / 33 / 50; 10 / 30 / 50 | 3 / 4 / 52; 2 / 8 / 48  |
| clean                                                                                                      | calibration | 20 / 292 / 344; 14 / 44 / 56 | 24 / 123 / 1791; 0 / 1 / 46 | 1 / 31 / 50; 9 / 28 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| defocus-mild                                                                                               | test        | 7 / 106 / 348; 4 / 18 / 52   | 2 / 27 / 1804; 1 / 1 / 51   | 4 / 34 / 50; 13 / 29 / 50 | 2 / 4 / 52; 2 / 9 / 48  |
| defocus-mild                                                                                               | calibration | 4 / 89 / 344; 5 / 20 / 56    | 21 / 129 / 1791; 0 / 1 / 46 | 3 / 38 / 50; 11 / 29 / 50 | 5 / 9 / 51; 0 / 8 / 49  |
| defocus-moderate                                                                                           | test        | 0 / 0 / 348; 0 / 0 / 52      | 0 / 0 / 1804; 0 / 0 / 51    | 2 / 35 / 50; 15 / 27 / 50 | 0 / 1 / 52; 1 / 4 / 48  |
| defocus-moderate                                                                                           | calibration | 0 / 0 / 344; 0 / 0 / 56      | 1 / 9 / 1791; 0 / 0 / 46    | 2 / 37 / 50; 8 / 24 / 50  | 3 / 5 / 51; 0 / 6 / 49  |
| dim-mild                                                                                                   | test        | 5 / 221 / 348; 17 / 28 / 52  | 0 / 0 / 1804; 0 / 0 / 51    | 2 / 36 / 50; 16 / 27 / 50 | 0 / 14 / 52; 4 / 4 / 48 |
| dim-mild                                                                                                   | calibration | 3 / 229 / 344; 16 / 35 / 56  | 5 / 48 / 1791; 0 / 0 / 46   | 0 / 39 / 50; 18 / 31 / 50 | 2 / 9 / 51; 0 / 2 / 49  |
| dim-moderate                                                                                               | test        | 0 / 46 / 348; 5 / 6 / 52     | 0 / 0 / 1804; 0 / 0 / 51    | 0 / 14 / 50; 6 / 7 / 50   | 0 / 2 / 52; 1 / 1 / 48  |
| dim-moderate                                                                                               | calibration | 0 / 61 / 344; 3 / 8 / 56     | 1 / 10 / 1791; 0 / 0 / 46   | 0 / 10 / 50; 5 / 5 / 50   | 0 / 4 / 51; 1 / 1 / 49  |
| drops-mild                                                                                                 | test        | 18 / 268 / 348; 12 / 42 / 52 | 5 / 25 / 1804; 0 / 0 / 51   | 4 / 33 / 50; 10 / 30 / 50 | 3 / 4 / 52; 2 / 9 / 48  |
| drops-mild                                                                                                 | calibration | 19 / 284 / 344; 14 / 43 / 56 | 23 / 119 / 1791; 0 / 1 / 46 | 1 / 31 / 50; 9 / 30 / 50  | 6 / 9 / 51; 0 / 7 / 49  |
| drops-moderate                                                                                             | test        | 18 / 261 / 348; 11 / 40 / 52 | 4 / 24 / 1804; 0 / 0 / 51   | 3 / 32 / 50; 10 / 28 / 50 | 2 / 3 / 52; 2 / 9 / 48  |
| drops-moderate                                                                                             | calibration | 18 / 263 / 344; 14 / 45 / 56 | 25 / 109 / 1791; 0 / 1 / 46 | 1 / 30 / 50; 7 / 28 / 50  | 4 / 6 / 51; 0 / 7 / 49  |
| glare-mild                                                                                                 | test        | 11 / 274 / 348; 15 / 37 / 52 | 3 / 21 / 1804; 0 / 0 / 51   | 1 / 32 / 50; 12 / 26 / 50 | 0 / 3 / 52; 2 / 5 / 48  |
| glare-mild                                                                                                 | calibration | 11 / 296 / 344; 15 / 40 / 56 | 18 / 128 / 1791; 0 / 1 / 46 | 1 / 40 / 50; 13 / 28 / 50 | 5 / 8 / 51; 0 / 7 / 49  |
| glare-moderate                                                                                             | test        | 8 / 266 / 348; 19 / 33 / 52  | 1 / 4 / 1804; 0 / 0 / 51    | 1 / 31 / 50; 13 / 23 / 50 | 0 / 0 / 52; 0 / 1 / 48  |
| glare-moderate                                                                                             | calibration | 9 / 279 / 344; 19 / 42 / 56  | 15 / 88 / 1791; 0 / 0 / 46  | 1 / 36 / 50; 13 / 26 / 50 | 3 / 3 / 51; 0 / 2 / 49  |
| jpeg-mild                                                                                                  | test        | 18 / 158 / 348; 5 / 30 / 52  | 5 / 5 / 1804; 0 / 0 / 51    | 4 / 31 / 50; 10 / 29 / 50 | 3 / 3 / 52; 0 / 6 / 48  |
| jpeg-mild                                                                                                  | calibration | 17 / 167 / 344; 9 / 32 / 56  | 29 / 56 / 1791; 0 / 0 / 46  | 1 / 28 / 50; 10 / 32 / 50 | 5 / 6 / 51; 0 / 8 / 49  |
| jpeg-moderate                                                                                              | test        | 75 / 81 / 348; 0 / 26 / 52   | 6 / 6 / 1804; 0 / 0 / 51    | 1 / 4 / 50; 1 / 16 / 50   | 3 / 3 / 52; 0 / 6 / 48  |
| jpeg-moderate                                                                                              | calibration | 55 / 57 / 344; 0 / 25 / 56   | 33 / 34 / 1791; 0 / 1 / 46  | 1 / 6 / 50; 1 / 12 / 50   | 5 / 5 / 51; 0 / 9 / 49  |
| motion-mild                                                                                                | test        | 5 / 58 / 348; 5 / 11 / 52    | 2 / 25 / 1804; 1 / 1 / 51   | 4 / 37 / 50; 14 / 31 / 50 | 2 / 4 / 52; 3 / 10 / 48 |
| motion-mild                                                                                                | calibration | 4 / 47 / 344; 2 / 11 / 56    | 23 / 107 / 1791; 0 / 0 / 46 | 2 / 37 / 50; 11 / 31 / 50 | 6 / 10 / 51; 0 / 7 / 49 |
| motion-moderate                                                                                            | test        | 0 / 0 / 348; 0 / 0 / 52      | 0 / 0 / 1804; 0 / 0 / 51    | 3 / 26 / 50; 11 / 25 / 50 | 0 / 0 / 52; 0 / 1 / 48  |
| motion-moderate                                                                                            | calibration | 0 / 0 / 344; 0 / 0 / 56      | 1 / 5 / 1791; 0 / 0 / 46    | 1 / 25 / 50; 6 / 20 / 50  | 1 / 1 / 51; 0 / 1 / 49  |
| noise-mild                                                                                                 | test        | 17 / 208 / 348; 9 / 33 / 52  | 10 / 10 / 1804; 0 / 0 / 51  | 4 / 30 / 50; 10 / 30 / 50 | 2 / 3 / 52; 2 / 8 / 48  |
| noise-mild                                                                                                 | calibration | 19 / 224 / 344; 10 / 37 / 56 | 31 / 46 / 1791; 0 / 2 / 46  | 1 / 31 / 50; 8 / 26 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| noise-moderate                                                                                             | test        | 13 / 16 / 348; 0 / 15 / 52   | 42 / 42 / 1804; 0 / 0 / 51  | 2 / 19 / 50; 5 / 23 / 50  | 2 / 2 / 52; 1 / 7 / 48  |
| noise-moderate                                                                                             | calibration | 11 / 12 / 344; 0 / 20 / 56   | 35 / 35 / 1791; 0 / 2 / 46  | 1 / 10 / 50; 4 / 21 / 50  | 6 / 9 / 51; 0 / 8 / 49  |
| shake-mild                                                                                                 | test        | 16 / 278 / 348; 11 / 37 / 52 | 2 / 16 / 1804; 0 / 0 / 51   | 4 / 33 / 50; 11 / 31 / 50 | 2 / 4 / 52; 1 / 8 / 48  |
| shake-mild                                                                                                 | calibration | 20 / 279 / 344; 12 / 44 / 56 | 18 / 105 / 1791; 0 / 2 / 46 | 1 / 30 / 50; 7 / 27 / 50  | 5 / 9 / 51; 0 / 9 / 49  |
| shake-moderate                                                                                             | test        | 13 / 223 / 348; 9 / 32 / 52  | 1 / 9 / 1804; 0 / 0 / 51    | 1 / 7 / 50; 2 / 14 / 50   | 3 / 3 / 52; 0 / 4 / 48  |
| shake-moderate                                                                                             | calibration | 16 / 224 / 344; 10 / 38 / 56 | 16 / 53 / 1791; 0 / 0 / 46  | 1 / 9 / 50; 1 / 12 / 50   | 3 / 6 / 51; 0 / 8 / 49  |

## The machine's words at 30 frames a second with two crops

| 30 a second, two crops: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | set         | candle                       | capsules                        | cashew                    | pcb1                      |
| --------------------------------------------------------------------------------------------------------------- | ----------- | ---------------------------- | ------------------------------- | ------------------------- | ------------------------- |
| clean                                                                                                           | test        | 26 / 343 / 348; 16 / 51 / 52 | 38 / 882 / 1804; 16 / 23 / 51   | 6 / 46 / 50; 17 / 41 / 50 | 4 / 21 / 52; 4 / 18 / 48  |
| clean                                                                                                           | calibration | 27 / 336 / 344; 19 / 55 / 56 | 159 / 1147 / 1791; 14 / 24 / 46 | 3 / 47 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| defocus-mild                                                                                                    | test        | 19 / 337 / 348; 18 / 49 / 52 | 10 / 963 / 1804; 21 / 25 / 51   | 5 / 46 / 50; 19 / 40 / 50 | 3 / 23 / 52; 5 / 17 / 48  |
| defocus-mild                                                                                                    | calibration | 14 / 335 / 344; 20 / 53 / 56 | 111 / 1152 / 1791; 16 / 25 / 46 | 3 / 50 / 50; 15 / 40 / 50 | 7 / 27 / 51; 2 / 18 / 49  |
| defocus-moderate                                                                                                | test        | 5 / 61 / 348; 2 / 7 / 52     | 0 / 160 / 1804; 2 / 2 / 51      | 4 / 46 / 50; 20 / 38 / 50 | 0 / 17 / 52; 4 / 13 / 48  |
| defocus-moderate                                                                                                | calibration | 6 / 71 / 344; 4 / 11 / 56    | 24 / 234 / 1791; 1 / 3 / 46     | 2 / 49 / 50; 15 / 33 / 50 | 6 / 22 / 51; 2 / 13 / 49  |
| dim-mild                                                                                                        | test        | 7 / 347 / 348; 28 / 48 / 52  | 18 / 76 / 1804; 1 / 1 / 51      | 2 / 49 / 50; 24 / 41 / 50 | 0 / 42 / 52; 17 / 20 / 48 |
| dim-mild                                                                                                        | calibration | 7 / 343 / 344; 27 / 54 / 56  | 74 / 661 / 1791; 9 / 15 / 46    | 1 / 48 / 50; 25 / 41 / 50 | 3 / 37 / 51; 13 / 20 / 49 |
| dim-moderate                                                                                                    | test        | 0 / 178 / 348; 21 / 24 / 52  | 65 / 65 / 1804; 0 / 2 / 51      | 0 / 31 / 50; 20 / 22 / 50 | 0 / 51 / 52; 33 / 33 / 48 |
| dim-moderate                                                                                                    | calibration | 0 / 219 / 344; 19 / 31 / 56  | 86 / 375 / 1791; 3 / 8 / 46     | 0 / 36 / 50; 22 / 24 / 50 | 1 / 35 / 51; 21 / 21 / 49 |
| drops-mild                                                                                                      | test        | 26 / 343 / 348; 16 / 51 / 52 | 36 / 819 / 1804; 12 / 18 / 51   | 6 / 46 / 50; 17 / 41 / 50 | 4 / 21 / 52; 4 / 18 / 48  |
| drops-mild                                                                                                      | calibration | 27 / 337 / 344; 19 / 55 / 56 | 151 / 1108 / 1791; 13 / 24 / 46 | 3 / 46 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| drops-moderate                                                                                                  | test        | 28 / 345 / 348; 16 / 51 / 52 | 34 / 720 / 1804; 11 / 16 / 51   | 6 / 46 / 50; 17 / 41 / 50 | 4 / 20 / 52; 3 / 17 / 48  |
| drops-moderate                                                                                                  | calibration | 25 / 335 / 344; 19 / 55 / 56 | 141 / 1034 / 1791; 13 / 24 / 46 | 3 / 45 / 50; 13 / 40 / 50 | 7 / 24 / 51; 3 / 20 / 49  |
| glare-mild                                                                                                      | test        | 16 / 343 / 348; 18 / 46 / 52 | 18 / 891 / 1804; 15 / 18 / 51   | 2 / 43 / 50; 20 / 39 / 50 | 2 / 26 / 52; 6 / 13 / 48  |
| glare-mild                                                                                                      | calibration | 13 / 337 / 344; 21 / 53 / 56 | 112 / 1174 / 1791; 14 / 24 / 46 | 2 / 49 / 50; 18 / 38 / 50 | 7 / 28 / 51; 6 / 18 / 49  |
| glare-moderate                                                                                                  | test        | 11 / 346 / 348; 28 / 50 / 52 | 11 / 543 / 1804; 4 / 7 / 51     | 2 / 45 / 50; 22 / 35 / 50 | 0 / 4 / 52; 0 / 2 / 48    |
| glare-moderate                                                                                                  | calibration | 10 / 341 / 344; 25 / 54 / 56 | 96 / 1007 / 1791; 9 / 19 / 46   | 2 / 48 / 50; 20 / 38 / 50 | 4 / 6 / 51; 1 / 10 / 49   |
| jpeg-mild                                                                                                       | test        | 28 / 326 / 348; 14 / 49 / 52 | 36 / 404 / 1804; 7 / 12 / 51    | 6 / 44 / 50; 17 / 41 / 50 | 5 / 7 / 52; 1 / 16 / 48   |
| jpeg-mild                                                                                                       | calibration | 26 / 331 / 344; 21 / 55 / 56 | 175 / 780 / 1791; 6 / 17 / 46   | 3 / 46 / 50; 14 / 41 / 50 | 7 / 12 / 51; 0 / 18 / 49  |
| jpeg-moderate                                                                                                   | test        | 253 / 295 / 348; 1 / 48 / 52 | 67 / 113 / 1804; 0 / 6 / 51     | 2 / 13 / 50; 6 / 27 / 50  | 6 / 6 / 52; 0 / 14 / 48   |
| jpeg-moderate                                                                                                   | calibration | 206 / 269 / 344; 3 / 46 / 56 | 241 / 363 / 1791; 0 / 9 / 46    | 3 / 15 / 50; 5 / 22 / 50  | 8 / 8 / 51; 0 / 18 / 49   |
| motion-mild                                                                                                     | test        | 16 / 280 / 348; 15 / 41 / 52 | 14 / 751 / 1804; 13 / 15 / 51   | 5 / 47 / 50; 19 / 42 / 50 | 4 / 24 / 52; 5 / 17 / 48  |
| motion-mild                                                                                                     | calibration | 14 / 313 / 344; 18 / 48 / 56 | 105 / 970 / 1791; 14 / 22 / 46  | 2 / 49 / 50; 14 / 37 / 50 | 7 / 29 / 51; 3 / 20 / 49  |
| motion-moderate                                                                                                 | test        | 5 / 32 / 348; 2 / 7 / 52     | 3 / 31 / 1804; 0 / 0 / 51       | 4 / 45 / 50; 20 / 36 / 50 | 2 / 6 / 52; 0 / 4 / 48    |
| motion-moderate                                                                                                 | calibration | 5 / 36 / 344; 3 / 5 / 56     | 12 / 72 / 1791; 0 / 0 / 46      | 2 / 46 / 50; 15 / 34 / 50 | 3 / 9 / 51; 0 / 5 / 49    |
| noise-mild                                                                                                      | test        | 26 / 342 / 348; 15 / 50 / 52 | 207 / 210 / 1804; 0 / 9 / 51    | 6 / 46 / 50; 17 / 41 / 50 | 4 / 22 / 52; 4 / 18 / 48  |
| noise-mild                                                                                                      | calibration | 27 / 335 / 344; 19 / 55 / 56 | 325 / 673 / 1791; 2 / 14 / 46   | 3 / 45 / 50; 12 / 39 / 50 | 7 / 22 / 51; 3 / 20 / 49  |
| noise-moderate                                                                                                  | test        | 32 / 93 / 348; 3 / 35 / 52   | 958 / 958 / 1804; 0 / 16 / 51   | 5 / 45 / 50; 17 / 41 / 50 | 4 / 22 / 52; 4 / 16 / 48  |
| noise-moderate                                                                                                  | calibration | 41 / 96 / 344; 3 / 38 / 56   | 591 / 601 / 1791; 0 / 17 / 46   | 3 / 43 / 50; 10 / 36 / 50 | 7 / 21 / 51; 3 / 19 / 49  |
| shake-mild                                                                                                      | test        | 26 / 347 / 348; 16 / 51 / 52 | 35 / 888 / 1804; 17 / 24 / 51   | 5 / 45 / 50; 17 / 41 / 50 | 4 / 21 / 52; 3 / 18 / 48  |
| shake-mild                                                                                                      | calibration | 27 / 335 / 344; 19 / 55 / 56 | 159 / 1151 / 1791; 15 / 25 / 46 | 3 / 49 / 50; 13 / 40 / 50 | 8 / 23 / 51; 3 / 20 / 49  |
| shake-moderate                                                                                                  | test        | 11 / 218 / 348; 13 / 33 / 52 | 26 / 420 / 1804; 9 / 13 / 51    | 3 / 26 / 50; 11 / 23 / 50 | 2 / 13 / 52; 3 / 11 / 48  |
| shake-moderate                                                                                                  | calibration | 12 / 154 / 344; 5 / 24 / 56  | 113 / 750 / 1791; 10 / 17 / 46  | 2 / 34 / 50; 8 / 23 / 50  | 3 / 12 / 51; 2 / 12 / 49  |

## Bent boxes

| Bent boxes, clean: good parts failed / with a verdict / all; defective parts passed / with a verdict / all | set         | candle                        | capsules                       | cashew                    | pcb1                     |
| ---------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------- | ------------------------------ | ------------------------- | ------------------------ |
| 173 ms, one crop                                                                                           | test        | 38 / 71 / 348; 1 / 22 / 52    | 3 / 18 / 1804; 0 / 0 / 51      | 5 / 41 / 50; 11 / 34 / 50 | 1 / 2 / 52; 0 / 6 / 48   |
| 173 ms, one crop                                                                                           | calibration | 29 / 90 / 344; 4 / 27 / 56    | 20 / 67 / 1791; 0 / 0 / 46     | 3 / 39 / 50; 8 / 33 / 50  | 4 / 6 / 51; 0 / 9 / 49   |
| 223 ms, two crops                                                                                          | test        | 28 / 78 / 348; 0 / 25 / 52    | 3 / 11 / 1804; 0 / 0 / 51      | 3 / 24 / 50; 7 / 25 / 50  | 1 / 1 / 52; 0 / 5 / 48   |
| 223 ms, two crops                                                                                          | calibration | 34 / 99 / 344; 3 / 32 / 56    | 22 / 60 / 1791; 0 / 1 / 46     | 1 / 27 / 50; 7 / 25 / 50  | 5 / 7 / 51; 0 / 7 / 49   |
| 30 a second, two crops                                                                                     | test        | 154 / 296 / 348; 5 / 49 / 52  | 66 / 630 / 1804; 7 / 14 / 51   | 5 / 44 / 50; 16 / 41 / 50 | 5 / 13 / 52; 3 / 15 / 48 |
| 30 a second, two crops                                                                                     | calibration | 120 / 294 / 344; 10 / 54 / 56 | 199 / 929 / 1791; 10 / 22 / 46 | 3 / 43 / 50; 12 / 41 / 50 | 8 / 19 / 51; 1 / 17 / 49 |

## The bar for the word PASS

Sums and quotients of the three tables of words above. Of equal counts the first stands here: 6 of 6 boards, though at 30 frames a second 33 of 33 are passed in the same light. Calibration decides the word; test could only have taken it away.

| The bar for PASS: at most 0.10 of 51 counts                  | set         | candle                               | capsules                             | cashew                          | pcb1                           |
| ------------------------------------------------------------ | ----------- | ------------------------------------ | ------------------------------------ | ------------------------------- | ------------------------------ |
| worst count: defective parts passed, of those with a verdict | test        | 21 of 24 (0.88)                      | 1 of 1 (1.00)                        | 11 of 12 (0.92)                 | 6 of 6 (1.00)                  |
| worst count: defective parts passed, of those with a verdict | calibration | 19 of 31 (0.61)                      | 16 of 25 (0.64)                      | 5 of 5 (1.00)                   | 5 of 5 (1.00)                  |
| its coverage: with a verdict, of all defective parts         | test        | 24 of 52                             | 1 of 51                              | 12 of 50                        | 6 of 48                        |
| its coverage: with a verdict, of all defective parts         | calibration | 31 of 56                             | 25 of 46                             | 5 of 50                         | 5 of 49                        |
| where                                                        | test        | dim-moderate, 30 a second, two crops | drops-moderate, 173 ms, one crop     | dim-moderate, 173 ms, one crop  | dim-moderate, 173 ms, one crop |
| where                                                        | calibration | dim-moderate, 30 a second, two crops | defocus-mild, 30 a second, two crops | dim-moderate, 223 ms, two crops | dim-moderate, 173 ms, one crop |
| counts over the bar                                          | test        | 41                                   | 15                                   | 49                              | 28                             |
| counts over the bar                                          | calibration | 41                                   | 14                                   | 49                              | 16                             |
| counts with no verdict on a defective part                   | test        | 4                                    | 31                                   | 0                               | 0                              |
| counts with no verdict on a defective part                   | calibration | 4                                    | 22                                   | 0                               | 0                              |

## What a look is worth

Looks in the 50 defective pictures alone, at 173 ms. For cashews and boards each look at a defective part stands there twice, once with its highest cell and once without the defect's cells.

| Looks that claim 1.5: right, both sides weighed alike (looks that claim it) | set         | candle             | capsules             | cashew            | pcb1              |
| --------------------------------------------------------------------------- | ----------- | ------------------ | -------------------- | ----------------- | ----------------- |
| clean                                                                       | test        | 0.97 (551 of 2108) | 0.48 (13 of 10626)   | 0.85 (182 of 860) | 0.94 (35 of 702)  |
| clean                                                                       | calibration | 0.97 (661 of 2084) | 0.00 (159 of 10848)  | 0.90 (185 of 866) | 0.64 (107 of 690) |
| dim-mild                                                                    | test        | 0.95 (139 of 2108) | – (0 of 10626)       | 0.80 (93 of 860)  | – (0 of 702)      |
| dim-mild                                                                    | calibration | 1.00 (224 of 2084) | 0.00 (16 of 10848)   | 1.00 (31 of 866)  | 0.63 (19 of 690)  |
| dim-moderate                                                                | test        | 1.00 (27 of 2108)  | – (0 of 10626)       | – (0 of 860)      | – (0 of 702)      |
| dim-moderate                                                                | calibration | 1.00 (75 of 2084)  | 0.00 (1 of 10848)    | – (0 of 866)      | – (0 of 690)      |
| motion-mild                                                                 | test        | 0.96 (659 of 2108) | 0.00 (3 of 10626)    | 0.83 (158 of 860) | 1.00 (25 of 702)  |
| motion-mild                                                                 | calibration | 0.98 (765 of 2084) | 0.00 (113 of 10848)  | 0.88 (158 of 866) | 0.64 (106 of 690) |
| motion-moderate                                                             | test        | 0.93 (579 of 2108) | 0.00 (3 of 10626)    | 0.81 (144 of 860) | 1.00 (14 of 702)  |
| motion-moderate                                                             | calibration | 0.95 (623 of 2084) | 0.00 (73 of 10848)   | 0.86 (105 of 866) | 0.55 (88 of 690)  |
| defocus-mild                                                                | test        | 0.95 (673 of 2108) | – (0 of 10626)       | 0.83 (159 of 860) | 1.00 (30 of 702)  |
| defocus-mild                                                                | calibration | 0.99 (738 of 2084) | 0.00 (99 of 10848)   | 0.88 (158 of 866) | 0.64 (107 of 690) |
| defocus-moderate                                                            | test        | 0.94 (674 of 2108) | – (0 of 10626)       | 0.80 (137 of 860) | 1.00 (14 of 702)  |
| defocus-moderate                                                            | calibration | 0.98 (754 of 2084) | 0.00 (65 of 10848)   | 0.91 (99 of 866)  | 0.65 (75 of 690)  |
| noise-mild                                                                  | test        | 0.96 (268 of 2108) | 0.31 (25 of 10626)   | 0.85 (179 of 860) | 0.97 (33 of 702)  |
| noise-mild                                                                  | calibration | 0.98 (337 of 2084) | 0.00 (177 of 10848)  | 0.90 (185 of 866) | 0.64 (107 of 690) |
| noise-moderate                                                              | test        | 0.96 (280 of 2108) | 0.40 (516 of 10626)  | 0.84 (173 of 860) | 1.00 (31 of 702)  |
| noise-moderate                                                              | calibration | 0.97 (342 of 2084) | 0.59 (1213 of 10848) | 0.90 (182 of 866) | 0.64 (107 of 690) |
| jpeg-mild                                                                   | test        | 0.95 (278 of 2108) | 0.55 (10 of 10626)   | 0.85 (178 of 860) | 0.94 (35 of 702)  |
| jpeg-mild                                                                   | calibration | 0.98 (333 of 2084) | 0.00 (178 of 10848)  | 0.90 (183 of 866) | 0.64 (107 of 690) |
| jpeg-moderate                                                               | test        | 0.74 (602 of 2108) | 0.00 (6 of 10626)    | 0.84 (176 of 860) | 0.93 (36 of 702)  |
| jpeg-moderate                                                               | calibration | 0.80 (615 of 2084) | 0.39 (244 of 10848)  | 0.90 (181 of 866) | 0.63 (113 of 690) |
| glare-mild                                                                  | test        | 0.96 (590 of 2108) | 0.00 (6 of 10626)    | 0.82 (139 of 860) | 0.81 (11 of 702)  |
| glare-mild                                                                  | calibration | 0.98 (611 of 2084) | 0.00 (89 of 10848)   | 0.92 (123 of 866) | 0.64 (71 of 690)  |
| glare-moderate                                                              | test        | 0.96 (339 of 2108) | 0.00 (5 of 10626)    | 0.82 (88 of 860)  | 0.82 (6 of 702)   |
| glare-moderate                                                              | calibration | 0.98 (414 of 2084) | 0.00 (57 of 10848)   | 0.91 (72 of 866)  | 0.60 (56 of 690)  |
| drops-mild                                                                  | test        | 0.97 (548 of 2105) | 0.00 (12 of 10637)   | 0.85 (183 of 860) | 0.94 (35 of 702)  |
| drops-mild                                                                  | calibration | 0.97 (656 of 2076) | 0.00 (158 of 10846)  | 0.90 (185 of 866) | 0.64 (107 of 688) |
| drops-moderate                                                              | test        | 0.97 (555 of 2108) | 0.00 (14 of 10624)   | 0.85 (183 of 858) | 0.94 (35 of 700)  |
| drops-moderate                                                              | calibration | 0.97 (669 of 2079) | 0.08 (159 of 10822)  | 0.90 (184 of 866) | 0.64 (107 of 684) |
| shake-mild                                                                  | test        | 0.97 (546 of 2111) | 0.73 (5 of 10630)    | 0.85 (180 of 854) | 0.92 (37 of 700)  |
| shake-mild                                                                  | calibration | 0.96 (654 of 2084) | 0.00 (173 of 10829)  | 0.90 (185 of 860) | 0.64 (109 of 684) |
| shake-moderate                                                              | test        | 0.96 (549 of 2121) | 0.85 (3 of 10624)    | 0.85 (179 of 858) | 0.83 (47 of 694)  |
| shake-moderate                                                              | calibration | 0.97 (642 of 2087) | 0.00 (163 of 10794)  | 0.90 (185 of 858) | 0.64 (107 of 682) |

## Without a defect

| AUROC by the part, clean [95%, drawn by pictures] (parts)                | set         | candle                          | capsules                        | cashew                        | pcb1                          |
| ------------------------------------------------------------------------ | ----------- | ------------------------------- | ------------------------------- | ----------------------------- | ----------------------------- |
| no defect: good parts of defective pictures against those of normal ones | test        | 0.48 [0.41, 0.56] (148 and 200) | 0.57 [0.51, 0.62] (840 and 887) | –                             | –                             |
| no defect: good parts of defective pictures against those of normal ones | calibration | 0.51 [0.44, 0.58] (144 and 200) | 0.54 [0.49, 0.58] (865 and 863) | –                             | –                             |
| no defect: defective pictures without their defect against normal ones   | test        | –                               | –                               | 0.52 [0.40, 0.64] (46 and 46) | 0.49 [0.37, 0.61] (48 and 48) |
| no defect: defective pictures without their defect against normal ones   | calibration | –                               | –                               | 0.57 [0.46, 0.68] (48 and 48) | 0.54 [0.42, 0.65] (49 and 49) |
| no defect: normal ones of the rare session against the others            | test        | –                               | –                               | 0.44 [0.28, 0.60] (18 and 32) | –                             |
| no defect: normal ones of the rare session against the others            | calibration | –                               | –                               | 0.51 [0.34, 0.68] (19 and 31) | –                             |

## "Not a known part"

| Looks called "not a known part" | set         | candle       | capsules       | cashew      | pcb1       |
| ------------------------------- | ----------- | ------------ | -------------- | ----------- | ---------- |
| good parts, clean               | test        | 0 of 3648    | 7 of 20581     | 8 of 471    | 0 of 377   |
| good parts, clean               | calibration | 0 of 3575    | 37 of 20512    | 1 of 445    | 0 of 359   |
| good parts, mild                | test        | 8 of 29180   | 69 of 164651   | 63 of 3764  | 0 of 3016  |
| good parts, mild                | calibration | 5 of 28597   | 200 of 164073  | 18 of 3558  | 0 of 2870  |
| good parts, moderate            | test        | 742 of 29190 | 9973 of 164604 | 288 of 3761 | 1 of 3013  |
| good parts, moderate            | calibration | 488 of 28601 | 9765 of 163996 | 173 of 3558 | 5 of 2869  |
| defective parts, clean          | test        | 0 of 552     | 0 of 596       | 42 of 465   | 7 of 351   |
| defective parts, clean          | calibration | 0 of 584     | 0 of 545       | 27 of 450   | 0 of 345   |
| defective parts, mild           | test        | 1 of 4416    | 0 of 4772      | 307 of 3716 | 46 of 2807 |
| defective parts, mild           | calibration | 1 of 4669    | 9 of 4359      | 197 of 3597 | 0 of 2756  |
| defective parts, moderate       | test        | 194 of 4420  | 397 of 4765    | 574 of 3719 | 57 of 2803 |
| defective parts, moderate       | calibration | 164 of 4672  | 318 of 4355    | 490 of 3597 | 25 of 2753 |

## Whole pictures

A figure of whole pictures does not show that a defect was found, since the photographs of the two labels differ apart from it ([data.md](data.md), "The background").

| AUROC of whole pictures, clean, 30 a second, 100 pictures                              | set         | candle            | capsules          | cashew            | pcb1              |
| -------------------------------------------------------------------------------------- | ----------- | ----------------- | ----------------- | ----------------- | ----------------- |
| each by its highest part [95%]                                                         | test        | 0.77 [0.68, 0.86] | 0.62 [0.50, 0.73] | 0.70 [0.58, 0.80] | 0.74 [0.63, 0.83] |
| each by its highest part [95%]                                                         | calibration | 0.85 [0.77, 0.92] | 0.53 [0.42, 0.65] | 0.78 [0.67, 0.87] | 0.76 [0.67, 0.85] |
| the background's figure: the cloth and the part's own colour, outside the defect's box | test        | 0.86              | 0.79              | 0.83              | 0.72              |
| the background's figure: the cloth and the part's own colour, outside the defect's box | calibration | 0.71              | 0.83              | 0.85              | 0.86              |

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.
