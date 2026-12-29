# Spike S1: the settling run's tables

Made from the raw logs by `node spikes/s1/tables.mjs spikes/s1/logs/settling/a.json spikes/s1/logs/settling/b.json spikes/s1/logs/settling/c.json spikes/s1/logs/settling/d.json spikes/s1/logs/settling/e.json spikes/s1/logs/settling/f.json spikes/s1/logs/settling/g.json spikes/s1/logs/settling/h.json`. Times are in milliseconds unless a column says otherwise; a p95 is the nearest rank, the 190th of 200 sorted frames. Only accepted runs and frames whose parts were found count, by the rule in s1.md. The answer and what the tables cannot say are in [s1.md](s1.md).

### Machines

| Runner | Processor | Cores | Browser | Load before, after | Benchmark index, median |
| --- | --- | --- | --- | --- | --- |
| settling/a | Intel(R) Xeon(R) 6975P-C | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.81, 1.48 | 170424 |
| settling/b | AMD EPYC 9V45 96-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.61, 1.91 | 189473 |
| settling/c | Intel(R) Xeon(R) 6975P-C | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.45, 1.25 | 170816 |
| settling/d | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 0.99, 1.65 | 129312 |
| settling/e | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 2.29, 1.48 | 130795 |
| settling/f | Intel(R) Xeon(R) 6975P-C | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 1.22, 1.43 | 170480 |
| settling/g | INTEL(R) XEON(R) PLATINUM 8573C | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 1.45, 1.42 | 136258 |
| settling/h | AMD EPYC 7763 64-Core Processor | 2 cores, 2 threads each | Chrome/158.0.8127.88 | 1.01, 1.27 | 132103 |

### Sizes a visitor fetches

| File | Group | Raw MB | gzip MB | Brotli MB |
| --- | --- | --- | --- | --- |
| ort.wasm.min.mjs | runtime, wasm | 0.05 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.mjs | runtime, wasm | 0.02 | 0.01 | 0.01 |
| ort-wasm-simd-threaded.wasm | runtime, wasm | 14.85 | 3.83 | 2.45 |
| ort.jspi.min.mjs | runtime, WebGPU (JSPI) | 0.07 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.jspi.mjs | runtime, WebGPU (JSPI) | 0.05 | 0.02 | 0.02 |
| ort-wasm-simd-threaded.jspi.wasm | runtime, WebGPU (JSPI) | 17.92 | 4.43 | 2.87 |
| backbone.onnx | model | 0.77 | 0.71 | 0.71 |
| yolox_nano.onnx | model | 3.66 | 3.38 | 3.35 |

Tier B (wasm runtime and the backbone): 15.70 MB raw, 3.18 MB Brotli. Tier A (JSPI runtime and the backbone): 18.82 MB raw, 3.61 MB Brotli. Tier B with YOLOX-Nano as well: 19.36 MB raw, 6.52 MB Brotli. Largest single file: 17.92 MB raw, against 26.21 MB (25 MiB).

### The rule, row by row: p95 of 200 frames on each runner, ms

| Condition | settling/a | settling/b | settling/c | settling/d | settling/e | settling/f | settling/g | settling/h | Worst repeat's p95 | Fewest frames found | Runs refused | Bar | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 55 | 44 | 56 | 77 | 80 | 55 | 86 | 78 | 94 | 200 of 200 | 0 | ≤ 120 | passes on 8 of 8 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 49 | 35 | 48 | 66 | 76 | 47 | 77 | 66 | 82 | 200 of 200 | 0 | ≤ 120 | passes on 8 of 8 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 42 | 38 | 42 | 60 | 60 | 42 | 69 | 57 | 73 | 200 of 200 | 0 | ≤ 120 | passes on 8 of 8 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 87 | 77 | 85 | 132 | 129 | 87 | 113 | 123 | 134 | 200 of 200 | 0 | ≤ 120 | fails: passes on 5 of 8 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 21 | 18 | 22 | 29 | 29 | 21 | 27 | 29 | 33 | 200 of 200 | 0 | ≤ 50 | passes on 8 of 8 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 20 | 16 | 20 | 27 | 27 | 22 | 27 | 26 | 29 | 200 of 200 | 0 | ≤ 50 | passes on 8 of 8 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 28 | 23 | 27 | 36 | 33 | 28 | — | 38 | 41 | 0 of 200 | 5 | ≤ 50 | fails: passes on 7 of 8 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 20 | 17 | 22 | 27 | 28 | 19 | 26 | 26 | 29 | 200 of 200 | 0 | ≤ 50 | passes on 8 of 8 |

