# Spike S1: the tables

Made from the raw logs by `node spikes/s1/tables.mjs spikes/s1/logs/run1/a.json spikes/s1/logs/run1/b.json spikes/s1/logs/run2/a.json spikes/s1/logs/run2/b.json`. Times are in milliseconds unless a column says otherwise. The answer and what the tables cannot say are in [s1.md](s1.md).

### Machines

| Runner | Processor | Cores | Browser | Load before, after | Benchmark index, median |
| --- | --- | --- | --- | --- | --- |
| run1/a | AMD EPYC 9V74 80-Core Processor | 4 | Chrome/158.0.8127.88 | 0.78, 3.44 | 147797 |
| run1/b | AMD EPYC 7763 64-Core Processor | 4 | Chrome/158.0.8127.88 | 1.01, 3.33 | 129149 |
| run2/a | AMD EPYC 7763 64-Core Processor | 4 | Chrome/158.0.8127.88 | 0.45, 2.97 | 126419 |
| run2/b | AMD EPYC 7763 64-Core Processor | 4 | Chrome/158.0.8127.88 | 0.36, 2.96 | 126055 |

### Sizes a visitor fetches

| File | Group | Raw MB | gzip MB | Brotli MB |
| --- | --- | --- | --- | --- |
| ort.wasm.min.mjs | runtime, wasm | 0.05 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.mjs | runtime, wasm | 0.02 | 0.01 | 0.01 |
| ort-wasm-simd-threaded.wasm | runtime, wasm | 14.85 | 3.83 | 2.45 |
| ort.jspi.min.mjs | runtime, WebGPU (JSPI) | 0.07 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.jspi.mjs | runtime, WebGPU (JSPI) | 0.05 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.jspi.wasm | runtime, WebGPU (JSPI) | 17.92 | 4.43 | 2.87 |
| backbone.onnx | model | 0.77 | 0.71 | 0.70 |
| yolox_nano.onnx | model | 3.66 | 3.38 | 3.35 |

Tier B (wasm runtime and both models): 19.36 MB raw, 6.52 MB Brotli. Tier A (JSPI runtime and both models): 22.48 MB raw, 6.96 MB Brotli. Largest single file: 17.92 MB raw, against 26.21 MB (25 MiB).

### Times on runner run1/a, ms

| Where · threads · throttle | Load, first frame | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 351 / 127 | 8.8 / 18 | 14 / 17 | 23 / 34 | 32–38 | 71 / 76 | 152534 |
| worker · 4 threads · 1× | 380 / 154 | 15 / 31 | 12 / 19 | 28 / 45 | 43–52 | 40 / 54 | 147761 |
| worker · 1 thread · 4× | 385 / 155 | 10 / 22 | 17 / 22 | 28 / 40 | 37–43 | 75 / 91 | 135926 |
| main · 1 thread · 1× | 360 / 118 | 8.5 / 14 | 14 / 17 | 22 / 31 | 30–33 | 72 / 74 | 150103 |
| main · 1 thread · 4× | 1115 / 181 | 38 / 53 | 61 / 67 | 97 / 121 | 115–140 | 309 / 318 | 33397 |
| main · 1 thread · 6× | 1604 / 286 | 57 / 89 | 93 / 100 | 149 / 187 | 187–202 | 465 / 482 | 21571 |
| main · 4 threads · 1× | 390 / 117 | 15 / 28 | 11 / 19 | 25 / 43 | 39–48 | 39 / 55 | 144373 |
| main · 4 threads · 4× | 1104 / 159 | 54 / 69 | 35 / 45 | 89 / 112 | 105–122 | 146 / 164 | 33172 |
| main · 4 threads · 6× | 1608 / 235 | 70 / 104 | 54 / 66 | 124 / 168 | 151–194 | 219 / 241 | 21727 |
| webgpu · 1 thread · 1× | 906 / 3635 | 9.7 / 21 | 675 / 695 | 685 / 708 | 704–712 | 3669 / 3719 | 147785 |

### Times on runner run1/b, ms

