# Spike S1: the first measurement's tables, with a detector in the loop

Made from the raw logs by `node spikes/s1/tables.mjs spikes/s1/logs/first/run1/a.json spikes/s1/logs/first/run1/b.json spikes/s1/logs/first/run2/a.json spikes/s1/logs/first/run2/b.json`. Times are in milliseconds unless a column says otherwise; a p95 is the nearest rank, the 190th of 200 sorted frames. In this measurement YOLOX-Nano ran inside every timed iteration, just before each timed frame, and in two of the four timed frames the locator found the photograph, not its parts. The answer and what the tables cannot say are in [s1.md](s1.md).

### Machines

| Runner | Processor | Cores | Browser | Load before, after | Benchmark index, median |
| --- | --- | --- | --- | --- | --- |
| run1/a | AMD EPYC 9V74 80-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.78, 3.44 | 147797 |
| run1/b | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 1.01, 3.33 | 129149 |
| run2/a | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.45, 2.97 | 126419 |
| run2/b | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.36, 2.96 | 126055 |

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

| Where · threads · throttle | Load, first frame: median (max) of 5 | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 349 (351) / 128 (134) | 8.8 / 18 | 14 / 17 | 23 / 32 | 30–37 | 71 / 76 | 152534 |
| worker · 4 threads · 1× | 376 (391) / 151 (161) | 15 / 29 | 12 / 19 | 27 / 44 | 39–45 | 40 / 53 | 147761 |
| worker · 1 thread · 4× | 385 (387) / 150 (155) | 10 / 20 | 17 / 22 | 28 / 39 | 37–42 | 75 / 91 | 135926 |
| main · 1 thread · 1× | 347 (360) / 118 (125) | 8.5 / 13 | 14 / 17 | 22 / 31 | 29–32 | 71 / 73 | 150103 |
| main · 1 thread · 4× | 1105 (1115) / 181 (194) | 38 / 51 | 61 / 66 | 97 / 118 | 110–123 | 309 / 318 | 33397 |
| main · 1 thread · 6× | 1588 (1626) / 269 (286) | 57 / 81 | 92 / 100 | 149 / 184 | 166–184 | 465 / 481 | 21571 |
| main · 4 threads · 1× | 380 (390) / 147 (152) | 15 / 28 | 11 / 18 | 25 / 43 | 38–47 | 39 / 48 | 144373 |
| main · 4 threads · 4× | 1153 (1166) / 158 (183) | 54 / 68 | 35 / 44 | 89 / 111 | 104–119 | 146 / 164 | 33172 |
| main · 4 threads · 6× | 1624 (1641) / 235 (239) | 70 / 100 | 54 / 66 | 124 / 165 | 150–175 | 219 / 238 | 21727 |
| webgpu · 1 thread · 1× | 915 (929) / 3702 (3729) | 9.7 / 20 | 675 / 695 | 684 / 707 | 700–708 | 3669 / 3719 | 147785 |

### Times on runner run1/b, ms

| Where · threads · throttle | Load, first frame: median (max) of 5 | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 494 (516) / 166 (202) | 11 / 26 | 18 / 23 | 29 / 47 | 41–47 | 86 / 89 | 131903 |
| worker · 4 threads · 1× | 495 (498) / 177 (205) | 20 / 31 | 15 / 25 | 34 / 55 | 49–68 | 47 / 66 | 123736 |
| worker · 1 thread · 4× | 482 (501) / 199 (202) | 12 / 31 | 22 / 28 | 34 / 56 | 49–57 | 90 / 108 | 122284 |
| main · 1 thread · 1× | 456 (473) / 145 (166) | 11 / 17 | 18 / 22 | 28 / 40 | 35–40 | 85 / 90 | 130078 |
| main · 1 thread · 4× | 1426 (1454) / 241 (293) | 49 / 65 | 79 / 86 | 128 / 154 | 143–154 | 374 / 392 | 28355 |
| main · 1 thread · 6× | 2041 (2130) / 344 (379) | 75 / 108 | 121 / 132 | 197 / 241 | 222–241 | 563 / 591 | 17804 |
| main · 4 threads · 1× | 507 (518) / 164 (199) | 19 / 31 | 14 / 24 | 33 / 56 | 48–57 | 46 / 67 | 123193 |
| main · 4 threads · 4× | 1458 (1537) / 214 (223) | 72 / 95 | 48 / 57 | 119 / 146 | 138–151 | 171 / 190 | 29331 |
| main · 4 threads · 6× | 2063 (2096) / 309 (324) | 98 / 124 | 71 / 83 | 169 / 209 | 197–209 | 254 / 283 | 18604 |
| webgpu · 1 thread · 1× | 1234 (1306) / 4559 (4709) | 12 / 28 | 921 / 950 | 935 / 967 | 957–979 | 4833 / 4981 | 130692 |