### Runs refused

| Runner | Condition | Repeat | Why |
| --- | --- | --- | --- |
| settling/b | 4× · 1 thread · YOLOX-Nano alone · main thread | 3 | kernel 5.14× at 4× |
| settling/b | 4× · 1 thread · YOLOX-Nano alone · main thread | 4 | kernel 5.27× at 4× |
| settling/b | 4× · 1 thread · YOLOX-Nano alone · main thread | 5 | kernel 5.14× at 4× |
| settling/b | 1× · the runtime's count · YOLOX-Nano alone · worker | 5 | kernel 1.28× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · worker | 1 | kernel 1.34× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 1 | kernel 1.36× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · worker | 2 | kernel 1.33× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 2 | kernel 1.35× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · worker | 3 | kernel 1.33× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 3 | kernel 1.35× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | kernel 1.32× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | kernel 1.33× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · worker | 5 | kernel 1.35× at 1× |
| settling/g | 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 5 | kernel 1.35× at 1× |

### Times on runner settling/a, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 793 (987) / 125 (129) | 17 / 24 | 26 / 33 | 43 / 55 | 52–58 | 200 of 200 | 40321 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 780 (792) / 111 (117) | 10 / 17 | 26 / 34 | 36 / 49 | 43–49 | 200 of 200 | 40002 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 803 (810) / 106 (110) | 7.1 / 9.5 | 26 / 29 | 33 / 42 | 38–42 | 200 of 200 | 40094 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 799 (822) / 150 (155) | 17 / 31 | 52 / 63 | 69 / 87 | 86–91 | 200 of 200 | 40075 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 245 (249) / 55 (58) | 3.9 / 6.3 | 12 / 16 | 16 / 21 | 19–21 | 200 of 200 | 170602 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 255 (260) / 58 (67) | 3.9 / 7.0 | 8.1 / 13 | 12 / 20 | 18–20 | 200 of 200 | 170724 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 289 (295) / 72 (92) | 6.2 / 12 | 10 / 18 | 16 / 28 | 22–32 | 200 of 200 | 164784 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 259 (261) / 61 (66) | 3.9 / 7.0 | 8.1 / 13 | 12 / 20 | 17–22 | 200 of 200 | 171076 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 293 (309) / 72 (75) | 6.1 / 12 | 11 / 20 | 17 / 29 | 24–33 | 200 of 200 | 163811 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 898 (917) / 327 (331) | — | — | 255 / 263 | 260–268 | — | 40014 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 294 (295) / 97 (113) | — | — | 61 / 64 | 63–67 | — | 170440 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 301 (311) / 89 (91) | — | — | 37 / 44 | 40–45 | — | 170644 |