| Where · threads · throttle | Load, first frame | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 494 / 166 | 11 / 27 | 18 / 23 | 29 / 47 | 43–59 | 86 / 89 | 131903 |
| worker · 4 threads · 1× | 492 / 177 | 20 / 32 | 15 / 25 | 34 / 56 | 51–69 | 47 / 69 | 123736 |
| worker · 1 thread · 4× | 497 / 190 | 12 / 31 | 22 / 28 | 34 / 57 | 56–64 | 90 / 108 | 122284 |
| main · 1 thread · 1× | 453 / 140 | 11 / 17 | 18 / 22 | 28 / 40 | 40–45 | 85 / 90 | 130078 |
| main · 1 thread · 4× | 1448 / 254 | 49 / 94 | 79 / 87 | 128 / 175 | 175–192 | 374 / 393 | 28355 |
| main · 1 thread · 6× | 2041 / 379 | 75 / 115 | 121 / 133 | 197 / 243 | 243–287 | 564 / 591 | 17804 |
| main · 4 threads · 1× | 518 / 164 | 19 / 35 | 14 / 24 | 33 / 56 | 53–60 | 46 / 68 | 123193 |
| main · 4 threads · 4× | 1525 / 214 | 72 / 98 | 48 / 59 | 119 / 151 | 146–165 | 171 / 193 | 29331 |
| main · 4 threads · 6× | 2051 / 295 | 98 / 128 | 71 / 84 | 169 / 210 | 210–227 | 254 / 284 | 18604 |
| webgpu · 1 thread · 1× | 1306 / 4294 | 12 / 28 | 921 / 951 | 936 / 968 | 961–983 | 4835 / 4984 | 130692 |

### Times on runner run2/a, ms

| Where · threads · throttle | Load, first frame | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 454 / 153 | 11 / 28 | 18 / 23 | 29 / 48 | 46–60 | 85 / 90 | 132429 |
| worker · 4 threads · 1× | 481 / 186 | 20 / 41 | 17 / 24 | 37 / 64 | 64–72 | 47 / 70 | 124968 |
| worker · 1 thread · 4× | 492 / 200 | 12 / 29 | 22 / 29 | 35 / 51 | 48–54 | 90 / 108 | 101160 |
| main · 1 thread · 1× | 454 / 147 | 11 / 19 | 17 / 22 | 28 / 39 | 38–44 | 85 / 88 | 130040 |
| main · 1 thread · 4× | 1414 / 223 | 50 / 63 | 79 / 88 | 128 / 149 | 142–186 | 370 / 389 | 28696 |
| main · 1 thread · 6× | 1988 / 349 | 73 / 134 | 121 / 133 | 194 / 258 | 258–282 | 561 / 585 | 18371 |
| main · 4 threads · 1× | 529 / 158 | 19 / 29 | 13 / 25 | 33 / 54 | 49–61 | 46 / 61 | 122298 |
| main · 4 threads · 4× | 1437 / 219 | 70 / 94 | 48 / 57 | 117 / 150 | 140–184 | 169 / 192 | 28733 |
| main · 4 threads · 6× | 2020 / 306 | 95 / 137 | 72 / 87 | 167 / 222 | 213–269 | 254 / 286 | 18466 |
| webgpu · 1 thread · 1× | 1166 / 4284 | 12 / 29 | 913 / 940 | 925 / 955 | 944–969 | 4759 / 4839 | 128897 |

### Times on runner run2/b, ms

| Where · threads · throttle | Load, first frame | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 440 / 155 | 11 / 31 | 18 / 23 | 29 / 50 | 49–64 | 85 / 91 | 131430 |
| worker · 4 threads · 1× | 488 / 185 | 20 / 31 | 16 / 25 | 35 / 52 | 52–73 | 47 / 65 | 124664 |
| worker · 1 thread · 4× | 484 / 183 | 12 / 33 | 21 / 28 | 35 / 57 | 49–68 | 89 / 107 | 109457 |
| main · 1 thread · 1× | 454 / 135 | 11 / 20 | 18 / 22 | 28 / 39 | 38–44 | 86 / 88 | 129235 |
| main · 1 thread · 4× | 1434 / 246 | 51 / 104 | 82 / 92 | 133 / 192 | 190–205 | 381 / 401 | 28239 |
| main · 1 thread · 6× | 2156 / 360 | 79 / 134 | 128 / 141 | 207 / 263 | 263–300 | 584 / 612 | 17175 |
| main · 4 threads · 1× | 526 / 195 | 19 / 29 | 13 / 25 | 32 / 54 | 52–63 | 46 / 70 | 121223 |
| main · 4 threads · 4× | 1515 / 245 | 71 / 97 | 48 / 59 | 119 / 157 | 150–168 | 171 / 196 | 28167 |
| main · 4 threads · 6× | 2167 / 295 | 101 / 150 | 72 / 86 | 173 / 228 | 228–276 | 253 / 282 | 17271 |
| webgpu · 1 thread · 1× | 1157 / 4167 | 12 / 29 | 914 / 949 | 927 / 962 | 932–969 | 4819 / 4993 | 129572 |

### The plan's exit steps on runner run2/a, ms