### Times on runner run2/a, ms

| Where · threads · throttle | Load, first frame: median (max) of 5 | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 454 (541) / 157 (176) | 11 / 28 | 18 / 22 | 29 / 48 | 43–48 | 85 / 90 | 132429 |
| worker · 4 threads · 1× | 481 (504) / 191 (219) | 20 / 41 | 17 / 24 | 37 / 64 | 51–64 | 47 / 63 | 124968 |
| worker · 1 thread · 4× | 492 (510) / 197 (217) | 12 / 27 | 22 / 29 | 35 / 50 | 45–52 | 90 / 108 | 101160 |
| main · 1 thread · 1× | 454 (464) / 165 (173) | 11 / 17 | 17 / 21 | 28 / 39 | 35–40 | 85 / 87 | 130040 |
| main · 1 thread · 4× | 1432 (1437) / 228 (238) | 49 / 62 | 79 / 88 | 128 / 149 | 142–150 | 370 / 389 | 28696 |
| main · 1 thread · 6× | 2041 (2070) / 340 (349) | 73 / 99 | 121 / 133 | 194 / 229 | 224–229 | 561 / 585 | 18371 |
| main · 4 threads · 1× | 506 (529) / 186 (227) | 19 / 28 | 13 / 24 | 33 / 54 | 43–56 | 46 / 61 | 122298 |
| main · 4 threads · 4× | 1454 (1483) / 216 (220) | 70 / 93 | 48 / 57 | 117 / 150 | 139–154 | 169 / 190 | 28733 |
| main · 4 threads · 6× | 2054 (2084) / 288 (306) | 95 / 136 | 72 / 86 | 167 / 217 | 194–236 | 254 / 282 | 18466 |
| webgpu · 1 thread · 1× | 1129 (1178) / 4321 (4408) | 12 / 29 | 912 / 939 | 925 / 954 | 936–958 | 4759 / 4839 | 128897 |

### Times on runner run2/b, ms

| Where · threads · throttle | Load, first frame: median (max) of 5 | Locator p50 / p95 | 2 crops p50 / p95 | Locator + 2 crops p50 / p95 | Its p95 over 5 repeats | YOLOX-Nano p50 / p95 | Index |
| --- | --- | --- | --- | --- | --- | --- | --- |
| worker · 1 thread · 1× | 447 (532) / 167 (203) | 11 / 30 | 18 / 23 | 29 / 50 | 40–61 | 85 / 91 | 131430 |
| worker · 4 threads · 1× | 497 (513) / 197 (210) | 20 / 28 | 16 / 25 | 35 / 52 | 48–52 | 46 / 63 | 124664 |
| worker · 1 thread · 4× | 484 (505) / 183 (202) | 12 / 32 | 21 / 28 | 35 / 57 | 47–61 | 89 / 107 | 109457 |
| main · 1 thread · 1× | 454 (459) / 161 (173) | 11 / 17 | 18 / 22 | 28 / 38 | 35–43 | 86 / 88 | 129235 |
| main · 1 thread · 4× | 1458 (1513) / 251 (256) | 51 / 103 | 82 / 91 | 133 / 190 | 151–194 | 381 / 401 | 28239 |
| main · 1 thread · 6× | 2143 (2156) / 369 (391) | 79 / 102 | 127 / 140 | 207 / 247 | 229–247 | 584 / 611 | 17175 |
| main · 4 threads · 1× | 515 (526) / 191 (199) | 19 / 29 | 13 / 24 | 32 / 54 | 50–58 | 46 / 70 | 121223 |
| main · 4 threads · 4× | 1489 (1515) / 215 (245) | 71 / 95 | 48 / 58 | 119 / 157 | 144–160 | 171 / 195 | 28167 |
| main · 4 threads · 6× | 2136 (2186) / 292 (296) | 101 / 149 | 72 / 85 | 173 / 228 | 204–228 | 253 / 280 | 17271 |
| webgpu · 1 thread · 1× | 1168 (1270) / 4176 (4741) | 12 / 29 | 914 / 947 | 927 / 961 | 931–969 | 4818 / 4990 | 129572 |