### Times on runner settling/b, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 766 (924) / 100 (123) | 13 / 18 | 21 / 25 | 34 / 44 | 38–58 | 200 of 200 | 46601 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 712 (789) / 91 (94) | 7.6 / 11 | 21 / 24 | 28 / 35 | 33–36 | 200 of 200 | 47220 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 712 (732) / 86 (94) | 5.0 / 7.9 | 21 / 30 | 26 / 38 | 30–39 | 200 of 200 | 46870 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 750 (819) / 124 (131) | 13 / 25 | 40 / 49 | 53 / 77 | 65–77 | 200 of 200 | 46491 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 232 (288) / 47 (52) | 3.0 / 5.3 | 9.6 / 14 | 13 / 18 | 16–20 | 200 of 200 | 195537 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 239 (255) / 44 (48) | 3.0 / 6.4 | 6.3 / 11 | 9.4 / 16 | 15–17 | 200 of 200 | 189965 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 252 (264) / 66 (82) | 4.7 / 11 | 8.0 / 14 | 13 / 23 | 19–24 | 200 of 200 | 178163 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 234 (238) / 47 (50) | 3.0 / 5.7 | 6.2 / 11 | 9.3 / 17 | 13–17 | 200 of 200 | 189133 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 253 (268) / 59 (65) | 4.6 / 9.7 | 7.7 / 14 | 12 / 21 | 20–22 | 200 of 200 | 185170 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 832 (859) / 281 (284) | — | — | 214 / 224 | 221–228 | — | 46724 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 271 (275) / 84 (87) | — | — | 52 / 56 | 55–64 | — | 192265 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 282 (284) / 76 (82) | — | — | 29 / 36 | 32–48 | — | 194061 |

### Times on runner settling/c, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 804 (840) / 117 (137) | 16 / 24 | 26 / 34 | 43 / 56 | 54–56 | 200 of 200 | 40049 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 768 (798) / 109 (114) | 10 / 16 | 27 / 34 | 37 / 48 | 43–59 | 200 of 200 | 40251 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 789 (807) / 107 (115) | 6.6 / 9.3 | 26 / 33 | 32 / 42 | 38–42 | 200 of 200 | 40538 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 784 (793) / 150 (156) | 17 / 29 | 52 / 61 | 70 / 85 | 82–89 | 200 of 200 | 40286 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 249 (259) / 53 (55) | 3.9 / 6.3 | 12 / 16 | 16 / 22 | 19–25 | 200 of 200 | 171727 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 254 (258) / 60 (62) | 3.9 / 6.8 | 8.1 / 13 | 12 / 20 | 17–22 | 200 of 200 | 171203 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 296 (304) / 72 (85) | 6.2 / 12 | 10 / 18 | 17 / 27 | 24–30 | 200 of 200 | 162585 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 254 (264) / 60 (63) | 3.9 / 6.9 | 8.0 / 13 | 12 / 22 | 18–22 | 200 of 200 | 171247 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 291 (294) / 75 (82) | 6.2 / 11 | 11 / 17 | 17 / 26 | 23–28 | 200 of 200 | 161652 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 915 (932) / 327 (331) | — | — | 255 / 266 | 260–268 | — | 40663 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 293 (295) / 91 (98) | — | — | 62 / 65 | 63–67 | — | 170816 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 300 (308) / 94 (97) | — | — | 37 / 44 | 40–44 | — | 170411 |

### Times on runner settling/d, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 1116 (1318) / 160 (195) | 22 / 30 | 39 / 47 | 61 / 77 | 69–81 | 200 of 200 | 30032 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 1130 (1139) / 144 (151) | 14 / 20 | 39 / 45 | 53 / 66 | 60–67 | 200 of 200 | 29345 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 1128 (1156) / 144 (157) | 8.9 / 13 | 40 / 45 | 49 / 60 | 54–62 | 200 of 200 | 30192 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 1110 (1140) / 209 (211) | 22 / 40 | 77 / 90 | 99 / 132 | 119–134 | 200 of 200 | 30630 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 361 (374) / 78 (82) | 4.9 / 8.1 | 18 / 21 | 22 / 29 | 26–29 | 200 of 200 | 131937 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 381 (392) / 73 (79) | 4.9 / 8.7 | 11 / 19 | 16 / 27 | 22–28 | 200 of 200 | 124372 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 401 (412) / 92 (98) | 7.4 / 14 | 14 / 27 | 21 / 36 | 33–41 | 200 of 200 | 122207 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 370 (382) / 80 (85) | 4.9 / 9.1 | 11 / 18 | 16 / 27 | 25–27 | 200 of 200 | 129312 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 400 (410) / 107 (108) | 7.3 / 15 | 14 / 24 | 22 / 37 | 31–40 | 200 of 200 | 122582 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 1299 (1317) / 456 (461) | — | — | 373 / 392 | 389–393 | — | 29402 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 418 (441) / 124 (127) | — | — | 85 / 89 | 87–89 | — | 131843 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 442 (452) / 112 (114) | — | — | 48 / 56 | 54–60 | — | 131502 |