| Condition | Locator p50 / p95 | Crops p50 / p95 | Locator + crops p50 / p95 |
| --- | --- | --- | --- |
| 1 thread · 4× · locator 320 px · 2 crops | 29 / 51 | 80 / 87 | 109 / 135 |
| 1 thread · 4× · locator 256 px · 2 crops | 20 / 54 | 79 / 87 | 99 / 135 |
| 1 thread · 4× · locator 256 px · 1 crop | 19 / 35 | 41 / 48 | 59 / 88 |
| 4 threads · 1× · locator 320 px · 2 crops | 11 / 22 | 14 / 25 | 25 / 45 |
| 4 threads · 1× · locator 256 px · 2 crops | 7.5 / 20 | 14 / 26 | 21 / 46 |
| 2 threads · 1× · locator 416 px · 2 crops | 11 / 21 | 11 / 17 | 22 / 35 |

### The plan's exit steps on runner run2/b, ms

| Condition | Locator p50 / p95 | Crops p50 / p95 | Locator + crops p50 / p95 |
| --- | --- | --- | --- |
| 1 thread · 4× · locator 320 px · 2 crops | 33 / 48 | 84 / 92 | 116 / 136 |
| 1 thread · 4× · locator 256 px · 2 crops | 21 / 56 | 83 / 92 | 105 / 141 |
| 1 thread · 4× · locator 256 px · 1 crop | 21 / 35 | 41 / 48 | 62 / 91 |
| 4 threads · 1× · locator 320 px · 2 crops | 11 / 20 | 13 / 24 | 24 / 45 |
| 4 threads · 1× · locator 256 px · 2 crops | 7.3 / 17 | 14 / 25 | 21 / 40 |
| 2 threads · 1× · locator 416 px · 2 crops | 11 / 18 | 11 / 17 | 21 / 34 |

### Does the throttle reach the code?

| Runner | Code ran in | Throttle | Kernel where the code ran, slower by | Main thread's kernel, slower by | Throttle on the worker |
| --- | --- | --- | --- | --- | --- |
| run1/a | worker | 4× | 1.00 | 4.20 | refused: Operation is only supported for pages, not workers |
| run1/a | main | 4× | 4.13 | 4.14 | no worker |
| run1/a | main | 6× | 6.23 | 6.24 | no worker |
| run1/b | worker | 4× | 1.02 | 4.17 | refused: Operation is only supported for pages, not workers |
| run1/b | main | 4× | 4.21 | 4.16 | no worker |
| run1/b | main | 6× | 6.22 | 6.31 | no worker |
| run2/a | worker | 4× | 1.01 | 4.17 | refused: Operation is only supported for pages, not workers |
| run2/a | main | 4× | 4.15 | 4.18 | no worker |
| run2/a | main | 6× | 6.25 | 6.28 | no worker |
| run2/b | worker | 4× | 1.00 | 4.15 | refused: Operation is only supported for pages, not workers |
| run2/b | main | 4× | 4.15 | 4.19 | no worker |
| run2/b | main | 6× | 6.26 | 6.28 | no worker |

### The second clock