### The plan's exit steps on runner run2/a, ms

| Condition | Locator p50 / p95 | Crops p50 / p95 | Locator + crops p50 / p95 |
| --- | --- | --- | --- |
| 1 thread · 4× · locator 320 px · 2 crops | 29 / 51 | 80 / 87 | 109 / 133 |
| 1 thread · 4× · locator 256 px · 2 crops | 19 / 53 | 79 / 87 | 99 / 133 |
| 1 thread · 4× · locator 256 px · 1 crop | 19 / 35 | 41 / 47 | 59 / 87 |
| 4 threads · 1× · locator 320 px · 2 crops | 11 / 21 | 14 / 24 | 25 / 45 |
| 4 threads · 1× · locator 256 px · 2 crops | 7.5 / 18 | 14 / 26 | 21 / 43 |
| 2 threads · 1× · locator 416 px · 2 crops | 11 / 21 | 11 / 17 | 22 / 35 |

### The plan's exit steps on runner run2/b, ms

| Condition | Locator p50 / p95 | Crops p50 / p95 | Locator + crops p50 / p95 |
| --- | --- | --- | --- |
| 1 thread · 4× · locator 320 px · 2 crops | 33 / 47 | 84 / 91 | 115 / 136 |
| 1 thread · 4× · locator 256 px · 2 crops | 21 / 54 | 83 / 92 | 105 / 138 |
| 1 thread · 4× · locator 256 px · 1 crop | 21 / 33 | 41 / 48 | 62 / 86 |
| 4 threads · 1× · locator 320 px · 2 crops | 11 / 20 | 13 / 23 | 24 / 44 |
| 4 threads · 1× · locator 256 px · 2 crops | 7.3 / 16 | 14 / 24 | 21 / 40 |
| 2 threads · 1× · locator 416 px · 2 crops | 11 / 17 | 11 / 17 | 21 / 34 |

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
| run1/a | 4 threads asked, page not cross-origin isolated | isolated false; runtime told 1 threads, effective 1; crops 1.23× as slow as with 4 real threads |
| run1/b | a stage that sleeps 30 ms | locator p50 rose by 29 ms |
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
| worker · 1 thread · 1× | 32 | 47 | 48 | 50 | 1.56 |
| worker · 4 threads · 1× | 44 | 55 | 64 | 52 | 1.46 |
| worker · 1 thread · 4× | 39 | 56 | 50 | 57 | 1.46 |
| main · 1 thread · 1× | 31 | 40 | 39 | 38 | 1.31 |
| main · 1 thread · 4× | 118 | 154 | 149 | 190 | 1.62 |
| main · 1 thread · 6× | 184 | 241 | 229 | 247 | 1.34 |
| main · 4 threads · 1× | 43 | 56 | 54 | 54 | 1.31 |
| main · 4 threads · 4× | 111 | 146 | 150 | 157 | 1.41 |
| main · 4 threads · 6× | 165 | 209 | 217 | 228 | 1.38 |
| webgpu · 1 thread · 1× | 707 | 967 | 954 | 961 | 1.37 |

### The classical locator against the manifest's boxes, on bare photographs: agreement, not accuracy

| Category | Pictures | Manifest boxes met by a found box (IoU ≥ 0.5) | Found boxes that meet a manifest box | Pictures with every part found |
| --- | --- | --- | --- | --- |
| candle | 100 | 400 of 400 | 400 of 400 | 100 of 100 |
| capsules | 100 | 1792 of 1855 | 1792 of 1932 | 47 of 100 |
| cashew | 100 | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 100 | 100 of 100 | 100 of 100 | 100 of 100 |