### Times on runner settling/e, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 1165 (1199) / 157 (161) | 23 / 35 | 40 / 47 | 63 / 80 | 70–80 | 200 of 200 | 29069 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 1143 (1211) / 149 (184) | 14 / 20 | 40 / 53 | 54 / 76 | 60–78 | 200 of 200 | 29359 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 1152 (1233) / 141 (150) | 9.1 / 13 | 40 / 48 | 49 / 60 | 56–69 | 200 of 200 | 30112 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 1164 (1179) / 206 (212) | 24 / 40 | 77 / 89 | 101 / 129 | 124–130 | 200 of 200 | 28468 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 364 (389) / 80 (85) | 4.9 / 8.5 | 17 / 22 | 22 / 29 | 26–33 | 200 of 200 | 132487 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 376 (378) / 82 (89) | 4.9 / 9.0 | 11 / 18 | 16 / 27 | 25–27 | 200 of 200 | 132336 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 398 (404) / 106 (108) | 7.3 / 13 | 14 / 22 | 22 / 33 | 29–34 | 200 of 200 | 124804 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 376 (384) / 81 (90) | 4.9 / 9.3 | 11 / 18 | 16 / 28 | 25–29 | 200 of 200 | 130452 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 396 (419) / 105 (119) | 7.4 / 15 | 14 / 25 | 22 / 39 | 30–56 | 200 of 200 | 126101 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 1316 (1412) / 474 (486) | — | — | 380 / 400 | 395–402 | — | 29439 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 430 (444) / 122 (131) | — | — | 85 / 89 | 87–89 | — | 131853 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 444 (471) / 110 (118) | — | — | 48 / 57 | 54–57 | — | 132127 |

### Times on runner settling/f, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 784 (969) / 120 (130) | 17 / 26 | 26 / 31 | 42 / 55 | 53–55 | 200 of 200 | 40208 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 783 (797) / 109 (125) | 10 / 16 | 26 / 34 | 36 / 47 | 43–50 | 200 of 200 | 40107 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 788 (868) / 114 (114) | 6.5 / 9.8 | 26 / 33 | 32 / 42 | 38–54 | 200 of 200 | 39890 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 770 (850) / 151 (163) | 16 / 28 | 52 / 61 | 68 / 87 | 83–94 | 200 of 200 | 40141 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 248 (259) / 57 (61) | 3.9 / 6.0 | 12 / 16 | 16 / 21 | 19–21 | 200 of 200 | 170464 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 262 (265) / 61 (68) | 3.9 / 6.9 | 8.1 / 13 | 12 / 22 | 18–23 | 200 of 200 | 171519 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 285 (306) / 77 (80) | 6.1 / 13 | 11 / 20 | 17 / 28 | 22–28 | 200 of 200 | 163114 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 254 (262) / 62 (69) | 3.9 / 6.8 | 8.0 / 13 | 12 / 19 | 16–20 | 200 of 200 | 171127 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 290 (305) / 73 (87) | 6.2 / 12 | 11 / 19 | 17 / 28 | 26–30 | 200 of 200 | 164885 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 899 (936) / 334 (341) | — | — | 254 / 267 | 260–267 | — | 40049 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 289 (296) / 97 (97) | — | — | 61 / 63 | 62–63 | — | 170963 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 297 (303) / 87 (95) | — | — | 36 / 43 | 40–45 | — | 170480 |