| Runner | Condition | Stages summed inside the page, ms a frame | Driver's wall clock, ms a frame | Ratio |
| --- | --- | --- | --- | --- |
| run1/a | worker · 1 thread · 1× | 96 | 97 | 1.01 |
| run1/a | worker · 4 threads · 1× | 72 | 73 | 1.02 |
| run1/a | worker · 1 thread · 4× | 108 | 109 | 1.01 |
| run1/a | main · 1 thread · 1× | 94 | 96 | 1.01 |
| run1/a | main · 1 thread · 4× | 409 | 414 | 1.01 |
| run1/a | main · 1 thread · 6× | 619 | 627 | 1.01 |
| run1/a | main · 4 threads · 1× | 69 | 70 | 1.02 |
| run1/a | main · 4 threads · 4× | 239 | 244 | 1.02 |
| run1/a | main · 4 threads · 6× | 349 | 357 | 1.02 |
| run1/a | webgpu · 1 thread · 1× | 4358 | 4360 | 1.00 |
| run1/b | worker · 1 thread · 1× | 117 | 119 | 1.01 |
| run1/b | worker · 4 threads · 1× | 88 | 89 | 1.02 |
| run1/b | worker · 1 thread · 4× | 129 | 130 | 1.01 |
| run1/b | main · 1 thread · 1× | 116 | 117 | 1.01 |
| run1/b | main · 1 thread · 4× | 505 | 511 | 1.01 |
| run1/b | main · 1 thread · 6× | 765 | 773 | 1.01 |
| run1/b | main · 4 threads · 1× | 85 | 86 | 1.02 |
| run1/b | main · 4 threads · 4× | 295 | 301 | 1.02 |
| run1/b | main · 4 threads · 6× | 430 | 439 | 1.02 |
| run1/b | webgpu · 1 thread · 1× | 5790 | 5792 | 1.00 |
| run2/a | worker · 1 thread · 1× | 117 | 118 | 1.01 |
| run2/a | worker · 4 threads · 1× | 89 | 91 | 1.01 |
| run2/a | worker · 1 thread · 4× | 128 | 130 | 1.01 |
| run2/a | main · 1 thread · 1× | 114 | 116 | 1.01 |
| run2/a | main · 1 thread · 4× | 501 | 506 | 1.01 |
| run2/a | main · 1 thread · 6× | 763 | 772 | 1.01 |
| run2/a | main · 4 threads · 1× | 83 | 84 | 1.02 |
| run2/a | main · 4 threads · 4× | 291 | 297 | 1.02 |
| run2/a | main · 4 threads · 6× | 426 | 435 | 1.02 |
| run2/a | webgpu · 1 thread · 1× | 5687 | 5688 | 1.00 |
| run2/b | worker · 1 thread · 1× | 117 | 118 | 1.01 |
| run2/b | worker · 4 threads · 1× | 88 | 89 | 1.02 |
| run2/b | worker · 1 thread · 4× | 129 | 130 | 1.01 |
| run2/b | main · 1 thread · 1× | 115 | 116 | 1.01 |
| run2/b | main · 1 thread · 4× | 519 | 525 | 1.01 |
| run2/b | main · 1 thread · 6× | 795 | 804 | 1.01 |
| run2/b | main · 4 threads · 1× | 83 | 85 | 1.02 |
| run2/b | main · 4 threads · 4× | 299 | 304 | 1.02 |
| run2/b | main · 4 threads · 6× | 433 | 441 | 1.02 |
| run2/b | webgpu · 1 thread · 1× | 5747 | 5748 | 1.00 |

### Planted faults

| Runner | Fault | What the measurement shows |
| --- | --- | --- |
| run1/a | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| run1/a | 4x throttle asked, none applied | kernel slower by 1.00, so the run is marked "throttle not applied" |
| run1/a | 4 threads asked, page not cross-origin isolated | isolated false; runtime told 1 threads, effective 1; crops 1.24× as slow as with 4 real threads |
| run1/b | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| run1/b | 4x throttle asked, none applied | kernel slower by 0.99, so the run is marked "throttle not applied" |
| run1/b | 4 threads asked, page not cross-origin isolated | isolated false; runtime told 1 threads, effective 1; crops 1.23× as slow as with 4 real threads |
| run2/a | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| run2/a | 4x throttle asked, none applied | kernel slower by 1.00, so the run is marked "throttle not applied" |
| run2/a | 4 threads asked, page not cross-origin isolated | isolated false; runtime told 1 threads, effective 1; crops 1.29× as slow as with 4 real threads |
| run2/b | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| run2/b | 4x throttle asked, none applied | kernel slower by 1.00, so the run is marked "throttle not applied" |
| run2/b | 4 threads asked, page not cross-origin isolated | isolated false; runtime told 1 threads, effective 1; crops 1.28× as slow as with 4 real threads |

### Every runner, locator + 2 crops p95, ms

| Condition | run1/a | run1/b | run2/a | run2/b | Slowest over fastest |
| --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 34 | 47 | 48 | 50 | 1.47 |
| worker · 4 threads · 1× | 45 | 56 | 64 | 52 | 1.44 |
| worker · 1 thread · 4× | 40 | 57 | 51 | 57 | 1.45 |
| main · 1 thread · 1× | 31 | 40 | 39 | 39 | 1.29 |
| main · 1 thread · 4× | 121 | 175 | 149 | 192 | 1.59 |
| main · 1 thread · 6× | 187 | 243 | 258 | 263 | 1.41 |
| main · 4 threads · 1× | 43 | 56 | 54 | 54 | 1.30 |
| main · 4 threads · 4× | 112 | 151 | 150 | 157 | 1.40 |
| main · 4 threads · 6× | 168 | 210 | 222 | 228 | 1.36 |
| webgpu · 1 thread · 1× | 708 | 968 | 955 | 962 | 1.37 |

### The classical locator against the manifest's boxes: agreement, not accuracy

| Category | Pictures | Manifest boxes met by a found box (IoU ≥ 0.5) | Found boxes that meet a manifest box |
| --- | --- | --- | --- |
| candle | 100 | 400 of 400 | 400 of 400 |
| capsules | 100 | 1792 of 1855 | 1792 of 1932 |
| cashew | 100 | 100 of 100 | 100 of 100 |
| pcb1 | 100 | 100 of 100 | 100 of 100 |