### Times on runner settling/g, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 1068 (1211) / 156 (183) | 21 / 31 | 54 / 57 | 74 / 86 | 76–94 | 200 of 200 | 30926 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 1070 (1111) / 147 (154) | 13 / 20 | 54 / 57 | 67 / 77 | 70–82 | 200 of 200 | 30140 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 1062 (1099) / 139 (141) | 8.7 / 12 | 54 / 57 | 62 / 69 | 65–73 | 200 of 200 | 31148 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 1059 (1082) / 204 (220) | 21 / 38 | 67 / 79 | 90 / 113 | 105–118 | 200 of 200 | 31266 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 344 (349) / 75 (78) | 4.8 / 7.4 | 16 / 20 | 21 / 27 | 24–30 | 200 of 200 | 136621 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 363 (368) / 79 (80) | 4.9 / 8.9 | 10 / 18 | 15 / 27 | 25–27 | 200 of 200 | 136556 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 410 (414) / 98 (102) | — / — | — / — | — / — | — | 0 of 200 | 121395 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 348 (362) / 82 (84) | 4.8 / 9.0 | 10 / 17 | 15 / 26 | 22–28 | 200 of 200 | 136634 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 395 (422) / 88 (115) | — / — | — / — | — / — | — | 0 of 200 | 116496 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 1237 (1281) / 424 (439) | — | — | 653 / 693 | 688–696 | — | 31089 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 399 (404) / 126 (129) | — | — | 78 / 82 | 80–86 | — | 136317 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 425 (438) / 112 (120) | — | — | 47 / 56 | 52–58 | — | 136710 |

### Times on runner settling/h, ms

| Condition | Threads set | Load, first frame: median (max) of 5 | Locator p50 / p95 | Crops p50 / p95 | Locator + crops, or YOLOX-Nano, p50 / p95 | Its p95 over the repeats | Frames found | Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 1 | 1150 (1268) / 158 (172) | 22 / 32 | 39 / 45 | 62 / 78 | 70–78 | 200 of 200 | 30522 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 1 | 1139 (1173) / 143 (166) | 14 / 19 | 40 / 47 | 54 / 66 | 61–69 | 200 of 200 | 28502 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 1 | 1121 (1169) / 138 (144) | 8.6 / 12 | 38 / 46 | 47 / 57 | 53–58 | 200 of 200 | 29830 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 1 | 1118 (1163) / 205 (218) | 24 / 35 | 76 / 87 | 100 / 123 | 111–124 | 200 of 200 | 30398 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 1 | 353 (363) / 74 (84) | 4.8 / 7.9 | 17 / 21 | 22 / 29 | 26–29 | 200 of 200 | 132759 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 2 | 374 (382) / 78 (86) | 4.9 / 8.9 | 11 / 17 | 16 / 26 | 21–29 | 200 of 200 | 131524 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 4 | 403 (409) / 101 (118) | 7.4 / 15 | 14 / 27 | 22 / 38 | 32–40 | 200 of 200 | 124854 |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 2 | 372 (381) / 83 (98) | 4.9 / 8.6 | 11 / 17 | 16 / 26 | 23–28 | 200 of 200 | 132903 |
| 1× · 4 threads · locator 416 px · 2 crops · spinning off · worker | 4 | 401 (405) / 100 (106) | 7.4 / 15 | 14 / 24 | 22 / 35 | 30–36 | 200 of 200 | 123907 |
| 4× · 1 thread · YOLOX-Nano alone · main thread | 1 | 1313 (1321) / 462 (481) | — | — | 375 / 391 | 388–394 | — | 30928 |
| 1× · 1 thread · YOLOX-Nano alone · worker | 1 | 420 (434) / 124 (128) | — | — | 86 / 89 | 87–92 | — | 132569 |
| 1× · the runtime's count · YOLOX-Nano alone · worker | 2 | 450 (452) / 114 (119) | — | — | 49 / 65 | 52–67 | — | 132103 |

### Does the throttle reach the code?

| Runner | Main thread's kernel at 1×, median ms | Kernel where the code ran at 4×, slower by | Kernel in the worker at 1×, slower by | Throttle on the worker |
| --- | --- | --- | --- | --- |
| settling/a | 32 | 4.01–4.15 | 0.99–1.11 | refused: Operation is only supported for pages, not workers |
| settling/b | 21 | 3.99–5.27 | 0.98–1.28 | refused: Operation is only supported for pages, not workers |
| settling/c | 32 | 4.00–4.14 | 0.99–1.13 | refused: Operation is only supported for pages, not workers |
| settling/d | 53 | 4.10–4.27 | 0.86–1.00 | refused: Operation is only supported for pages, not workers |
| settling/e | 53 | 3.61–4.25 | 0.85–1.00 | refused: Operation is only supported for pages, not workers |
| settling/f | 32 | 4.02–4.11 | 0.99–1.11 | refused: Operation is only supported for pages, not workers |
| settling/g | 41 | 4.00–4.36 | 0.98–1.36 | refused: Operation is only supported for pages, not workers |
| settling/h | 53 | 4.10–4.60 | 0.85–1.01 | refused: Operation is only supported for pages, not workers |

### The second clock

The driver times each batch of 40 warm frames from Node. Its window also holds the 20 ms check of the clock's step and the fixed kernel, which the page runs after the frames, so both are taken off before the two clocks are compared.

| Runner | Stages summed inside the page over the driver's clock less the clock check and the kernel, every run: lowest–highest | The same with nothing taken off | Clock's smallest step, largest of all runs, ms |
| --- | --- | --- | --- |
| settling/a | 0.988–0.999 | 0.89–0.98 | 0.005 |
| settling/b | 0.986–0.999 | 0.90–0.99 | 0.005 |
| settling/c | 0.987–0.999 | 0.89–0.98 | 0.005 |
| settling/d | 0.992–0.999 | 0.88–0.98 | 0.005 |
| settling/e | 0.992–0.999 | 0.89–0.98 | 0.005 |
| settling/f | 0.985–0.999 | 0.89–0.98 | 0.005 |
| settling/g | 0.988–0.999 | 0.91–0.99 | 0.005 |
| settling/h | 0.992–0.999 | 0.88–0.98 | 0.005 |

### Planted faults

| Runner | Fault | What the measurement shows |
| --- | --- | --- |
| settling/a | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/a | 4x throttle asked, none applied | refused: kernel 1.00× at 4× |
| settling/a | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/a | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/a | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/b | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/b | 4x throttle asked, none applied | refused: kernel 1.03× at 4× |
| settling/b | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/b | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/b | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/c | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/c | 4x throttle asked, none applied | refused: kernel 1.01× at 4× |
| settling/c | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/c | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/c | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/d | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/d | 4x throttle asked, none applied | refused: kernel 1.00× at 4× |
| settling/d | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/d | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/d | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/e | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/e | 4x throttle asked, none applied | refused: kernel 0.99× at 4× |
| settling/e | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/e | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/e | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/f | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/f | 4x throttle asked, none applied | refused: kernel 1.00× at 4× |
| settling/f | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/f | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/f | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/g | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/g | 4x throttle asked, none applied | refused: kernel 0.99× at 4× |
| settling/g | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/g | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/g | a clock coarsened to 1 ms | refused: clock step 1.000 ms |
| settling/h | a stage that sleeps 30 ms | locator p50 rose by 30 ms |
| settling/h | 4x throttle asked, none applied | refused: kernel 1.00× at 4× |
| settling/h | 4 threads asked, page not cross-origin isolated | refused: not cross-origin isolated; 1 thread set of 4 asked |
| settling/h | frames built as in the first measurement, the cloth read from the frame's border | 20 of 40 frames found their parts; the other 20 do not count |
| settling/h | a clock coarsened to 1 ms | refused: clock step 1.000 ms |

### Spinning off, tried once

| Runner | 4 threads, locator + 2 crops p50 / p95 | 4 threads, spinning off, p50 / p95 | Locator p50, spinning on / off |
| --- | --- | --- | --- |
| settling/a | 16 / 28 | 17 / 29 | 6.2 / 6.1 |
| settling/b | 13 / 23 | 12 / 21 | 4.7 / 4.6 |
| settling/c | 17 / 27 | 17 / 26 | 6.2 / 6.2 |
| settling/d | 21 / 36 | 22 / 37 | 7.4 / 7.3 |
| settling/e | 22 / 33 | 22 / 39 | 7.3 / 7.4 |
| settling/f | 17 / 28 | 17 / 28 | 6.1 / 6.2 |
| settling/g | — / — | — / — | — / — |
| settling/h | 22 / 38 | 22 / 35 | 7.4 / 7.4 |

### The bar's conditions on every runner, p95 ms

| Condition | settling/a | settling/b | settling/c | settling/d | settling/e | settling/f | settling/g | settling/h | Slowest over fastest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4× · 1 thread · locator 416 px · 1 crop · main thread | 55 | 44 | 56 | 77 | 80 | 55 | 86 | 78 | 1.93 |
| 4× · 1 thread · locator 320 px · 1 crop · main thread | 49 | 35 | 48 | 66 | 76 | 47 | 77 | 66 | 2.17 |
| 4× · 1 thread · locator 256 px · 1 crop · main thread | 42 | 38 | 42 | 60 | 60 | 42 | 69 | 57 | 1.81 |
| 4× · 1 thread · locator 416 px · 2 crops · main thread | 87 | 77 | 85 | 132 | 129 | 87 | 113 | 123 | 1.71 |
| 1× · 1 thread · locator 416 px · 2 crops · worker | 21 | 18 | 22 | 29 | 29 | 21 | 27 | 29 | 1.61 |
| 1× · 2 threads · locator 416 px · 2 crops · worker | 20 | 16 | 20 | 27 | 27 | 22 | 27 | 26 | 1.66 |
| 1× · 4 threads · locator 416 px · 2 crops · worker | 28 | 23 | 27 | 36 | 33 | 28 | — | 38 | 1.65, over the 7 runners with frames that count |
| 1× · the runtime's count · locator 416 px · 2 crops · worker | 20 | 17 | 22 | 27 | 28 | 19 | 26 | 26 | 1.71 |

### The classical locator against the manifest's boxes: agreement, not accuracy

Bare: the photograph alone, the cloth read from its border. Framed: the photograph set in a 1280 × 720 frame as the timed frames are, the cloth read from the photograph; the width is the frame's.

| Category | Locator width | Picture | Manifest boxes met by a found box (IoU ≥ 0.5) | Found boxes that meet a manifest box | Pictures with every part found |
| --- | --- | --- | --- | --- | --- |
| candle | 416 px | bare | 400 of 400 | 400 of 400 | 100 of 100 |
| candle | 416 px | framed | 400 of 400 | 400 of 400 | 100 of 100 |
| candle | 320 px | bare | 400 of 400 | 400 of 400 | 100 of 100 |
| candle | 320 px | framed | 400 of 400 | 400 of 400 | 100 of 100 |
| candle | 256 px | bare | 400 of 400 | 400 of 400 | 100 of 100 |
| candle | 256 px | framed | 400 of 400 | 400 of 400 | 100 of 100 |
| capsules | 416 px | bare | 1792 of 1855 | 1792 of 1932 | 47 of 100 |
| capsules | 416 px | framed | 1801 of 1855 | 1801 of 1925 | 51 of 100 |
| capsules | 320 px | bare | 1787 of 1855 | 1787 of 1937 | 45 of 100 |
| capsules | 320 px | framed | 1794 of 1855 | 1794 of 1925 | 50 of 100 |
| capsules | 256 px | bare | 1784 of 1855 | 1784 of 1936 | 43 of 100 |
| capsules | 256 px | framed | 1785 of 1855 | 1785 of 1930 | 47 of 100 |
| cashew | 416 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| cashew | 416 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |
| cashew | 320 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| cashew | 320 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |
| cashew | 256 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| cashew | 256 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 416 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 416 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 320 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 320 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 256 px | bare | 100 of 100 | 100 of 100 | 100 of 100 |
| pcb1 | 256 px | framed | 100 of 100 | 100 of 100 | 100 of 100 |

The agreement is the same in every log.
