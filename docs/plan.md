# Kickout Lane: build plan

Status: approved by Kane on 26 December 2026, with these choices: vision, not voice (D1); visitors may use a camera on their own device, and its frames never leave that device (D3); the name Kickout Lane (D2). D4, D5 and D6 in section 8 are still open.

A real-time visual quality-control inspector that runs in the visitor's browser. It finds parts on a moving video, tracks each one from frame to frame, collects evidence over several frames and gives one of three verdicts: PASS, FAIL (with the defect boxed) or HOLD (no verdict, with the reason). It withholds the verdict when the picture is too dark, blurred or moving to judge. Camera frames never leave the device, and there is no server code.

"Kickout Lane" is the name Kane chose (owner decision D2, section 8); the first draft's working name was Reject Chute. Every source is listed in section 11 with the date I read it, all on 2026-12-25. Markers such as [R11] point there.

## Changes since the first draft

1. **D1 re-argued.** Free dialogue models run in the browser (WebLLM [R41]; Chrome's Prompt API on desktop [R43]). Vision now wins only on download size, device reach, sound and bystander consent.
2. **Honest claims.** One fixed sentence labels every synthetic result (section 1). Real-camera claims come only from real clips. Locator recall and ID switches on synthetic data became sanity checks, not CI gates.
3. **Real camera early.** New owner step G0 before entry 8: five phone clips, about ten minutes. Entries 9–22 continue beside it.
4. **Counting and calibration.** The unit is the source image; parts get a bootstrap clustered by image. Calibration uses held-out normal images. A near-duplicate check runs across splits. AUROC is also reported on VisA's official split.
5. **Withholding cannot be gamed.** Always-HOLD baseline, coverage floor per condition, coverage beside every error rate.
6. **Runtime facts corrected** [R40]. The default import loads the 29.5 MB `jsep` WASM, so the plan imports `onnxruntime-web/wasm`. The `webgpu` build is the 28.7 MB `asyncify`; `jspi` carries WebGPU in 17.9 MB, under the 25 MiB limit. S1 proves that throttling reaches the worker.
7. **S1's false exit removed.** MediaPipe cannot run our parts without a trained LiteRT model [R10]. The exit is now "narrow the claim".
8. **CI time.** Stated budget; fixed subset on each pull request; full suite nightly in shards.
9. **Entries split.** Old entry 8 became 10–12 (gate, tracker, evidence). Old entry 9 became 13–15 (verifier fit, export, locator).
10. **Defaults, not questions.** MIT, public from the first commit, the coordinator merges after independent review, `main` requires green CI and `qa-review`. Host, test pack and threshold policy are defaults too.
11. **Smaller fixes.** Thresholds freeze at entry 7; per-category gates became reported intervals; device p95 is counted per run; CSP adds `'wasm-unsafe-eval'`; the VisA pack carries a modification notice; timm weights (Apache-2.0) replace torchvision's; real cashews are firm in the shot list; S2 is called a smoke test.
12. **Name.** The recommendation moved to Kickout Lane: "reject chute" appears in 45 GitHub READMEs about sorting lines (section 8).

## 1. What a visitor can do and see

### The demo in two minutes

| Time | What the visitor sees |
|---|---|
| 0:00 | A recorded line of capsules and candles with boxes, track numbers and verdicts. (Note of 2 January 2027: of candles and cashews, as Kane decided; capsules are for the visitor to choose.) A banner says **Recorded trace**: results computed earlier, not on this device. |
| ~0:10 | The models finish loading. The banner changes to **Replay: running on your device**, with a tier badge such as "WASM · 4 threads · 14 fps". Every box and verdict is now computed in the visitor's browser. |
| 0:20 | The track ledger fills up: ID, frames seen, usable frames, evidence bar, verdict. A cracked capsule turns FAIL with its defect boxed. (Note of 2 January 2027: entry 13 cannot show this. On test no defective capsule gets a verdict at a phone's pace, 7 of 51 are failed at 30 frames a second, and nothing may be claimed of where the defect lies. The first screen shows candles and cashews instead, as Kane decided, and only of a candle may the box say "defect".) |
| 0:40 | The visitor drags **Light** down. Parts show HOLD "Too dark" instead of a guess, and the coverage figure drops in view. **Blur** and **Shake** do the same. (Note of 2 January 2027: severe dim light is held so. On the way there the verdicts get worse first: at 30 frames a second on test 16 of 51 defective candles with a verdict are passed on clean belts, 28 of 48 in mildly and 21 of 24 in moderately dim light, cashews 17 of 41, 24 of 41 and 20 of 22, boards 4 of 18, 17 of 20 and 33 of 33. And of 100 boards 39, 62 and 84 get a verdict, so their coverage rises.) |
| 0:55 | **Drop frames 30 %**: tracks keep their IDs. The latency strip counts dropped frames, which are never queued; per-stage p50/p95 stay inside budget. |
| 1:10 | The sliders return to normal and verdicts resume. The ledger reads "Verdict after 11 usable frames (0.37 s)". |
| 1:25 | **Scorecard**: synthetic results under their label, with coverage and 95 % intervals; real-device table; real-clip smoke test (after entry 25). |
| 1:45 | Optional **Use my camera** (if D3 allows it): a panel explains what happens before the browser asks; the visitor points it at cashews or the printable card. |

The default path needs no camera and no sound, so it works in an open office.

### What proves the skill

- **Real-time state.** Each part's state machine (Seen, Collecting, PASS, FAIL, HOLD, Left) shows in the ledger, and a track survives dropped frames.
- **Latency bottlenecks.** A live per-stage timing strip measured on the visitor's own device, a dropped-frame counter, and the adaptive step-down happening on screen.
- **Graceful fallback.** HOLD with a reason instead of a wrong verdict, and coverage shown beside every error rate so that holding everything cannot look good.

### What is claimed, and when

The sentence a visitor reads above every synthetic result, on the scorecard and in the replay's info panel:

> **"These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera."**

| Stage | Claimed | Not claimed |
|---|---|---|
| Before any real clip (launch can happen here only with D6) | Timings and frame rate measured live on the visitor's device. Behaviour under controlled degradation, under the sentence above. That a defect was pointed at (amendments of 28 and 29 December 2026, section 4): for candles and capsules, that the defective parts were ranked above the good parts of the same photographs, and for all four categories, that the heatmap's peak lay on the defect and its part was failed; since 2 January 2027 both for candles alone ("what test took away", section 4). That this took more than light and colour, only by entry 13's comparison with a pointer that knows nothing else, on the same pictures; closed since 2 January 2027, it may be said of no category. Single-frame scores on VisA still photos, also on the official split, are reported for comparison with papers, beside the background's figure. | Anything about a real camera, real objects or robustness; that an image-level score shows a defect was found; that a gate that is met shows more than light and colour can do |
| After G0 (5 clips) | Nothing public; the clips steer engineering only (entry 8) | Any number from 5 clips |
| After entry 25 (40 clips) | "Smoke test on 40 phone clips filmed by the author: N of M verdicts committed, K wrong", with intervals | Robustness on a production line, certification |

Every page also says: "Trained on four VisA product types whose defects were made by hand [R46]. Not a certified inspection system."

### Voice or vision (owner decision D1)

| | Vision: inspection line (recommended) | Voice: booking agent with an in-browser LLM |
|---|---|---|
| Stack | Classical locator, MobileNetV3 verifier (since entry 13 for capsules alone, and a map of light and colour for the three others), tracker, multi-frame verdict, all on ONNX Runtime Web WASM | Silero VAD, about 2 MB, MIT [R1], via `@ricky0123/vad-web` (ISC) [R7]; Moonshine Tiny ASR, 27.1 M parameters, MIT [R3]; WebLLM 0.2.89, Apache-2.0, "no server support", WebGPU [R41]; browser speech synthesis, 95.66 % support [R26]; optional Smart Turn v3.2, 8 MB, BSD-2 [R8] |
| First download | About 25 MB: ORT WASM 14.8 MB [R20] plus models (section 3) | About 240–735 MB: Moonshine Tiny int8, 7.9 MB encoder plus 20.2 MB decoder [R42]; SmolLM2-360M q4f16, 207 MB, up to Llama-3.2-1B q4f16, 705 MB [R42]; VAD 2 MB |
| Devices that can run it | Any browser with WASM, including phones without WebGPU | The LLM needs WebGPU [R41]: Chrome and Edge 113+ on Windows, macOS and ChromeOS (Linux from 144, Intel Gen12+ only); Chrome Android 121+; Safari 26; Firefox 141+ on Windows and 145+ on Apple-silicon macOS; not Firefox Android [R39]. 376–879 MB of GPU memory [R41]. The Prompt API is desktop Chrome 148+ only, with 22 GB free disk and more than 4 GB VRAM or 16 GB RAM; Android and iOS are not supported [R43]. |
| Sound | None needed | Needed. On mute, the interruption moment (its best feature) is lost. |
| Bystanders | The camera is optional and pointed at objects; frames stay on the device | The microphone hears everyone in the room. Test recordings need every speaker's consent. |
| What it would prove | Back-pressure, frame dropping, tracking, decisions over several frames, verdicts withheld under poor input | End-of-speech detection, barge-in reaction time, half-heard input, time to first token of a small LLM |
| Honest limits | Real-camera claims wait for real clips | Booking-dialogue quality of 360 M–1 B models is unmeasured; word error rate needs consented recordings |

**Recommendation: vision.** It downloads about one-tenth as much, runs on phones without WebGPU, reads with the sound off and records no bystanders.

What would change it:
- Kane values prop-free live interaction above reach, and accepts live voice on WebGPU devices only, with a recorded fallback elsewhere.
- G0 and the GPU slot show the camera path cannot work on a real desk.
- The roles he targets ask for voice agents by name.

## 2. Architecture

```
camera or <video> replay ─▶ main thread: requestVideoFrameCallback ─▶ ImageBitmap (downscaled)
   └─▶ one-slot mailbox (latest frame wins; a replaced frame is counted as dropped)
        └─▶ inference worker: quality gate ─▶ part locator ─▶ tracker ─▶ defect verifier (≤2 crops/frame)
             ─▶ evidence per track (sequential test, distinct views only) ─▶ verdict state machine
        ◀── one result per processed frame (sequence number, boxes, states, stage timings)
   main thread: drops results older than the one on screen; draws on the next animation frame
```

| Choice | Reason | Rejected |
|---|---|---|
| Everything in the browser, static hosting, no server code | Nothing to abuse or pay for; frames stay on the device | A server path: no free GPU host for strangers; Workers AI fully allocated |
| ONNX Runtime Web 1.31.1, MIT [R20], imported as `onnxruntime-web/wasm`. Its bundle loads `ort-wasm-simd-threaded.wasm`, 14,848,852 B [R40]. | Under the 25 MiB static file limit [R29]; runs on every browser with WASM | The default import: it loads `jsep.wasm`, 29,520,971 B, over the limit [R40] |
| Optional WebGPU tier via `onnxruntime-web/jspi`. It registers the WebGPU backend and loads `jspi.wasm`, 17,920,659 B [R40]. JSPI ships in Chrome 137, Firefox 153 and Safari 27 [R39]. | Same-origin, under the limit; tested at S1 and on real devices (entry 24) | `onnxruntime-web/webgpu`, which loads `asyncify.wasm`, 28,747,738 B [R40]. A CDN copy, which would break COEP and `connect-src 'self'`. |
| WASM threads through COOP `same-origin` + COEP `require-corp` [R31], set in `_headers` [R30] | Threads need `crossOriginIsolated`; ORT defaults to min(cores/2, 4) threads [R19]. `credentialless` is missing in Safari [R39]. | GitHub Pages: no header control found (not verified) |
| Inference in a dedicated worker that loads ORT itself | Keeps the UI at camera rate. ORT's proxy worker cannot use WebGPU or run under a strict CSP [R19]. | Main-thread inference |
| `requestVideoFrameCallback`: Chrome 83, Firefox 132, Safari 15.4 [R39] | One callback per real video frame, for camera and replay alike | `requestAnimationFrame` polling |
| Part locator v1: classical. Background model plus contours, for the uniform but textured backgrounds VisA uses (grey cloth, black grain [R47]). | No training, no GPU. G0 tests it on a real desk. | MediaPipe stock detectors: trained on COCO; custom ones need a LiteRT model with metadata [R10] |
| Learned locator (conditional, entry 26): YOLOX-Nano, 0.91 M parameters, Apache-2.0 [R14]; ONNX file 3,659,407 B [R15] | Small enough for WASM | Ultralytics YOLO: AGPL-3.0 extends to weights and project [R17]. RF-DETR Nano: 30.5 M parameters [R13], 194 ms on one native CPU thread on a Pixel 11 Pro XL [R10]. |
| Verifier (since entry 13 this runs for capsules alone; for candles, cashews and boards five numbers of light and colour take the features' place): timm `mobilenetv3_small_100.lamb_in1k` features (model card apache-2.0, trained on imagenet-1k [R49]) plus per-category Gaussian statistics of normal patches (PaDiM-style) | Fitting is statistics, so it runs on a CPU. A heatmap gives the defect box. About 2.5 M parameters for this architecture [R23]. | torchvision weights: "may have their own licenses… your responsibility" [R50]. anomalib: OpenVINO export, ONNX not stated [R16]. |
| Sequential test over calibrated per-frame scores, from usable distinct views only | Withholds when evidence runs out; frames repeating the same view cannot pile up evidence | A fixed-window majority vote |
| Tracker: IoU matching with constant-velocity prediction; coasts 500 ms by the clock (10 frames until entry 11) | Enough for a line or a hand; a few hundred lines, not the few dozen first planned: at 6 frames a second a part has to be found up to its own width away | ByteTrack-class trackers |
| React + Vite, strict TypeScript; `core/` imports no DOM, so Node runs it in CI with onnxruntime-node 1.31.1, MIT [R21] | One pipeline, two runtimes | Transformers.js 4.3.2 [R37]: a layer this needs not |

**Where the state lives.** The worker is the single writer of tracks, evidence, quality history and tier. The main thread holds the latest result and a ring of 300 frame traces for the latency strip. Nothing about the visitor is persisted.

**Back-pressure.** The mailbox holds one frame; a newer frame replaces it, and the replaced frame is counted. The worker never queues. When the rolling p95 is over budget for 30 frames, it steps down in the order that entry 9 set from S1's figures (`docs/scheduler.md`): one crop a frame, the tracks taking turns; then locator input 416 → 320 → 256. The verifier every second frame is left out: after one crop a frame it takes only 2 to 8 ms off the p95, and a line that cannot keep up loses 24 to 29 % of its looks (S1's logs, 200 frames on each of eight throttled runners). It steps up after 5 s under 60 % of budget, and after twice as long each time a step has failed.

**Amendment of 30 December 2026: a result is drawn on its own picture** (entry 9). The first plan let the main thread drop results older than the one on screen and draw on the next animation frame. That is not enough: over the live video, a box is as old as the frame it was made from. At the phone's 220 ms, 72 % of the boxes on capsules cover a neighbour more than their own capsule (clean test sequences, `docs/scheduler.md`). So the picture and its boxes are drawn together, with their age, and after a second without a newer result nothing is shown. When a film ends, the result of its last picture stays, and no other. When a camera is gone, nothing stays, and entry 19 shows the word "the source is gone". A jump inside a film, a film that begins again and a hidden page each start a new run, in which the inspector and the screen know nothing of before; what the line knows of the device, its hangs and its slow frames, it forgets only for a new source. If the lowest step still misses, live mode stops and says why, and replay falls back to the recorded trace.

**Latency budget** (targets; S1 measures a proxy, entry 24 measures real devices)

| Stage | Laptop, WASM, the runtime's threads | Phone-class, WASM 1 thread |
|---|---|---|
| Capture to worker | 3 ms | 6 ms |
| Reading the pixels of the frame, 1280 × 720, for the quality gate | 6 ms | 24 ms |
| Quality gate (light, glare, grain, shake, blur; `docs/quality.md`) | 7 ms | 27 ms |
| Locator | 35 ms | 70 ms |
| Tracker and state machine | 1 ms | 2 ms |
| Verifier (crops of 224 px: ≤2 on a laptop, 1 a frame on a phone) | 25 ms | 50 ms |
| Render | 4 ms | 8 ms |
| **Glass to box, p95** | **≤120 ms** | **≤220 ms** |
| Processed frames per second | ≥15 | ≥8 |

The two rows of the quality gate were 2 and 4 ms in all until entry 10 measured them (agreed by the coordinator on 30 December 2026). They are the worst of eight GitHub runners at the 95th percentile, 200 frames each, measured on the frozen gate on 31 December (eight others the day before, 6 and 27 ms, and 5 and 22): without a throttle in the laptop's column, under S1's 4× throttle in the phone's. That is no phone. The locator's row holds the reading of its own smaller picture. With both rows the stages add up to 81 of 120 ms and 187 of 220 ms, before the wait for the worker, which is up to 33 ms at 30 pictures a second. **The frames a second no longer fit:** the worker's five rows add up to 74 and 173 ms a frame, about 14 and 6 a second, under the 15 and 8 that the last row asks for; with 2 and 4 ms for the gate it was 16 and 8. Entry 17 times the gate again together with the locator, and only that figure may lead to a cut. The tracker with the choice of crops takes up to 0.60 and 1.34 ms of its row's 1 and 2 with 18 parts on the belt (the slowest of eight runners at the 95th percentile, on an even belt and on a shaken one, `docs/tracker.md`), and with 40 parts 1.04 and 3.65. With the state machine of entry 12 behind them the row takes up to 0.47 and 1.27 ms with 18 parts and 0.97 and 3.72 with 40, on eight other runners: the tracker with the choice of crops alone took up to 0.51 and 1.25 there, and 0.94 and 3.59 (`docs/evidence.md`).

What S1 measured on its proxy, headless Chromium on eight GitHub runners with no detector in the loop (`docs/spikes/s1.md`): at 4× on one thread, locator at 416 px plus one crop took 44 to 86 ms p95, and plus two crops 77 to 132 ms, over 120 on three runners; one crop alone took 25 to 57 ms p95, so two crops miss the phone column's 50 ms, and one crop misses it on one runner of eight (56.5 ms p95). The locator's figures leave out reading the cloth. At 1× on the runtime's 2 threads, locator plus two crops took 17 to 28 ms p95. Each figure is a p95 of 200 frames per runner, every one of whose parts the locator found, on four still VisA test-pack photographs set in a 1280 × 720 frame; the runners have 2 cores with 2 threads each, and no device claim follows.

**Decisions over several frames.**
- **Usable frame:** passes the gate, shows the whole part, and the part is at least 64 px wide.
- **Distinct view:** a usable frame adds evidence only if the part stands at least a quarter of its width away from where it was in every counted frame, and if the gate knows whether the picture moved (amendment below). Each frame's log-likelihood ratio is clipped to ±1.5.
- **FAIL:** total ratio ≥ log 19, and the defect box agrees (IoU ≥ 0.3, in part coordinates) on 3 distinct views.
- **PASS:** total ratio ≤ −log 19 with at least 4 distinct views that speak for a good part.
- **HOLD:** the part leaves the view first, or 3 s pass since its first whole frame. The verdict names the main reason: too dark, blurred, moving, too small, partly out of view, or not a known part; since entry 10 also too noisy, too much glare or too compressed (its amendments). Since entry 11 also not enough looks, for a part that went by while the crops went to others (its amendment). Since entry 12 also movement not known, not sure and did not move.
- **Sticky verdicts:** reversing one needs the opposite threshold, and the ledger shows "verdict revised".

**Amendment of 1 January 2027: what is a view, and what a HOLD says** (entry 12; decided by the coordinator, the figures on calibration in [evidence.md](evidence.md)).
- **SSIM is no way to a new view any more.** The rule had a second one, "or its crop differs from every counted crop (SSIM below 0.95)". On calibration's photographs it finds none on clean frames (0 of 2,375 parts) and calls nearly every frame new under mild noise (0.99) and in mildly dim light (1.00). A real camera's noise would do the same. So a part that does not move by a quarter of its width never has a second view and ends as HOLD.
- **A frame of which the gate does not know whether it moved is no view.** No floor of section 4 falls for that alone. It costs most in dim light and with a phone's second crop.
- **Three reasons more for a HOLD:** "movement not known", "not sure" (views enough and no threshold) and "did not move". "Not a known part" has a giver now: the verifier's answer in place of a ratio.
- **The 3 seconds run from the first whole frame,** and for a part that is never whole from the first frame it is seen in. A HOLD that the clock gave can still become a verdict.
- **A part with a verdict asks for no more crops.** Whether it should get those that nobody else wants is entry 16's to decide with the real scorer: they help only where its looks err apart from each other. Until then nothing reaches "revised".
- **log 19 is the threshold of a sum and no error rate.** "19 to 1" holds for looks that err apart from each other. A scorer that is wrong about a part is wrong in each look at it, and then three looks are worth one.
- **Moderate motion misses its floor of 0.50** with this rule on calibration, 0.41 at 30 frames a second. It is told and not mended.

**Second amendment of 1 January 2027: five mends after the reading** (entry 12; decided by the coordinator, each with what had been seen in [evidence.md](evidence.md#the-round-of-mends)).
- **PASS asks for four views that speak for a good part.** Any four would do until now, and three "good" with one "bad" made a PASS.
- **A new view is a quarter of the width away from every view the number has,** and not from the last one alone.
- **"Not a known part" is not for life.** Such a number goes on asking, after everybody else, and no number gets a verdict while as many looks say so as it has views.
- **The reason of a HOLD that the clock gave is asked again** in every frame.
- **A box without an area agrees with none,** and a part under 64 px is never looked at, whoever asks.

**A device that cannot run it.** On load, a probe checks WASM SIMD, threads, JSPI and WebGPU, times 20 frames of a bundled clip and picks a tier: A (WebGPU through `jspi`, if S1 and entry 24 keep it), B (WASM threads, as many as the runtime chooses), C (WASM, 1 thread, 416 px, one crop a frame, 8 fps; S1 measured it on its proxy) or D (too slow). Tier D gets the **Recorded trace**, labelled plainly.

**No code comments.** Entry 1 copies `eslint-rules/no-comments.ts`, `eslint-rules/no-comments.test.ts` and `eslint.no-comments.config.js` from `countersign-desk`, with their tests (present there on 2026-12-25).

## 3. Where it runs and what it costs

**Defaults, taken from Kane's other repositories:** MIT licence and public from the first commit (`countersign-desk` is both, read through the GitHub API). The coordinator merges after an independent review; `main` requires green `lint`, `types`, `test` and `evals`, plus a `qa-review` status. The site goes on Cloudflare static assets on his existing account. A compact VisA test pack is committed with its licence notice.

All of it sits on free tiers: no Workers AI, no paid model, no paid host. Kane's computer is never on the serving path.

| Item | Limit or price | Source |
|---|---|---|
| Static asset requests | Free and unlimited; no storage charge | [R28] |
| Static asset files | 25 MiB each; 20,000 per version on Free | [R29] |
| `_headers` | Up to 100 rules, 2,000 characters a line; not applied to Worker responses | [R30] |
| Compression | On zones, `application/wasm` is compressed by default; `application/octet-stream` (`.onnx`) is not [R52]. Whether this covers Workers static assets is not verified, so budgets use uncompressed sizes. | [R52] |
| GitHub Actions, public repository | Standard runners free [R32]; 4 vCPU, 16 GB RAM [R44]; 6 h per job, 256 jobs per matrix, 20 concurrent jobs on Free [R45] | [R32][R44][R45] |
| GitHub Actions, if it were private | $12/month of compute [R32] on 2 vCPU / 8 GB runners [R44]; about 2,000 minutes by arithmetic at $0.006/min | [R32][R44] |
| VisA archive | 1,929,840,640 B (HEAD request) [R47]; fetched only by the fit job and the nightly job, kept in the 10 GB Actions cache [R32] | [R47] |
| Repository | Block at 100 MiB per file; ideally under 1 GB in total | [R34] |
| First load | ORT WASM 14.8 MB plus 0.4 MB JS [R20]; verifier backbone at most 9.8 MB fp32 [R23], since entry 13 for capsules alone, plus statistics; classical locator about 0 MB. Budget ≤25 MB, about 20 s at 10 Mbit/s (arithmetic). The recorded trace plays meanwhile. | arithmetic |

**CI time budget** (arithmetic, to be measured in entry 7):

| Run | Content | Frames | At 3–15 ms per frame |
|---|---|---|---|
| Each pull request (`evals`, limit 15 min) | Fixed stratified subset: 80 images (10 defective and 10 normal per category) × 8 conditions × conveyor motion × 90 frames | 57,600 | 3–14 min |
| Nightly and before launch | All 400 test images × 25 conditions × 2 motions × 90 frames, in 8 matrix shards | 1.8 M | 1.5–7.5 h in total, so about 11–56 min per shard, under the 6 h job limit [R45] |

**Where free cannot do the job.**
- **Device coverage.** A paid real-device lab (price not checked) would cover many phones. Free covers Kane's laptop and phone plus a labelled headless proxy.
- **Explanations in words.** An LLM that explains each verdict is out of scope.

## 4. Evaluation

**Golden dataset.** VisA: CC BY 4.0, 10,821 images, 100 anomalous per category, image labels and pixel masks [R11]. Images were taken with a 4,000×6,000 sensor; defects were "manually generated"; there are 5–20 images per defect type, and an image may hold several defects [R46]. Entry 2 records the pixel size of the distributed files. Categories: Capsules and Candles, with many parts per image (about 20 capsules or 4 candles in the README figure [R47]), and PCB1 and Cashew, with one part per image. MVTec AD is rejected: CC BY-NC-SA 4.0 [R12].

**Split** (seeded; frozen by a SHA-256 manifest), per category:

| | Fit | Calibration | Test |
|---|---|---|---|
| Normal | the rest (Capsules: 502 of 602 [R11]) | 50 | 50 |
| Anomalous | none | 50 | 50 |

- **Near duplicates.** dHash (Hamming ≤6) and backbone cosine (≥0.97) run across all splits. An independent QA agent reviews the flagged pairs, and duplicates move into one split. The paper does not say whether one physical item was photographed more than once [R46].
- **Comparability.** Single-frame AUROC was also to be reported on the official `split_csv/1cls.csv` [R47]; it is not (amendment of 1 January 2027 below).
- **Licence notice.** The committed test pack carries the creators, a link to the licence and this notice: "resized and cropped by this project". CC BY 4.0 §3(a)(1)(B) requires that you "indicate if You modified the Licensed Material" [R51].
- **Overlay QA.** The QA pass over 100 overlays also checks for brand markings and people. PCB1 carries printed markings in the README figure [R47].

**The unit counted** is the **source image**: one sequence per image per condition. An image is FAIL if any track is FAIL, PASS if every known part is PASS, HOLD otherwise. Images are independent within a condition, so CI thresholds use Wilson intervals over images; comparisons between conditions are paired by image. Part-level results (defective parts are those whose box overlaps the mask) are reported only with a bootstrap clustered by image (2,000 resamples).

**Noise suite.**
- **Motion:** the whole photograph slides across a larger synthetic belt canvas, with seeded speed, small in-plane rotation, scale and short occlusions. No cut-outs, because compositing leaves artefacts.
- **Degradations:** dim light with Poisson-Gaussian noise, motion blur, defocus, sensor noise, JPEG, glare, frame drops and jitter, each mild, moderate or severe and **held for the whole sequence** with temporally correlated variation.
- **Untested by design:** out-of-plane rotation, moving glare, rolling shutter, auto-exposure lag, parallax, real sensor noise, real phone compression.
- Entry 8 may re-set the severity ranges from the G0 clips, before any pipeline result exists.

**Metrics.** Quality gate: HOLD share by condition. Verifier, single frame: AUROC, and recall at 5 % false alarm. Image verdicts: defect recall, false alarm, committed-wrong (wrong among PASS and FAIL), **coverage** (1 − HOLD), time to verdict at p50 and p95. Latency: per-stage p50/p95, glass to box, dropped share. Sanity checks only, never CI gates on synthetic data: locator recall (its ground truth comes from the same background method) and ID switches (the motion is smooth by construction).

**Baselines** (entry 7): always PASS, always FAIL, **always HOLD**, random at the prior, and an oracle-verdict ceiling. Each fixed baseline must fail at least one threshold; always-HOLD fails the coverage floors.

**Thresholds that fail CI.** They are frozen at entry 7, before any feature exists. Coverage is printed beside every error rate on every scorecard row.

| Metric (unit: image) | Threshold | 95 % interval at n = 200 per class |
|---|---|---|
| Defect recall, clean | none: reported, not gated (amendment of 28 December 2026) | at 0.90: 0.851–0.934 |
| False alarm, clean | none: reported, not gated (amendment of 28 December 2026) | at 0.05: 0.027–0.090 |
| Coverage: clean / each mild / each moderate condition | ≥0.90 / ≥0.75 / ≥0.50 | at 0.80: 0.739–0.850; at 0.50 (n = 400): 0.451–0.549 |
| Committed-wrong, each mild or moderate condition | none: reported, not gated (amendment of 28 December 2026) | at 0.03 on 200 committed: 0.014–0.064 |
| Committed share, severe conditions but drops; coverage, severe drops (amendment of 29 December 2026) | ≤0.20; ≥0.50 | at 0.10 (n = 400): about 0.07–0.13 |
| Time to verdict, clean, p50 / p95 | ≤15 / ≤45 frames | deterministic on the virtual clock |
| Verifier AUROC, mean of 4 categories | none: reported, not gated (amendment of 28 December 2026) | per category at 0.90 on 50+50: 0.837–0.963 (Hanley–McNeil) |

The pull-request subset applies the rows that stay gated (coverage, committed share in severe conditions, time to verdict) and the gates entry 7 sets on the same-photograph comparison and the heatmap's peak, on 40 images per class; the scorecard's numbers come from the nightly full run. Intervals were computed for this plan.

**Comparisons.**
- **Multi-frame vs single-frame, and gate on vs off.** Paired on 400 images. A drop in error from 10.5 % to 1.5 % gives 9.0 ± 3.3 points; from 6 % to 2 % gives 4.0 ± 2.7. Both are labelled "under our noise model": frames from one still share content, so real multi-frame gain is shown only on real clips.
- **Device latency.** The unit is a whole run: 5 runs of 60 s per device. Reported as the median of per-run p95 with the range, because frame timings are autocorrelated.
- **Real clips (entry 25).** With one item per clip and 20 normal-light, steady clips: 0 wrong of 20 has an upper bound of 0.161; 1 of 10 spans 0.018–0.404. This is a smoke test, not an estimate.

**Repeated without a microphone, camera or GPU.** Node runs `core/` on a virtual clock, so verdicts are deterministic. Headless Chromium drives the real camera path with `--use-fake-ui-for-media-stream` and `--use-file-for-fake-video-capture` [R36], asserting parity with Node and a same-origin network log. Wall-clock timing in CI is only a regression guard: a run fails at more than twice the committed p95.

**Published:** `evals/results/*.json`, `docs/evals/results.md`, the `/scorecard` page built from the same JSON, and `compare` to diff two results files. Logs live in `docs/qa/` and CI artefacts.

**Amendment of 28 December 2026: what VisA's figures can show.** Approved by the plan's coordinator; Kane is told.
- **Reason.** Entry 2 found that VisA's anomalous photographs were taken in other sessions than its normal ones, so the cloth round the parts and the parts' own colour tell the two labels apart without the defect. Drawing the held-out normal pictures as partners of the anomalous ones, matched on five numbers of the cloth, removes what it matched on, not the sessions: on numbers the draw never saw, a probe still separates the labels of this project's test split at an AUROC of 0.72 to 0.86 per category (50 normal and 50 anomalous pictures each, every picture scored, cashew's part colour on 46 anomalous), where 50 shuffles of the labels reach 0.59 to 0.65 at their 95th percentile. These are VisA's still photographs, as they were taken (`docs/data.md`, "The background"). No draw makes VisA's image-level figures say that a defect was found.
1. **On VisA an image-level figure, AUROC or recall or false alarm, cannot show that a defect was found,** because the photographs of the two labels differ apart from it, whatever pictures are drawn. It is reported for comparison with papers, always beside the background's figure of the second set on the same pictures, and **no gate rests on it.** In the table above, defect recall, false alarm, committed-wrong and the verifier's AUROC are such figures: they are reported, and they no longer fail CI.
2. **What can** (the amendment of 29 December 2026 says how much): for candles and capsules, the good and the defective parts of the same photograph (all 50 candle pictures of calibration and of test hold both; 46 and 49 of 50 capsule pictures, the other five having a defect that touches no part box; VisA's masks leave a second spot out of candle anomalous 048, candle normal 0391 shows a drip, and touching capsules share a box). For all four categories, whether the heatmap's peak lies on the defect, against chance; **chance is the defect's area over the area the heatmap covers, both counted as unions.** Over the picture the median defect covers 0.15 % to 0.20 %, over the part boxes 0.34 % to 0.72 %, 2.2 to 4.9 times as much: a peak that merely lies on the part beats the picture's chance by that factor.
3. **For cashew and PCB1 only the second of these exists.** The scorecard says so and claims no more.
4. **Entry 7 sets the gates on these before any score exists; the old gate of 0.85 is gone, not softened.** Entries 13 and 16 carry the same words at their own place, and what "Verifiable" says of entry 13 changes with them.
- Also: entry 13 turns every PCB1 board one way before the fit; entries 20 and 27 say in one plain sentence that on VisA the background alone tells many defective photographs from good ones, and which figures do not rest on it; the test pack holds whole pictures, so its notice reads "resized by this project".

**Amendment of 29 December 2026: the gates of entry 7.** Decided by the coordinator before any score existed; Kane is told. The numbers stand in `evals/src/harness/thresholds.json`, SHA-256 `08fc2b724274896c8cd533a1d6a4d9bf10d7f05652b126757517df87f4d932a8`. A change of that file is red until an amendment here names its new hash.
- **Severe conditions, one rule for all eight kinds.** Where the frames that arrive no longer show the defect plainly, by the readers of entry 6 (`docs/sequences.md`), a severe kind keeps the ceiling of 0.20 on the committed share. Where they show it as plainly as the clean frames, it gets the floor of a moderate condition, coverage at least 0.50. The defect was plain in 0 of 8 judgements for dim, motion, defocus, glare and shake, 3 of 16 for JPEG, 9 of 16 for noise, and in drops as in the clean frames, 6 of 8. The readers were agents, not people, two a round. Only drops change sides. That kind tests the tracker and the scheduler, not the eye, and the scorecard says so.
  - Reason: as the table stood, a perfect inspector that keeps judging under dropped frames failed, and a silent one passed. The plan has no reason for HOLD that means missing frames, and the demo keeps its tracks with 30 % of them dropped.
- **The defective against the good parts of one photograph** (candles, capsules): in each anomalous picture, the share of pairs in which the defective part scores higher; the mean over pictures; the lower end of its 95 % interval above **0.85**. The floor was set from the readers of light, size and place tried until then, which reached 0.849 on pictures they had not learned from (VisA's still photographs, 44 capsule pictures of test, every one counted).
- **The peak on the defect** (all four categories): the picture's one point lies on a defect of the part that its track fails; the lower end of the 95 % interval above **0.30**. Chance is about 0.02 to 0.12. The floor was set from the pointers tried until then: a point on the brightest or the darkest spot hit up to 0.30 (VisA's still photographs, 50 anomalous pictures a category, every one counted).
- **What a gate that is met shows, and what it does not.** It shows that the defective part was ranked above its neighbours, or that the defect was pointed at and its part failed. It does not show that this took more than light and colour.
  - The review of entry 7 found a stronger pointer. It learned from good parts only what they look like, in lightness and colour on a map of 28 × 28 cells, and points at the cell least like them. On clean moving frames it hit 0.50 of the candle pictures (interval from 0.37), 0.46 of the cashews (from 0.33) and 0.36 of PCB1 (from 0.24), 50 anomalous pictures each with a verdict on every one, and so met the gate for candles and cashews. A light reader of the review reached 0.873 on capsules within the photograph (from 0.814, 44 pictures of test) and did not meet that gate.
  - The floors were not raised, and no other floor, ceiling or count moved with the new hash. That pointer is no cheat: it never saw a defect and does point at one in about half the pictures, which makes it the simplest honest inspector there is. At a floor of 0.55 an inspector would need 35 hits of 50, and the gate would still not say what it took.
  - **Whether an inspector sees more than light and colour rests on a comparison and never on a gate:** its difference to that pointer, paired on the same pictures, from entry 13 on.
  - **Which pointer (decided by the coordinator on 29 December 2026, after the closing review of entry 7).** The description leaves choices open that are worth 9 to 39 hits of 50 on calibration's candles. So entry 13 builds its light pointer on calibration, takes the strongest it finds there, and commits it with its hash before the verifier's first look at test. The recipe of the review's pointer, its counts and the first candidate stand in `docs/evals/harness.md`.
- **How a hand-in is read** stands under the same hash: a defect counts from half in view, a box lies on a part from an agreement of 0.5, a part is whole from 0.9 in view, a box on touching capsules needs a quarter of a single part's area, and a defect's box is grown by 1/56 of a part.
- **A verdict counts** only after three whole views for FAIL and four for PASS, the distinct views of section 2. One given before them is no coverage, and the share of pictures with one must be at most **0.05**, on clean sequences and under severe drops. Coverage alone let an inspector through that filled each dropped frame with the one before it.
- **What stays as it was:** the coverage floors, the time to verdict, and that no gate rests on a figure of the whole picture.
- **The pull request** makes 288 sequences: every anomalous test picture and 40 normal ones clean, and 48 spoiled ones, two for each of the 24 conditions. The nightly run makes all 10,000. `docs/evals/harness.md` says by numbers why, and what a pull request cannot see.

**Amendment of 1 January 2027: what the verifier may say** (entry 13; decided by the coordinator before the first fit; the rule in [verifier.md](verifier.md)).
- **No AUROC on VisA's official split.** That split holds pictures of our test among its own and would need a second fit, and its figure could not show that a defect was found. The AUROC on our own split stays, beside the background's.
- **The word PASS has a bar.** The site says PASS for a category only if at most 0.10 of its defective parts that get a verdict are passed, on calibration's held-out folds, at the worst of the three sums under clean, mild and moderate conditions. Test can take the word away and never give it back. Entry 18 shows Kane what the others are called.

**Amendment of 1 January 2027, 18:08 UTC: where the network runs** (entry 13; decided by the coordinator after calibration had been seen, and before the count that it settles).
- In a category the backbone runs if its number is higher than that of statistics of five numbers of light and colour by more than one standard error of the paired difference, on calibration's held-out folds. The number is the mean of the share of hits and, for candles and capsules, the figure within the photograph, over clean, mild and moderate conditions alike. Otherwise light runs there.
- Both are printed in all four categories, on calibration and on test. No sentence of the site or of a document calls the whole of it a neural network when light runs in part of it.

**Amendment of 1 January 2027, 21:18 UTC: what test can say of entry 13** (decided by the coordinator after calibration had been seen and read, before the freeze; the third change in [verifier.md](verifier.md)).
- **Each gate carries its own claim:** the peak's that the verifier points at the defect, the one within the photograph that it tells the defective part from its neighbours. A gate missed on calibration is missed for good, and test can take a claim away but give none back.
- **More than light and colour.** The sentence that more than light and colour was needed is open only to a category where the network runs. It is decided on test over the three levels, by the 95% interval of the paired difference to light, drawn by photographs (2,000 draws with the seed `kickout-lane-bootstrap-1`, entry 7's `bootstrap`). Two sentences, each with its own figure: "ranks the defective part higher among its neighbours than light does", by the figure within the photograph, and "points at more defects than light does", by the hits. Each may be said if its interval lies above nought. **"Knows more than light and colour" needs both.** The differences on clean belts are printed and decide nothing.
- What runs stays as calibration settled it, whatever test prints.

**Amendment of 2 January 2027, 00:04 UTC: a fault in the counting, and light where it runs** (entry 13; decided by the coordinator after calibration had been seen and read twice, before the freeze; points 8 to 13 of the third change in [verifier.md](verifier.md)).
- **Where light runs,** the same interval by the hits over the three levels decides what is said: below nought "light points at more", across it "no difference was shown", above it "at least as well" goes from the page and the README. What runs stays.
- **The last step counts twice,** by two codes of one author, and prints no figure while they differ.
- **Only code that counts from the stored scores may be mended,** and only where it does not do what the rule says. Somebody who has seen no figure of test says whether it is so, both figures are published, and an amendment names the new hash. A fault before the scores is not mended: the figures go. To read test again is Kane's alone to allow.

**Amendment of 2 January 2027, 02:59 UTC: the verifier is frozen** (entry 13; the rule in [verifier.md](verifier.md), its three changes and this freeze decided by the coordinator). The crop, the statistics, the ratio and its limits, what runs in each category, the machine and the scorer behind it, and all code that reads test and counts it are these 110 files. The reading of test refuses to start while one of them is not as it is named here. After the look entry 13's own files among them stay held, and a test is red when one changes; the core's index, the other entries' files and the locks do not.
- **What test decides** is written in the third change of the rule: each gate its own claim, and one that calibration missed is missed for good (the peak for boards, both for capsules); for capsules by the intervals over the three levels whether the network ranks higher and points at more than light; for candles, cashews and boards by the same interval whether light points at more. What runs stays. No category has the word PASS.
- **Test is looked at once,** by "the one look at test" in `.github/workflows/sequences.yml`. No figure and no score leaves before all scores of all four categories are there. The last step counts twice and prints nothing but names while the two counts differ.
- **If it breaks off,** "Re-run failed jobs" of the same run is used, and a new run only if the cache of a job is gone. The log of looks (`docs/qa/entry-13-look.md`) says which it was.
- **If code has to be changed,** points 12 and 13 of the third change say what may be changed and who decides. An amendment of its own, "the scores of the look are counted again", then names every changed file of the code that counts with its new hash. If the code that reads cannot come to its end, this amendment names its new hash instead, since the commands that read heed no other. What had been seen of test by then is told beside the result. To read test again is Kane's alone to allow.
- **Nothing else moves:** no setting, no statistic, no ratio, no limit, no gate and no bar. Nobody runs test again to see whether it comes out better.
- `.github/workflows/look.yml` `4eb400aa3f7e8ee8e363450ccd78104db38f2013e4b5c07310c479a309fcd044`
- `.python-version` `a05e0074505ce29f25abf3aebe4f7218d28e98411822f199e3272740be4e363c`
- `core/package.json` `cc32f1c8b5d687b8194db4c98ce7b095cbfa1cb5b429103ff997fad4a29e5ac8`
- `core/src/clock.ts` `1efb6937ac259c90ebeba33aac8f9327b4896e7b1d816d5e73a1d1f3fbfdecd0`
- `core/src/crop.ts` `549924c9997a6d9c157d2d1903b459b713323f269bcc9b642b5394fcd84b557c`
- `core/src/crops.ts` `9a05db57318ade3dd00a64f7f437b1c6e1c827c723039c74bae69a84f7702065`
- `core/src/degrade.ts` `2feeb5e3b37977aebb78a8b493eb67aa9bacdc9242cc877bd7f4e8d4f4c763b6`
- `core/src/evidence.ts` `e2ac06a3a0e40d8630e0539ecd8a662c6c52354fdf3b33c623b05620a4e82844`
- `core/src/gate.ts` `faf3b021089c05ac058e4a80f41f64bea0d783439302eab889795c5bad1e8c1d`
- `core/src/image.ts` `772eff3d3f5e96fddce06825ba9a3a636df04827d0ae8f0d62e3176aad24a475`
- `core/src/index.ts` `00f7c162b48c6b396c4d47cbe623f97357054fc4dfe2762b5a4c2b404580b4ce`
- `core/src/jpeg.ts` `c593c7916c9f376a20dd39707d5c02b22aa9453b946ac471a9ae25955ec44379`
- `core/src/limits.ts` `fdc8933216de475c1a51aed229aaec15af5530b3a747a32041f55f8c38a5cc70`
- `core/src/line.ts` `26e82c664f65fb741f25f0d5ca78afe87d059a7688b5e2591915c6bdd4ba296d`
- `core/src/pace.ts` `5926a1bf5e4f01766a936076264c3f762aabba922cb4b938fbc8eddb39d71c9c`
- `core/src/quality.ts` `54accd0a7902253a239c6da330ca3ecaf48f51e80364d0fbcc5e5196cd1b0b70`
- `core/src/random.ts` `8f1b6d849a49b3e847634e58b2e3eeeccffee8bd1a847736a40425c9e9e7c717`
- `core/src/scene.ts` `90518f78acc047353b9033fbc0fed26ab942d86e4fb2c27a54908d272811977a`
- `core/src/schedule.ts` `d733143b5659a19c229a2b396f72b379c14cb9ed9ede90402046116eeba22b28`
- `core/src/sequence.ts` `c663c4bd047fbe10461968af27e97b95a3a27fe239fb7e1400da3c7d9b649844`
- `core/src/track.ts` `95c23a811211368eab923ae9815a5fcd7466333ef0d9081d5013147a6d92b042`
- `core/src/tracking.ts` `8adaa9284df2cd4b7c4fec38af2c7b53e3b987305a0ace9ee04776682379dac0`
- `core/src/turn.ts` `8921a7ca0cfeb7d66d537a0c0e5f47c632a97b33f824f2b663aef499fa8a8408`
- `core/src/verdict.ts` `66994c5c8f3b718e3dbe8594e809f4d6837d219cb548d4a8a7d30ace773b58e8`
- `core/src/virtual.ts` `0a4c711ef96c2e652384341925a0c8045378cee90518755681ac7afac28f0d25`
- `data/background.json` `ea0927511d13bb30603bd686216a26ed9301d13dede55cfb45bf7ecea7ed838e`
- `data/light-pointer.json` `9f3670af7aa9e943d1624ff9ec7711cfff0d94ce569d8f9c115a0ee1ee683ef1`
- `data/manifest.json` `652798f4874de825cd5d075f23c6767dfcf14b7195f865e9b8a1b17e424226bc`
- `data/network-candle.json` `8d34db9cfea2c80d8f2f5d8282a3bc0663924a860917b4f0980e5f6910b779ea`
- `data/network-capsules.json` `4874bf764d45cc7790a0227795878306706518fec3d64657619e9a9ef5c31ab8`
- `data/network-cashew.json` `143c3c99ad28dae49180536d7fa53522b7c35d1e009e6fb37f7ae24849a5ef81`
- `data/network-pcb1.json` `0f75bb2efea5904b78c5d6f9158cf9d0780fb3faccc8217744179bb04e5cd46e`
- `data/pack/pack.json` `087fa0c3f8e9513f62f279a43bf95b9b1cc842b55c7987353841e44f524540b3`
- `data/sequences.json` `c7b750fc5d8b8dc081bc32505f1186514b760af011b9537bea85d171a461a8f0`
- `evals/results/verifier/learned.json` `ba7d36fd2df7ca1ed64d0bf77a5a77c62e65f850d453fe52b8f46a1c3d171320`
- `evals/results/verifier/runs.json` `f1da9b369ec7a93894ee1af8f5f61a99c6b45168b22d34d8cd881f8065c13561`
- `evals/src/evidence/alike.ts` `75978c02fbc0d5687c4cdcd299b6b4d1fb198184ec50b2d889595e2618589791`
- `evals/src/evidence/count.ts` `d81ef315d2dd134d4c60833677c9c0fb61239d1ec5c38b372d06ddf65ddc28f5`
- `evals/src/evidence/judge.ts` `63824898c781a7078a7ed6eff2b8be931aa36cba7d2d57de3651120a364d1481`
- `evals/src/evidence/scorers.ts` `95e7e912b6bc249fbd28782352c4605a18377824e83541f7d7c61e177ddbaffe`
- `evals/src/evidence/seen.ts` `8d59c46f2c1b6d62b23f557c32cf1af7e962badbca7e342e1574bd919a73688a`
- `evals/src/harness/choice.ts` `80c79e90739dc6971c3e26a4a31343be223114c1c880aced8b0e8fe2a5b65167`
- `evals/src/harness/gates.ts` `c8b04dbfb5627285a44faddd13e80162103f538a2def22c3aa6ad1b2d4d0aaa5`
- `evals/src/harness/learn.ts` `de4baf58c546e5d02ede4efcdbb6b511f0bc06610ee8125bab44f148dbae9423`
- `evals/src/harness/light.ts` `28a59e8dcb18a7339a6739394c0459c24f1c3d9b2048bde752b8c4956a102ab0`
- `evals/src/harness/looks.ts` `18e17ef40cd6f81d62f5bfe53f4b6739a90b3e3d05f143f22a965b1470afc135`
- `evals/src/harness/made.ts` `045f75d44ef4cff12efb09a1ba8d698f54b517bf4631d71801947b1c8bb8800b`
- `evals/src/harness/scenes.ts` `4270e51b5e159444055ab9bc4feea3ad548a6627b4303f4ec09137fcbc948592`
- `evals/src/harness/score.ts` `6675859df876b6678caf7d25492c01e6c338c5e74ef820329f37e62e5ea24116`
- `evals/src/harness/sight.ts` `aa97bda58c10e640b00add9858bc41ea1a433412255b50444520417f2542c199`
- `evals/src/harness/statistics.ts` `af3381a93a0c0ce9bea1b0ed3612c5d60a3e92cd7f3ea8883bd8f0efa759c2f9`
- `evals/src/harness/thresholds.json` `08fc2b724274896c8cd533a1d6a4d9bf10d7f05652b126757517df87f4d932a8`
- `evals/src/harness/types.ts` `1c0f953f535ada963f33dfd463ea7b5d99b292c165d8c628c467c43e2e29d140`
- `evals/src/quality/marks.ts` `7a77eddd66989e7085963c7607c81e5aad4999fd908bd53761275224e645a992`
- `evals/src/quality/otherwise.ts` `2e6115ebea96197a02162a4d79e6e9e36044c774dbfb92218ea9b7f8cb19a593`
- `evals/src/quality/readings.ts` `05a8146286d622e5c545b4fb8a1c3e6c010968724cf7beae3bd9fc41dbe71a87`
- `evals/src/quality/report.ts` `ad0592baa623c258ad3ebf1a36d1e469939a691a98c2272fd10ad675101ebcd8`
- `evals/src/quality/rule.ts` `7634c5e5cf8c61330b493b42d95b26ccd9fd320238eabe2bdd12fa3b06be270e`
- `evals/src/sequences/catalogue.ts` `8db72f8d2d1d240af514024e9289ec44893229161dda47afe9776e7f14890dc5`
- `evals/src/sequences/make.ts` `f61c412227499819a62063214f0e864b5d8fc2678993742e3f81b8685fb7bc80`
- `evals/src/sequences/system.ts` `08b5b17e4fba967b883403bd2915893133294dec3752aaf0ed657ed8adc1ab8c`
- `evals/src/tracker/against.ts` `e00d669a10f1e59fe3ba8f012eddce8d559f6a113affbfc159d6fb313e102f3b`
- `evals/src/tracker/boxes.ts` `126a838474a062291742a6cf6db4ba28b85adac1906ae07de471807e75ab6e3d`
- `evals/src/tracker/candidates.ts` `b4dc0e8395bd82a0010c1f47e373b52b12833e08e1a65eb28a9ed2f0774aadbd`
- `evals/src/tracker/count.ts` `5e13ee92de3192f7df4d492fcecec3d8847c3cd2ec58e9ac8addec5f761e0707`
- `evals/src/tracker/figures.ts` `a8dc61a5afabcfa62891afbdb3373710d51c41fa31ca8bfd3bc7348e71666ebd`
- `evals/src/tracker/greatest.ts` `69e25821abb9da393c3cf502f9c0b238ff337ee91ba1a8623e127d5b7e8d6868`
- `evals/src/tracker/looks.ts` `793364ea526427cea3d914677c328dc7745e9f03bc4856930add9a0b5f5b569f`
- `evals/src/tracker/shifts.ts` `ff51b60347f3b60d72718595981f2798712b79ddbc9da7d6b814fa69fda1c18e`
- `evals/src/tracker/worked.ts` `c285e91960386ebfd2e6ad9211e58f8fbc9c932cc9687d2daa837682e2f99824`
- `evals/src/verifier/answered.ts` `15310703bf6ac122ce7f31279dd6500af0037f2ee2fb92708495976e827e2b24`
- `evals/src/verifier/change.ts` `7561abdafa6cc1dc6cb34e1a3b5b7e9e9d974eb23708a06f692c13d574521880`
- `evals/src/verifier/choose.ts` `35143fe4a3953f4481d4bad6f88f7257ca27328d76befc8986260b39742a859c`
- `evals/src/verifier/crops.ts` `7aa861e38bdb11b6515994798c7dcd865b592befb1a619ee823056b92d45c1bd`
- `evals/src/verifier/figures.ts` `d1d24e7d8d67c718e5b4cb501952460f03de09fa9421e748e7aa11b9115fbfda`
- `evals/src/verifier/hits.ts` `d3b8bee754f88b99875d9dc734f02a1c316e5fe45f8d0d67218db4941fb41309`
- `evals/src/verifier/inspect.ts` `96bc4d1b1f76dbb286a443018071d7ab5502a6514643d81ceca9787e85262681`
- `evals/src/verifier/learned.ts` `d9a14601bd91272e772d2653e5805bce9983d0ed7cd3d3588f7b2af909f46dcd`
- `evals/src/verifier/look/frozen.ts` `5b75ff46006b7518e9eb122f68cf10ef949dd51ec06a2e835de8be86583042be`
- `evals/src/verifier/look/main.ts` `ba8acda71a2d52ee75b56e480747709d0e46768991d2ca5f1f07f0902173149f`
- `evals/src/verifier/look/readers.ts` `29f11e8fd031d9a33adf8e1a9492d73e498797d664f8c1cf12dd9ec389ccdaa1`
- `evals/src/verifier/look/report.ts` `507b18c05e12348474222a0e45c3b6d9b97b6255e9e6a2b369c1c11960bf7d9c`
- `evals/src/verifier/pictures.ts` `be9534982c1ed845d9b650cedd19e37418bbbcd1e762813de10eafe3bd88ff2d`
- `evals/src/verifier/questions.ts` `938d12b16f6e1cc547884aab2389303d3cb9a5a06145b3c57aa7f764a3ba019e`
- `evals/src/verifier/ratio.ts` `61da5b7567e90b1f2ae05a5c50bc7b56c7289f93916d939ca3f1b2df7246773a`
- `evals/src/verifier/runs.ts` `ee9a8bb7d341c26e5cb18c3376e16ac9faa13d781fb96fbc50112666150b6a83`
- `evals/src/verifier/sheaf.ts` `bbf136c37619444875107694c30f55421c462852466793800c26deba2700ce03`
- `evals/src/verifier/verdicts.ts` `6317dcce2623021dbcfd511b6d1714471f60580f71c60e2af6e373e2762c0128`
- `jobs/backbone/src/kickout_lane_backbone/__main__.py` `96f7561fcac95c4cab76f1278e78310c2b9bc651902495c89d92811307a5e694`
- `jobs/backbone/src/kickout_lane_backbone/export.py` `734c0b5f2efd1e9bd683a0b0e7a07b91650226367ad452e7b2d4c3e4405e8269`
- `jobs/backbone/src/kickout_lane_backbone/network.py` `25592d8525072c89d6aa29e0399fb3c5772e5d5300594c7c6623ee8db79b0a2d`
- `jobs/backbone/src/kickout_lane_backbone/verifier.py` `67688a5c2fa3ac340063fc3fcd8d90e710fbe00252362a42ea02d611f01a02b1`
- `jobs/backbone/uv.lock` `dabbfc5cea79870505c3afe6af68b253fd9d811507484594b07316c2c2dfee2d`
- `jobs/src/kickout_lane_jobs/__init__.py` `471b913eff49a4e956ece4b01ae07171297541aab7bbacb4e77ba3bb44890971`
- `jobs/src/kickout_lane_jobs/dataset/__init__.py` `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
- `jobs/src/kickout_lane_jobs/dataset/duplicates.py` `c5dd854f6c7fd96d29ccf20f351a053ee2ad05d9b9054bb5fad5f4f3f7841250`
- `jobs/src/kickout_lane_jobs/dataset/images.py` `4aa3abab6b71f4b24913e0eccaabafba2300e8496d52437c29b3e42c65783b0a`
- `jobs/src/kickout_lane_jobs/dataset/inventory.py` `552d7d86dd7eb3b322f9f1c1797920649d1a3c5d8f92ee80a231ae6cb3a6449a`
- `jobs/src/kickout_lane_jobs/verifier/__init__.py` `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
- `jobs/src/kickout_lane_jobs/verifier/crops.py` `857a7c11f7904a3a4b8110f910ae3960baf57e2984c69f5f63df997d12d33afe`
- `jobs/src/kickout_lane_jobs/verifier/frozen.py` `7f8fbf6d28f4d5f544a183fae25576b99162c556a6fbcffdfc00def58a743822`
- `jobs/src/kickout_lane_jobs/verifier/light.py` `d928f9ec5cfd4f6a8840104a1ad17327c7017548600bbf04ae3d3789ccf4e988`
- `jobs/src/kickout_lane_jobs/verifier/network.py` `2f20ded09c5057f587486b05c4d0a2cc54387bf71b351e93e038a39a2e06724d`
- `jobs/src/kickout_lane_jobs/verifier/pointer.py` `f70d3426ec10985f5a73c6c4e33a31cd75b956d49d7fc8d72929792b190b6122`
- `jobs/src/kickout_lane_jobs/verifier/second.py` `9a6b0eb53b2a06c70966de99d2bbb19d5d00de77b1b4aa6b3073d72618758923`
- `jobs/src/kickout_lane_jobs/verifier/settings.py` `1789b964a8006937643535c63bfa1b922ef9848304c4cda8f152cb507a91f62a`
- `jobs/src/kickout_lane_jobs/verifier/statistics.py` `93e01d39e059b0309e2c3ae88023ceaa21d70927ef5a7f41e13c64817bc7abee`
- `jobs/src/kickout_lane_jobs/verifier/sums.py` `175c38aff43a27fb1bb6ce3975089a7e1ca29209c273b8cf46bf7dbfba1ec8d3`
- `package-lock.json` `2c7cc0bbc00d4048899883d91521a3d379ba05cffe1d73017cfa421f192649a4`
- `uv.lock` `a7fcbbd4d1c68bc2ddf094286d46556d16ad2783b5ebb159b2209a6c1a15f2cb`

**Amendment of 2 January 2027, 04:49 UTC: what test took away** (entry 13). Test was read once, by run 53240257768 at `2d95719`, and the rule in [verifier.md](verifier.md), written before, says what follows. Boxes from the truth, clean belts, 30 frames a second, 50 defective pictures a category; the report is `evals/results/verifier/test.json`.
- **Cashews lose the claim that the verifier points at the defect.** The gate is missed with 21 of 50, 0.42 with a low end of 0.29, and it asks for a low end above 0.30.
- **Two claims stand, both for candles.** It points at the defect: 26 of 50, 0.52 with a low end of 0.39. It tells the defective part from its neighbours: 0.92 with a low end of 0.86, above the 0.85 that was asked for, in 50 pictures.
- **Boards and capsules have no claim.** Calibration had settled that, and on test their gates are missed too: the peak's with 11 of 50 boards (0.22, low end 0.13) and 3 of 50 capsules (0.06, low end 0.02), the one within the photograph with 0.72 (low end 0.63) in 44 pictures of capsules.
- **Beside light, over clean, mild and moderate belts together.** Of the capsules' network one sentence may be said, and never without the gates that it misses: it ranks the defective part higher among its neighbours than light does, 0.663 against 0.581, +0.081 [+0.015, +0.148]. That it points at more defects than light, or knows more than light and colour, may be said of no category. For candles, cashews and boards no difference in hits was shown. On clean belts alone one was, for the network on candles: 38 hits of 50 against 31, +0.140 [+0.020, +0.280]. The rule, written before, does not decide by it.
- **So of the claims that the table of section 1 allows before any real clip, those about the defect are left for candles alone, and that more than light and colour was needed for none.** What runs stays, and no category has the word PASS. Nothing is fitted again.

**Decided by the coordinator for entry 16, 2 January 2027, 05:41 UTC:**
- **Entry 16 works and is gated on calibration.** No run of a pull request or of a night scores this verifier on pictures of test. Its first pull request would otherwise read test again.
- **The frozen files have learned from calibration. So what entry 16 gets there is a reference to hold the build to and no measure of quality,** and none of it may stand on the scorecard. Light's good parts of candles, cashews and boards are calibration's own normal pictures, and the setting and the ratio were chosen on its pictures. The figures of calibration in [verifier.md](verifier.md) come from folds, in which each picture is read by what the others gave. They cannot be that reference, for a right build gives others. With true boxes, on clean belts at 30 frames a second:
  - at the gate of the peak the frozen files have 21 of 50 cashews, 0.42 with a low end of 0.29, and miss it; the folds have 22 and meet it;
  - of the good parts with a verdict they fail 21 of 331 candles, 50 of 887 capsules, 2 of 49 cashews and 4 of 25 boards; the folds 27 of 336, 159 of 1,147, 3 of 47 and 7 of 24;
  - at most 328 of 400 pictures are covered, and 162 under moderate motion; by the folds 331 and 207;
  - at 173 ms cashews without their defect stand against normal ones at 0.72 [0.62, 0.82], 48 of each; by the folds at 0.57. That is over the 0.6 of the rule, and here it comes of light having been taught by these normal pictures.

  These figures of the frozen files are those of the trial's report, run 53237584957 at `aa6214e`. The log calls the trial's figures of no worth: that holds for quality, and not for a reference.
- **Entry 7's gates stay as they are,** file and hash. Candles have to meet both of theirs with the locator's boxes, or lose the claim by an amendment. Every other gate that is missed is printed as missed, by name, and that list may only get shorter. **From the start it has, with the frozen files and true boxes on calibration:** the peak's gate for cashews, boards and capsules, the capsules' gate within the photograph, "coverage, clean", "coverage, moderate" under moderate motion, and both gates "time to verdict".
- **What is red in their place.** With true boxes: any count of the whole chain that differs from a reference made once with the frozen files, by category, good and defective parts apart. With the locator's boxes, paired on the same pictures: more than a set number of hits lost, of good parts failed or of defective parts passed. These numbers are written and pushed before the locator is scored. Good parts stand in it because the candles' two gates could stay green on bent boxes while good candles are failed: on test it was 154 of 296 with a verdict.
- **More gates fall than the defect's.** Counted from the rows that the look printed, with true boxes at 30 frames a second. A cashew and a board lie alone in their picture, so a picture without a verdict on its part is not covered. On clean belts 87 of 100 cashews and 39 of 100 boards have one, so at most 326 of 400 pictures are covered [331 on calibration]. That misses "coverage, clean", which asks for 0.90, and both gates "time to verdict", the median's and the 95th percentile's, which ask for 360 pictures with a verdict. Under moderate motion it is at most 161 of 400 [207], and "coverage, moderate" asks for 0.50 there, so test misses that one too. Calibration's figures in brackets are the folds'; what is frozen misses it there as well, with at most 162. What was printed does not say whether the other gates of coverage are met.
- **Entry 12's switch is settled on calibration too:** whether a part with a verdict gets the crops that nobody else wants. More looks do not make the word surer, so no gain from several frames is expected. That is written here before it is measured.

**Decided by Kane, 2 January 2027, what the line shows: candles and cashews on the first screen, capsules for the visitor to choose.** The network then still runs in the browser for capsules, and the page says plainly that it is of no use there yet. At a phone's 173 and 223 ms a frame 1,817 and 1,830 of 1,855 capsules get no verdict on clean belts, and no defective one does. For cashews no claim stands, and the screen says so. Kane still sees the screen before it is merged.

**Boards stand beside the capsules in what a phone does not inspect:** at the same two paces 84 and 88 of 100 get no verdict, and 1 of 52 good ones is passed at each.

**Open, and Kane's:**
- Whether the whole inspector may read test once, end to end, after it is frozen, and whether the nightly run may then repeat it.
- Whether the page may run the verifier on pictures of test at all. They are the only ones in the repository. Which pictures the line plays stays open with it.
- What a category without the word PASS says, and whether that counts as a verdict.

**Open, and the coordinator's, before a clip of entry 25 is filmed:** at which pace the clips are read, what counts as a verdict, and what the clips are to show. Were the clips as easy as test's clean belts, with test's shares of cashews passed and failed wrongly, 10 whole and 10 broken ones would give 4.0, 2.8 and 4.6 wrong verdicts on average at 173 ms, 223 ms and 30 frames a second, and more than the 2 that the bar allows with a chance of 0.80, 0.55 and 0.88. So the bar would say little about a real desk.

**Stays:** cashews are the subject of the five clips of entry 8, and the rule of the five does not change. They teach the locator, the noise and the movement.

> These results come from still photographs that this project sets in motion and degrades on purpose. They show how the inspector behaves under that controlled noise, not how robust it is on a real production line or through a real camera.

**Amendment of 2 January 2027, 10:40 UTC: the core's index has five lines more** (entry 14, agreed with the coordinator). `core/src/index.ts` is one of the 110 files of the freeze further up and is now `1eafbf608b5b8276c1d2ef65e97f8e2922c77ed3f32102c58a43e5171eb43c7c`. It exports `heat.ts`, `lab.ts`, `light.ts`, `shrink.ts` and `verifier.ts`, in which light is read in TypeScript as the frozen Python reads it ([verifier-typescript.md](verifier-typescript.md)). No line that stood there changed, and nothing that was measured goes through the new ones. The freeze says that the index does not stay held after the look.

**Amendment of 31 December 2026: the quality gate is frozen** (entry 10; the words, the second round and the mend decided by the coordinator). The measures, the order of the words, the limits, the list of gates that are not met, and the code that reads test and counts it are these files. A test is red when one of them changes and this amendment does not name its new hash, and the reading of test refuses to start.
- `core/src/quality.ts` `54accd0a7902253a239c6da330ca3ecaf48f51e80364d0fbcc5e5196cd1b0b70`
- `core/src/gate.ts` `faf3b021089c05ac058e4a80f41f64bea0d783439302eab889795c5bad1e8c1d`
- `core/src/limits.ts` `fdc8933216de475c1a51aed229aaec15af5530b3a747a32041f55f8c38a5cc70`
- `core/src/pace.ts` `5926a1bf5e4f01766a936076264c3f762aabba922cb4b938fbc8eddb39d71c9c`
- `evals/src/harness/light.ts` `28a59e8dcb18a7339a6739394c0459c24f1c3d9b2048bde752b8c4956a102ab0`
- `evals/src/quality/marks.ts` `7a77eddd66989e7085963c7607c81e5aad4999fd908bd53761275224e645a992`
- `evals/src/quality/behind.ts` `973b9f75f092ac91895182aac2eb70fe1959f382af124332accf1bc86cf9e9fe`
- `evals/src/quality/rule.ts` `7634c5e5cf8c61330b493b42d95b26ccd9fd320238eabe2bdd12fa3b06be270e`
- `evals/src/quality/report.ts` `ad0592baa623c258ad3ebf1a36d1e469939a691a98c2272fd10ad675101ebcd8`
- `evals/src/quality/fit.ts` `338cd627f3f650ff83ac9c28a7ba51fab7f6f7d6a2d356962dddeb8ebcc19450`
- `evals/src/quality/gates.ts` `988e5de6e2fd33f45c7d827a244b16648d9dae63cc114147ff92553ad38057c4`
- `evals/src/quality/open.ts` `21c250e961f95f7572fc384047351ff372ffb982aa59cc12ddbb5d6ca29b93d0`
- `evals/src/quality/odds.ts` `441a7284e480aac3589c2070e830a4cbcc47d4ec5e5d1c896f2de2b822496f7a`
- `evals/src/quality/frozen.ts` `7eb4362b0445ebd12fc9f8cd58de51b4a07e114c7222369fa7397ec986a53383`
- `evals/src/quality/main.ts` `90b87a96bcd3d8201ea6f1ffa91afe17616ae365ddbd22a24b29cc32275d9ce4`
- `evals/src/quality/not-met.json` `29f1227e77a3dd0f87185debf6d5d5eba0609a81cb65e882acab10e7ebd93ee4`
- **What it holds, on calibration, with an oracle behind it:** at most 0.20 of 400 pictures covered under five severe kinds, over all categories and not in each: dim 0.05, defocus 0.03, noise 0.08, glare 0.10 and motion 0.18; every floor of entry 7 is met, at 30 frames a second. **At a phone's rate one is not:** moderate motion covers 0.31 at 7.5 frames a second and 0.28 at the 6 that section 2 now reckons, where 0.50 is asked; of shake at 6 nobody knows. **Shake is not separated:** the rule falls back on coverage alone, and 0.32 of the pictures under severe shake are covered. **Compression is open for a later entry:** 1.00 covered; neither measure that was tried met the lines at the picture's own size, and neither survived a change of size. The gates of entry 7 do not move.
- **The gates that are not met,** by name, each with the worst value that the list excuses. In the nightly run: "committed, severe: jpeg-severe" (no worst value) and "committed, severe: shake-severe" (at worst 0.3725), which is the upper end of its interval on calibration, drawn by pairs. The nightly run prints its two as not met. In the pull request's run none is excused. **Its pool came off the list on 31 December, after test was read** (decided by the coordinator after the [review of entry 10](https://github.com/KaneNguyen03/kickout-lane/pull/10#pullrequestreview-6574589808), S41): "every severe but drops" had been excused as far as 0.5, but its 14 pictures of test, always the same, meet its ceiling (0.14 covered on test), and the excuse only hid the loss of a measure. The check is stricter for it; no limit, no measure, no gate of entry 7 and no figure moves. A gate that is missed and not on the list is red, and so is one on the list that comes out worse than its worst value. Nobody adds to this list without a line here.
- **The limits were found twice on calibration.** The first rule, pushed before any figure, held three kinds and took white candles for glare. The second, pushed before its fit, is the last. `docs/quality.md` has the figures and `docs/quality-rule.md` the rule.
- **The first freeze was mended before test was read.** At `ace3b09`, on 30 December, the limits were 12.1 (dark), 0.723 (glare), 11.3 (noise), 8.478 (shake) and 0.18932613221300884 (blur), and six kinds were held. Readers who had not seen the design found that the code used shifts it had thrown away as unsure, which the pushed rule forbids; that had held part of the severe shake. The code was mended to its rule and pushed before the same rule ran once more. Only glare (0.721) and shake (10.8) came out otherwise.
- **On test, read once** (run 52928802480 at `b98f82e`, after everything above was written): the same five kinds are held, dim 0.04, defocus 0.04, noise 0.09, glare 0.12 and motion 0.18 of 400 covered, and every floor is met, at 30 frames a second; test was not read at a phone's rate. The two gates of the list are not met there either: severe shake 0.34 (0.278 to 0.403 by pairs, under its worst value) and compression 1.00. No other gate was missed, so the reading changed no frozen file. The next amendment says what "once" means, and what would have happened.

**Amendment of 30 December 2026: when the quality gate misses on test** (entry 10; decided by the coordinator and written before test was read; the odds, the worst values and the half run added on 31 December, also before). If test were just like calibration, at least one gate would be red about one time in three (0.36, drawn by pairs), nearly always for motion: its moderate gate one time in five and its severe one in seven. So this stands here first.
- **"Once" means:** the first complete nightly run at the frozen head is the result. Later runs, every night and with every pull request, repeat it. Another figure from the same frozen files is a fault and is told. That run is complete before entry 10's pull request is opened, for a pull request reads test pictures too.
- **The figure is reported with its interval, drawn by pairs,** in the first answer of `docs/quality.md` and in the amendment above.
- **The gate goes on the list** `evals/src/quality/not-met.json` by its name, with the figure of test beside it in the amendment above and as its worst value, since later runs can only repeat it. The amendment then names the list's new hash. That is the only change to a frozen file that is allowed after the look. (There was one more, on 31 December, and it is no missed gate: the pull request's pool came off this list, because the excuse hid the loss of a measure. It made a check stricter and moved no figure; the amendment above says so.) A gate that is already on the list and comes out worse than its worst value is told in the same way.
- **Nothing else moves:** no limit, no measure and no gate of entry 7. Nobody runs test again to see whether it comes out better.
- **If a run stops half way,** before the figure exists, only GitHub's "Re-run failed jobs" of that same run is allowed, or `judge` over that run's looks at the same head, when they are complete. Nobody opens the letters or counts a part. A new run is started only if no complete set of looks exists. The log of looks (`docs/qa/entry-10-quality.md`) says which it was. If code has to be changed to finish the reading, that is told beside the result.

**Amendment of 1 January 2027: the tracker and the choice of crops are frozen** (entry 11), for the fourth time. Readers found a fault in the tracker that was frozen first, and in the second the cause of its worst figures; each time it was chosen again before any look at test. The fourth freeze has the tracker of the third, byte for byte: the report counts the numbers at the phone's own sums as well, and `evals/src/tracker/figures.ts` and `evals/src/tracker/against.ts` are the only files of this list that changed. The tracker with its numbers, the choice of crops, the boxes and how they are bent, what is counted, the code that chose and what it chose, and what the sequences are made from are these files. A test is red when one of them changes and this amendment does not name its new hash. The reading of test refuses to start then, and also when a frozen file of the quality gate is not its own amendment's.
- `core/src/track.ts` `95c23a811211368eab923ae9815a5fcd7466333ef0d9081d5013147a6d92b042`
- `core/src/tracking.ts` `8adaa9284df2cd4b7c4fec38af2c7b53e3b987305a0ace9ee04776682379dac0`
- `core/src/crops.ts` `9a05db57318ade3dd00a64f7f437b1c6e1c827c723039c74bae69a84f7702065`
- `core/src/scene.ts` `90518f78acc047353b9033fbc0fed26ab942d86e4fb2c27a54908d272811977a`
- `core/src/sequence.ts` `c663c4bd047fbe10461968af27e97b95a3a27fe239fb7e1400da3c7d9b649844`
- `core/src/degrade.ts` `2feeb5e3b37977aebb78a8b493eb67aa9bacdc9242cc877bd7f4e8d4f4c763b6`
- `core/src/random.ts` `8f1b6d849a49b3e847634e58b2e3eeeccffee8bd1a847736a40425c9e9e7c717`
- `core/src/schedule.ts` `d733143b5659a19c229a2b396f72b379c14cb9ed9ede90402046116eeba22b28`
- `core/src/virtual.ts` `0a4c711ef96c2e652384341925a0c8045378cee90518755681ac7afac28f0d25`
- `core/src/clock.ts` `1efb6937ac259c90ebeba33aac8f9327b4896e7b1d816d5e73a1d1f3fbfdecd0`
- `evals/src/harness/choice.ts` `80c79e90739dc6971c3e26a4a31343be223114c1c880aced8b0e8fe2a5b65167`
- `evals/src/harness/looks.ts` `18e17ef40cd6f81d62f5bfe53f4b6739a90b3e3d05f143f22a965b1470afc135`
- `evals/src/harness/scenes.ts` `4270e51b5e159444055ab9bc4feea3ad548a6627b4303f4ec09137fcbc948592`
- `evals/src/harness/sight.ts` `aa97bda58c10e640b00add9858bc41ea1a433412255b50444520417f2542c199`
- `evals/src/harness/score.ts` `6675859df876b6678caf7d25492c01e6c338c5e74ef820329f37e62e5ea24116`
- `evals/src/harness/statistics.ts` `af3381a93a0c0ce9bea1b0ed3612c5d60a3e92cd7f3ea8883bd8f0efa759c2f9`
- `evals/src/sequences/catalogue.ts` `8db72f8d2d1d240af514024e9289ec44893229161dda47afe9776e7f14890dc5`
- `evals/src/sequences/make.ts` `f61c412227499819a62063214f0e864b5d8fc2678993742e3f81b8685fb7bc80`
- `evals/src/tracker/boxes.ts` `126a838474a062291742a6cf6db4ba28b85adac1906ae07de471807e75ab6e3d`
- `evals/src/tracker/worked.ts` `c285e91960386ebfd2e6ad9211e58f8fbc9c932cc9687d2daa837682e2f99824`
- `evals/src/tracker/shifts.ts` `ff51b60347f3b60d72718595981f2798712b79ddbc9da7d6b814fa69fda1c18e`
- `evals/src/tracker/count.ts` `5e13ee92de3192f7df4d492fcecec3d8847c3cd2ec58e9ac8addec5f761e0707`
- `evals/src/tracker/candidates.ts` `b4dc0e8395bd82a0010c1f47e373b52b12833e08e1a65eb28a9ed2f0774aadbd`
- `evals/src/tracker/greatest.ts` `69e25821abb9da393c3cf502f9c0b238ff337ee91ba1a8623e127d5b7e8d6868`
- `evals/src/tracker/choose.ts` `29efe825967c6c000ff76226bf96b6965a0274687e546d0268cb6c3a624394f8`
- `evals/src/tracker/drawn.ts` `5510dcd92b93904cfc14bec4be0b6ed8dbde1769caeda8056fd06c3741c8c9fe`
- `evals/src/tracker/properties.ts` `eed5b11c62ad16ebb15beddcd6abd7712146af043aff2f4643f252e8a7bb2f07`
- `evals/src/tracker/looks.ts` `793364ea526427cea3d914677c328dc7745e9f03bc4856930add9a0b5f5b569f`
- `evals/src/tracker/figures.ts` `a8dc61a5afabcfa62891afbdb3373710d51c41fa31ca8bfd3bc7348e71666ebd`
- `evals/src/tracker/against.ts` `e00d669a10f1e59fe3ba8f012eddce8d559f6a113affbfc159d6fb313e102f3b`
- `evals/src/tracker/frozen.ts` `abf717c099dfafda338a0d7b28f2533237e8ac294296324e06eee9cd3519c045`
- `evals/src/tracker/main.ts` `f2f80815889da65488ff89cfdc806026d2aab1e83e357fc3e16c495f118e6167`
- `evals/results/tracker/choice.json` `12e2862ad99c2ca9bd2cd052bd4ea2cef3f0a3c8901fce9c7e13347ae35b7551`
- `data/manifest.json` `652798f4874de825cd5d075f23c6767dfcf14b7195f865e9b8a1b17e424226bc`
- `data/pack/pack.json` `087fa0c3f8e9513f62f279a43bf95b9b1cc842b55c7987353841e44f524540b3`
- `data/sequences.json` `c7b750fc5d8b8dc081bc32505f1186514b760af011b9537bea85d171a461a8f0`
- **After this freeze the tracker is opened again only for a fault against the rule's own words.** Whatever else is found, by whomever, is a limit on the page. Calibration has been looked at so often by now that its figures are those of a tracker fitted to it.
- **What it does, on calibration's 400 photographs:** on clean belts with right boxes every one of 2,437 parts keeps its number at 30, 7.5 and 6 frames a second; with boxes bent on purpose 0.89 to 0.99 of a category's parts. **Under severe shake,** at 7.5 and 6 frames a second, 0.97 and 0.98 of the capsules keep theirs with right boxes and 0.78 and 0.79 with bent ones; 0.01 and 0.01, and 0.10 and 0.10, share a number with another part. **At a phone's own sums it is less:** at 173 and 223 ms a frame, on clean belts with bent boxes, 0.85 and 0.85 of the capsules and 0.95 and 0.81 of the candles keep theirs, and with the second crop, at 223 ms, 63 of 400 candles share one.
- **Who gets enough looks, clean, with right boxes:** at the phone's sum of section 2, 173 ms a frame and one crop, 0.24 of the capsules, 0.79 of the candles, and every cashew and board; with a second crop at 223 ms 0.36, 1.00, 1.00 and 1.00. So a phone does not inspect capsules, and no choice of crops could give more than 0.25 of them enough, or 0.39 with the second crop.
- **By the rule as it was first pushed no tracker would have been taken.** It dropped whatever keeps fewer parts than a simple tracker, by more than 0.01 and surely so, in any of 96 cells and categories. The one that is taken does so in one, boards under severe shake at 30 frames a second on bent boxes, by 0.08. The rule was changed after its outcome had been seen, and the simple trackers fell for what they break.
- **What had been seen when the rule changed** stands in `docs/tracker.md` with each change. The rule was pushed before there was a tracker. Three counts on calibration ended without a choice, because the rule dropped every candidate, and it was changed after each; the fourth chose, a drawn film then showed a fault, and the choice was made once more. The readers' changes came after calibration had been counted with nearly each of them, and the last step, from when on a track goes by its own speed, after its figures had been seen.
- **One number would be chosen otherwise now.** With the last steps taken, coasting for 750 ms costs 0.007 less than 500 (0.001 to 0.013), and no tie; at the phone's 223 ms it is 0.021 less (0.003 to 0.038). The rule chose the coasting time before those steps and does not ask it again, so 500 stands. Whoever next opens the tracker, with pictures that nobody fitted on, asks it first.
- **No figure of entry 11 has a gate** in `thresholds.json`, so nothing that test shows is called a success or a failure. None of entry 7's files moved but the list of reasons for a HOLD, which knows "not enough looks" now.
- **Test is read once,** after the coordinator's word, by the workflow "the tracker on test" at the frozen head, which reads the picture's shift and reports in the same run. **The first complete run is the result,** and the page names it with its commit. When a run breaks off, only its failed jobs are run again, or the report is made from that run's shifts at the same head. A second run can only repeat the first; if it gave another figure, that would be a fault, and it would be told. No frozen file changes after the look. If one has to change before a run is complete, that is told, with what had been seen by then.
- **On test, read once** (run 53087250167 at `5f94bd3`, after everything else here was written): none of the 23 rows is called different. Of the eight that could not be called so, one has a loss: 2 of 400 candles get too few looks with the second crop. Every one of 2,455 parts keeps its number on clean belts with right boxes; under severe drops up to 6 of 100 boards and 2 of 100 cashews lose theirs with right boxes, where none did on calibration; under severe shake 0.97 and 0.98 of 1,855 capsules do with right boxes and 0.78 and 0.81 with bent ones. Both sets name the capsules alone as what a phone does not inspect. `docs/tracker.md` has what does not hold as it was written for calibration.
- **What stands beside each other was fixed before the look:** 23 rows for the page's answers 1 to 4, calibration and test with both intervals, the difference, the bound and the word (`evals/src/tracker/against.ts`; tried on a false test made from a tenth of calibration). All other tables are published as they come out. A difference is reported, and no cause is named that was not measured.
- **How they are read, written before the look.** A row is called different when test and calibration lie more than three standard errors apart, that is 0.77 times the root of the summed squares of the two printed widths; otherwise the two agree within their spread. A row in which either has no spread is only reported. Two sets that are alike give at least one such row in about 3 of 100 tables. Of the rows that have a spread, one in six lies outside the other set's own interval by chance alone, and that is no sign. **Answers 1 to 4 stay calibration's, and each number in them gets test's figure beside it, whether it holds or not,** also where there is no row among the 23: 30 and 7.5 frames a second, "still" and "centre", the bound, 125 ms, and the largest gap to the bound clean, under drops and on bent boxes (a second table of the same file). That table also has who keeps and who shares a number at the phone's two sums, and the three numbers of answer 4 that rest on bent boxes with the true numbers and without. Two numbers of answer 2 get no figure of test, for it was not read at that rate: the 0.74 and 0.85 of the pictures that the quality gate lets through at 7.5 frames a second. **Eight of the 23 rows can never be called different,** since calibration has no spread there, and every row of "every part keeps its number" is among them; a loss there is told in words, with its count. "Fewer than half get enough, so a phone does not inspect it" is asked of both sets; if they disagree, both are told.
- **A row in which nothing was lost has no spread to draw,** and says so. With 50 pairs of photographs 7 in 100 pairs could hold a loss, and such a row would still come out once in 40 times.

## 5. Safety, abuse and privacy

- **What leaves the device:** no camera frame, ever.
- **Requests the host sees:** loading the site still sends ordinary request data (IP address, user agent) to Cloudflare, as every website does.
- **CSP:** `default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'`. Without `'wasm-unsafe-eval'`, WebAssembly "is blocked from loading and executing" [R53]; it is supported since Chrome 97, Firefox 102 and Safari 16 [R39]. No analytics; fonts and scripts are self-hosted. CI fails on any request to another origin.
- **Stored:** nothing about the visitor. Models sit in the HTTP cache.
- **Before the camera** (only after a click on "Use my camera"; entry 19 finalises the copy):

  > "Your camera video stays on this device: it is analysed in this tab and never uploaded or saved. Loading this page, like any page, sends your IP address and browser type to the host. The camera stops when you press Stop, switch tabs or leave. Point it at cashews or the printed card; anything else shows 'not a known part'."

  (Note of 2 January 2027: the last half sentence cannot stand for every category. On calibration bare belt is called "not a known part" in all 132 tries for cashews and 60 for boards, and in none of 600 for candles and 2,599 for capsules; fingers over the part in 150 of 150, 138 of 150, 595 of 600 and 624 of 2,604. Entry 19 words it anew.)

- **Camera hygiene:** `getUserMedia` (HTTPS, 97.35 % support [R25]) is called only after that click. Tracks stop on Stop, on a hidden tab, and after 2 minutes without a known part.
- **Hostile client:** no server code exists. A visitor can only fetch public static files, and those requests are free [R28]. Nothing one visitor does reaches another.
- **Supply chain:** lockfile, exact versions, and a check that served files match the build manifest.
- **Guardrails on claims:** the quality gate, "not a known part", distinct-view evidence, sticky verdicts with visible revisions, the synthetic label sentence, and VisA attribution on every screen that shows its images.

## 6. Design

**Look.** An inspection station: a graphite frame around a large video stage and tabular monospace numbers. PASS is green with a tick; FAIL is red with a cross and a dashed defect box; HOLD is amber with a pause glyph and a reason chip. Shape and text always carry the state, so colour is never the only signal. WCAG 2.2 AA contrast and a reduced-motion mode. Fonts are self-hosted; entry 3 checks their licences.

| Screen | Real data it shows |
|---|---|
| Landing and replay inspector | VisA capsules and candles on the line; live boxes, IDs, verdicts, tier badge. (Note of 2 January 2027: candles and cashews on the first screen, capsules for the visitor to choose, as Kane decided; amendment "what test took away", section 4) |
| Track ledger (chips under the video on phones) | Frames seen and usable, distinct views, evidence, verdict and reason |
| Latency strip | Per-stage p50/p95 on this device, drops, step-down events |
| "Make it worse" | Light, blur, shake, noise and frame-drop sliders; coverage updates live |
| Scorecard | Synthetic section under the sentence; coverage beside errors; device table; real-clip smoke test |
| How it works | Pipeline diagram with the measured budget |
| Live camera (if D3) | Pre-permission panel, then the inspector; link to the printable card |

Mock-ups (entry 3) use real VisA frames from entry 2. Screenshots at 390 px and 1440 px go to Kane through the coordinator at entries 3, 18 and 22. His feedback goes into entry 22 and blocks nothing.

## 7. Pull-request plan

Each entry is one pull request, reviewed independently, and merged once CI and `qa-review` are green. Logs go to `docs/qa/`; every document goes under `docs/`, indexed in `docs/README.md`.

**Phase A: foundation**

1. **Scaffold and CI.** Vite, React and strict TypeScript; ESLint, Prettier and Vitest; the no-comments rule with its tests from `countersign-desk`; MIT `LICENSE`; `docs/README.md`, `docs/plan.md` and `AGENTS.md`; jobs `lint`, `types`, `test`, `evals`. Verifiable: a pull request shows the four jobs green and the no-comments tests pass. Depends on: none.
2. **Dataset builder.** Download the archive with a pinned SHA-256; four categories; record the pixel size; part and defect boxes; the split with normal calibration held out; near-duplicate grouping; the official split; the test pack with its CC BY notice. Verifiable: `npm run dataset` reproduces the manifest; QA log of 100 overlays, including brands and people. Depends on: 1.
3. **Design brief and mock-ups.** Seven screens with real VisA images; screenshots to Kane. Verifiable: screenshots and a contrast check committed. Depends on: 2. Kane chose direction B, three exits, on 29 December 2026 (`docs/design/brief.md`); direction A stays in `docs/design/` as what was considered.

**Phase B: riskiest unknowns first**

4. **Spike S1: browser speed and payload (proxy gate).** Times a classical-locator prototype, YOLOX-Nano and the timm backbone on `onnxruntime-web/wasm` at 1 and 4 threads, plus `onnxruntime-web/jspi` wherever WebGPU exists, in headless Chromium at 1×, 4× and 6× CPU throttle.
   - **Throttle proof:** a fixed kernel inside the worker must run 3–5× slower at 4×; if not, the proxy runs the same code on the main thread.
   - **Host calibration:** benchmarkIndex. Lighthouse maps 4× from high-end desktop to mid-tier mobile, range 2–10×, on Chrome m86-era data [R48]. 5 repeats, host load logged.
   - **Pass bar:** at 4× with 1 thread, locator plus 2 crops ≤120 ms p95; at 1× with 4 threads ≤50 ms; payload ≤25 MB, every file ≤25 MiB. **Exit on failure:** smaller inputs and verifier cadence, then narrow the claim to "live on laptops, recorded trace elsewhere". Device claims come only from entry 24.
   - Verifiable: `docs/spikes/s1.md` with raw logs. Depends on: 2.
5. **Camera probe kit.** The G0 shot list, an intake script (frame statistics, classical-locator overlays) and the decision rule, all written before any clip exists. Verifiable: the kit runs on a sample video made from VisA stills. Depends on: 4. Reads its limits in `docs/sequences.md`, "What later entries must know".

**Phase C: evals before the features they judge**

6. **Sequence generator and noise suite** (section 4). Verifiable: the same seed gives the same hashes; Laplacian variance falls as blur rises; a degradation persists across its sequence. Depends on: 2.
7. **Eval harness.** Image unit, Wilson and clustered bootstrap, coverage, the five baselines, frozen thresholds, the pull-request subset, nightly shards. Verifiable: every baseline fails as specified; the `evals` job takes ≤15 min. Depends on: 6. Reads its limits in `docs/sequences.md`, "What later entries must know". Built as `docs/evals/harness.md` says.

**═══ G0. Kane, about 10 minutes: five phone clips ═══**

Shot list:
1. Six real cashews, 3 whole and 3 broken or burnt, on a plain desk under normal light, phone held steady.
2. The same in dim light.
3. The same with the phone moving.
4. The printed card, steady.
5. A white sheet of paper filling the picture, empty for 5 s, then a hand laying three cashews on it: one whole, one broken, one burnt.

No faces, audio off. Kane sends the files to the coordinator; they stay out of the repository unless he agrees.

Decided from them, in entry 8: whether the classical locator survives a real desk or the GPU slot (entry 26) moves forward; whether live mode targets cashews or the card; whether the noise ranges match real phone footage.

**Amendment of 29 December 2026: the rule and shot 5** (entry 5, before any clip exists).
- `docs/spikes/g0-rule.md` holds each decision's figures, limits and in-between, and entry 8 may not move a limit after it has seen a clip. "Not shown" is an answer; it changes nothing here.
- Shot 5 was "the desk empty for 5 s, then a hand placing a cashew". It fed no decision that shot 1 does not feed. The list had no shot for the answer between "it works on a desk" and "it needs a learned model", which is that it works on a sheet of paper; that answer costs a line of text instead of the GPU slot. The empty seconds and the hand stay, on the paper.
- **The rule is eight files,** the locator that is judged, the choice of the frames and the reading of a clip among them. Nobody may change one of them after a clip has been seen, entry 15 included. A test is red when one changes and this amendment does not name its new hash:
  - `rule.py` `63f465b0512fbd1ec6c76e2061c6a3ff19d7dea7abb26553e0113288a4bd4da8`
  - `decide.py` `c7e510e523fc03a021788574f293486cfe6fcbcbfe391f1161c864dd000b0452`
  - `places.py` `54fa53c20c786705bfcd719a263ae73c646d30a03fb0445cf08ca6af9320312b`
  - `measures.py` `7e71309f153bc2dff13f7a9b9b5c5671210e57b2f918a29a186fb50089c635f3`
  - `intake.py` `dbc954e6fd34483f9e5be1499bc8f30a1bc6046c0d416d15adc384ced33987a6`
  - `clip.py` `ced0993a3b6b71719e40d6dd9ff960b9a0271e2e6fab114dbd6399153ffe2d2c`
  - `container.py` `46f63d15a8315142005f605ef9682a7ac627deb4d2635c3e5c51d091cde95dab`
  - `boxes.py` `ed3dcfa1faceca94622b6dabb0aecd6310365096a4234f6b6d883f657fff1074`
- **Who may choose what once the clips exist** (decided by the coordinator on 30 December 2026, after the review of entry 5). A shot is filmed again only when the kit refuses it, or for a fault on a short list found on its pictures before any figure is read; one with such a fault must be, or it counts as refused; the last take counts. The first four readers who do not know the rule give the words, and the hash of what they said is posted before the answers are read; the first hash counts.
- Two agents who read the sheet cold reckoned 15 to 20 minutes for the filming with its checks and 30 to 40 for the preparation, not about ten.
- The cashews lie in two rows, whole and spoiled, the hollow side away from the phone as in VisA's pictures, all at the height where the printed card's dark field just fills the picture, about 22 cm. At arm's length a real cashew is about 42 px wide, under the 64 that section 2 asks for.

Entries 9–18 and 20–22 need nothing from these clips and continue beside G0.

8. **Camera probe result.** Runs the kit on the five clips and records the three decisions with their evidence. Verifiable: `docs/spikes/g0.md` with statistics and overlays (shown only if Kane agrees). Depends on: G0, 5. Decides by `docs/spikes/g0-rule.md`. It counts the share of worked frames in which the gate does not know whether the picture moved, at 173 and 223 ms and by clip: such a frame is no view, and on a plain table that can leave a part without any (`docs/evidence.md`, answer 5).

**Phase D: real-time core** (beside G0)

9. **Frame scheduler.** Mailbox, worker protocol, stage clocks, and adapters for camera, `<video>` and the virtual clock. Verifiable: property tests show the queue never exceeds one, every replaced frame is counted and no stale result is drawn. Depends on: 7. Reads its limits in `docs/spikes/s1.md`, "What entries 9, 14, 15, 18 and 21 must know". Reads its limits in `docs/sequences.md`, "What later entries must know". Built as `docs/scheduler.md` says.
10. **Quality gate.** Brightness, Laplacian variance and frame difference, calibrated on the calibration split; HOLD reasons. Verifiable: committed share ≤0.20 on severe conditions with oracle detections. Depends on: 9. **Amendment of 30 December 2026: three more words** (decided by the coordinator). "Too noisy", "too much glare" and "too compressed" join the reasons of section 2, because the plan's three measures do not see these faults and "blurred" would be untrue there. **Built as `docs/quality.md` says; frozen by the amendment in section 4.** "Committed share ≤0.20 on severe conditions" is met for five kinds of seven, on calibration and on test, named there, at 30 frames a second; at a phone's rate moderate motion misses its coverage floor; shake and compression are open for a later entry. Reads its limits in `docs/sequences.md`, "What later entries must know". Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know".
11. **Tracker.** IoU matching, constant velocity, coasting. Verifiable: property tests; ID switches reported as a sanity check. Depends on: 9. **Amendment of 30 December 2026: who gets the crops** (decided by the coordinator after the [review of entry 9](https://github.com/KaneNguyen03/kickout-lane/pull/9#pullrequestreview-6556577366)). The crops go to the part that is nearest to a verdict among those that can still reach one; ties go to the one that leaves first, then by lot, never by the track's number. The others leave as HOLD with a word of their own, "not enough looks", which joins the reasons of section 2 and needs its line in the harness first. The coverage at the phone's cost is printed beside the gates, which are read at no cost. Where fewer than half of a category's parts get enough looks at the phone's tier, the page says in plain words that a phone does not inspect that category; for capsules that is so today. The rule was tried with an eye that is always right on calibration's 100 clean capsule sequences, 1,837 parts, at one crop a frame and 8 frames a second: 35 % of the parts get enough looks, against 0.5 % by fair turns, if "can still reach one" is reckoned rightly (section 2 now reckons about 6 frames a second for a phone and not 8; the share there stands at the end of this entry): enough of the frames that will be **worked** must remain, not of the camera's (that gives 24 %), and a part that nobody has looked at yet needs four, since nobody knows that it is defective (three gives 29 %); with ties by the track's number one third of the belt gets nearly all of them (84, 25 and 3 %). It is reported once on test. **Built as `docs/tracker.md` says; frozen by the amendment in section 4.** At the 173 ms that section 2 reckons for a phone 24 % of the capsules get enough looks. Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know".
12. **Evidence and state machine.** Distinct-view rule, ratio clipping, sticky verdicts. Verifiable: a test for each transition; with oracle scores, clean coverage ≥0.90. Depends on: 10, 11. **Built as `docs/evidence.md` says.** The coverage is met at 30 frames a second with two crops (0.94 of 400 calibration pictures) and not at a phone's two sums (0.61 and 0.58); with such scores it tests the machine and not the evidence. Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know".
13. **Verifier fit.** Pinned Python environment; timm features; per-category statistics; PCB1 boards turned one way before the fit; calibration on the held-out normal and anomalous sets; AUROC on our own split (not on the official one: amendment of 1 January 2027, section 4). On VisA an image-level figure cannot show that a defect was found (amendment of 28 December 2026, section 4): AUROC is reported for comparison with papers, beside the background's figure of the second set on the same pictures, and no gate rests on it. Verifiable: for candles and capsules, the defective parts against the good parts of the same photographs, and for all four, the heatmap's peak on the defect against chance (the defect's area over the area the heatmap covers, both as unions), each meeting the gate entry 7 set; AUROC reported beside the background's figure. **Amendment of 29 December 2026:** a gate that is met does not show that more than light and colour was needed, so this entry brings in, as a baseline, the strongest pointer it can build on calibration that learned only what good parts look like in lightness and colour, committed with its hash before the verifier's first look at test (recipe and first candidate in `docs/evals/harness.md`; [review of entry 7](https://github.com/KaneNguyen03/kickout-lane/pull/6#pullrequestreview-6550120947), S16 and S18). Beside the verifier's hits stand that pointer's on the same pictures and the paired difference with its interval, and beside its figure within the photograph the paired difference with the light reader. Neither difference has a gate. The sentence that more than light and colour was needed is open only to a category where the network runs. It is decided on test over the three levels, by the 95% interval of the paired difference to light, drawn by photographs (2,000 draws with the seed `kickout-lane-bootstrap-1`, entry 7's `bootstrap`). Two sentences, each with its own figure: "ranks the defective part higher among its neighbours than light does", by the figure within the photograph, and "points at more defects than light does", by the hits. Each may be said if its interval lies above nought. **"Knows more than light and colour" needs both.** The differences on clean belts are printed and decide nothing. Depends on: 2, 7. Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know". Reads its limits in `docs/evidence.md`, "What later entries must know". Its rule is `docs/verifier.md`, pushed before the first fit. **Test was read once, on 2 January 2027:** candles meet both gates, cashews, boards and capsules miss theirs (amendment "what test took away", section 4).
14. **Verifier export.** ONNX export, statistics file, size report; the export job runs when its files change and nightly. Verifiable: Node output matches Python within tolerance. Depends on: 13. Reads its limits in `docs/spikes/s1.md`, "What entries 9, 14, 15, 18 and 21 must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/verifier.md`, "What later entries must know": light runs in three categories and needs no ONNX model but its five numbers in the browser's own code; the backbone is exported for capsules, where its gates are missed on calibration and on test and nothing is claimed of it. The export stays, for the capsules that a visitor chooses (Kane, 2 January 2027). Both readings are held by a hash and only in part by tests, so what the browser makes of a crop is held against Python on the same crops, in the cells, the scores, the medians and the turn of a board; `docs/verifier.md` names the faults that this test has to turn red on.
15. **Locator v1.** The classical locator from the S1 prototype. Verifiable: sanity metrics on the synthetic suite; overlays on VisA stills checked by QA. Depends on: 4, 7. Reads its limits in `docs/spikes/s1.md`, "What entries 9, 14, 15, 18 and 21 must know". Reads its limits in `docs/sequences.md`, "What later entries must know". Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/evidence.md`, "What later entries must know". Reads its limits in `docs/verifier.md`, "What later entries must know".
16. **End-to-end evaluation in Node.** Image-level figures with coverage; multi- vs single-frame and gate on vs off, labelled as under our noise model. On VisA an image-level figure, recall or false alarm, cannot show that a defect was found (amendment of 28 December 2026, section 4): it is reported beside the background's figure of the second set on the same pictures, and no gate rests on it; for cashew and PCB1 the scorecard says that only the heatmap's peak looks at the defect, and what it does not show (amendment of 29 December 2026). Verifiable: the thresholds that remain gated and the gates entry 7 set on the same-photograph comparison and the heatmap's peak pass on the pull-request subset and in the nightly run (since 2 January 2027 on calibration, and not by every gate: amendment "what test took away", section 4, says which are missed already and what is red in their place). Depends on: 12, 14, 15. Reads its limits in `docs/sequences.md`, "What later entries must know". Reads its limits in `docs/evals/harness.md`, "What later entries must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know". Entry 12 leaves it one switch: whether a part with a verdict gets the crops that nobody else wants, without which nothing is ever revised (`docs/evidence.md`). Reads its limits in `docs/evidence.md`, "What later entries must know".

**Phase E: the browser product**

17. **Browser runtime.** Worker, `onnxruntime-web/wasm`, the `jspi` tier behind the probe, step-down, `_headers` and CSP. Verifiable: headless parity with Node on three clips; `crossOriginIsolated` true. Depends on: 16. Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know". Reads its limits in `docs/evidence.md`, "What later entries must know".
18. **Replay inspector.** Mode banners, ledger, latency strip, sliders with live coverage, the synthetic sentence; screenshots to Kane. Verifiable: a browser test that the banner names the right mode. Depends on: 3, 17. Reads its limits in `docs/design/README.md`, "What entries 18 to 22 must know". Reads its limits in `docs/spikes/s1.md`, "What entries 9, 14, 15, 18 and 21 must know". Reads its limits in `docs/scheduler.md`, "What later entries must know". Reads its limits in `docs/quality.md`, "What later entries must know". It says on a phone what is not inspected, by category: no capsule and no board. Of 50 good boards at most 35 at 173 ms a frame and 14 at 223 can be passed, for the others have no four views a quarter of their width apart in frames of known movement (`docs/evidence.md`, counted on calibration with a made scorer that is always right). With entry 13's verifier on test 1 of 52 good boards is passed at each of the two paces, and 84 and 88 of 100 boards get no verdict. Beside "movement not known" it says first to hold the phone still: under severe shake that is the word of most parts, and 0.06 and 0.03 of the cashews get a verdict at 173 and 223 ms (`docs/evidence.md`). A category that misses the bar for the word PASS is called something else, and Kane sees what (`docs/verifier.md`). It says which categories a network looks at and which a map of light and colour (`docs/verifier.md`). That the verifier points at the defect, or tells the defective part from its neighbours, it may say of candles alone, and of the whole inspector only if the candles' gates hold with the locator's boxes, since these claims rest on true ones (amendment "what test took away", section 4). **The first screen shows candles and cashews, and capsules are for the visitor to choose** (Kane, 2 January 2027): of cashews it says that no claim stands, and of capsules that the network is of no use there yet. A cashew lies alone in its picture, so less of the tracking is seen at once. Kane sees the screen before it is merged.
19. **Live camera mode** (dropped if D3 says no). Pre-permission panel, stop rules, live subject from entry 8, "not a known part". Verifiable: CI drives it with a file as the camera; tracks stop on a hidden tab. Depends on: 8, 18. Reads its limits in `docs/design/README.md`, "What entries 18 to 22 must know". Reads its limits in `docs/quality.md`, "What later entries must know". A visitor who holds a part still is told to move it: without a quarter of its width between two looks it never gets a verdict. Or they move the phone over it. On a plain ground with one part the gate may not know the movement, and then there is no verdict either; between two parts on one place a second passes, or a new run begins (`docs/evidence.md`, "What later entries must know"). It says that a cashew has to lie as VisA's photographs show it; for a candle it may be the side of the light that counts (`docs/verifier.md`, "What later entries must know").
20. **Scorecard and How it works.** Generated from JSON; the synthetic sentence; coverage beside errors; the hand-made-defects note. Verifiable: page values equal the JSON. Depends on: 16, 18. Reads its limits in `docs/design/README.md`, "What entries 18 to 22 must know".
21. **Privacy and safety hardening.** Network test, privacy page, `docs/safety.md`. Verifiable: zero requests to other origins in CI. Depends on: 18 (and 19 when it exists). Reads its limits in `docs/design/README.md`, "What entries 18 to 22 must know". Reads its limits in `docs/spikes/s1.md`, "What entries 9, 14, 15, 18 and 21 must know".
22. **Design QA and accessibility.** Phone widths, keyboard use, contrast, reduced motion; Kane's feedback. Verifiable: audit log and final screenshots. Depends on: 20, 21. Reads its limits in `docs/design/README.md`, "What entries 18 to 22 must know".

**═══ Gate A. Kane, about 20 minutes: deploy credential and benchmark ═══**

23. **Owner. Preview deploy.** Kane adds a Cloudflare deploy token as a repository secret, or approves reuse of an existing one. The preview is not announced. Verifiable: COOP, COEP and CSP headers present; `crossOriginIsolated` true; compression of `.wasm` and `.onnx` recorded. Depends on: 22.
24. **Owner. Real-device rows.** Kane opens `/bench` on his laptop and phone (5 runs each, about 10 minutes in all, including the `jspi` tier where present) and pastes the JSON. Verifiable: device table beside the S1 proxy. Depends on: 23. Reads its limits in `docs/quality.md`, "What later entries must know".

**═══ Gate B. Kane, about 60 minutes: 40 clips; GPU slot only if needed ═══**

25. **Owner. Real clips and the S2 smoke test.** 40 clips with one item per clip: 20 cashews in normal light, **the phone steady and the cashew drawn across the picture by two of its widths, about five centimetres, in one to four seconds, with a second of rest before and after, at the sheet's height of about 22 cm, on a ground that serves both the gate and the locator** (10 whole, 10 broken); 10 dim; 10 shaky; card shots inside these. No faces, no audio. Labels come by construction, since Kane pre-sorts the items; a QA agent relabels blind from the frames, and disagreements go to Kane. **Bar:** on the 20 normal-light, steady clips, committed-wrong ≤2 and coverage ≥0.5. **Exit:** entry 26, then live mode is labelled "experimental". May start any time after entry 16. Verifiable: `docs/spikes/s2.md` with intervals. Depends on: 16. Reads its limits in `docs/quality.md`, "What later entries must know". **Amendment of 1 January 2027:** "steady" means the phone and not the cashew. A part that lies still has one view for all its frames and ends as HOLD, and the twenty clips would miss the bar of 0.5 for no fault of the verifier. A FAIL takes three views and a PASS four, each a quarter of the width from every other; by one width, or faster than that, many or most of the whole cashews would not pass at a phone's two sums while the broken ones still fail, and the clips would show a fault that the verifier does not have: at five widths a second, about 12 cm, 0.90 and 0.28 of the whole ones pass at 173 and 223 ms, and at six 0.44 and 0.09. Of the ten shaky clips expect "movement not known" and hardly a verdict: under our severe shake 0.06 and 0.03 of the cashews get one. **The ground:** nothing in it is as light or as coloured as the cashew, or the locator does not find it; dark specks on a plain darker ground, or a plain darker ground with a patterned strip at the edge of the picture, gave the gate its movement and the locator its cashew. That was tried on drawn pictures only; on pictures of real tables entry 5 found pasted cashews on a tablecloth and on brown wood. **The height** is that of `docs/spikes/g0-rule.md` ("Entry 25, the forty clips"): at 40 cm a cashew is 63 px, under the 64 that a look needs, and every clip would be "too small". **The hand** is not in the crop while the cashew moves, for those are the looks that count. **One clip is filmed first,** and before the others are filmed it has to show two things: the frames of known movement, and the cashew found (`docs/evidence.md`, "What later entries must know"). The cashews lie the way VisA's do, and nothing is known of the verifier on another ground than VisA's cloth (`docs/verifier.md`, "What later entries must know"). **Before a clip is filmed** the coordinator settles at which pace the clips are read, what counts as a verdict and what they are to show (amendment "what test took away", section 4).
26. **Owner, conditional. Learned locator and verifier** in one GPU slot of up to 3 h (D5), if entry 8 or 25 calls for it. Verifiable: paired comparison on the real clips; thresholds still pass. (Note of 2 January 2027: "still pass" cannot come true, since three categories miss their gates at the defect, and a new verifier would need a new reading of test, which is Kane's alone to allow. What this entry is held to is settled before it begins.) Depends on: 8 or 25.
27. **Final scorecard and launch.** Real-clip smoke test, a README for recruiters, launch checklist; **Owner** approves the launch (D6). Verifiable: signed checklist in `docs/qa/`. Depends on: 24, 25.

**Counts.** G0: 7 entries before it and 20 after; only entry 8 waits for the clips, and entry 19 needs entry 8. Gate A: 22 before and 5 after. Gate B: entries 25–26; entry 25 can run beside 17–24.

## 8. Owner decisions

| # | Decision | Options | Recommendation and reason |
|---|---|---|---|
| D1 | Domain | Vision inspection line / voice booking agent | **Decided on 26 December 2026: vision, not voice.** **Vision:** about 25 MB against 240–735 MB, runs without WebGPU, reads on mute, records no bystanders (section 1). |
| D2 | Name | Kickout Lane / Reject Chute / Quarantine Tray | **Decided on 26 December 2026: Kickout Lane.** **Kickout Lane:** no GitHub repository or README uses the phrase; the npm name `kickout` belongs to an unrelated git release tool. It may read as sport. |
| D3 | May visitors use a camera on his site? | Yes, on-device, behind a click and the panel / replay only | **Decided on 26 December 2026: yes, on the visitor's own device; frames never leave it.** **Yes.** It is the only live proof, and frames stay on the device. Without it, entry 19 is dropped. |
| D4 | His filming and benchmark time | G0 (10 min), Gate A (20 min), Gate B (60 min) / skip Gate B | **All three.** Without Gate B, no real-camera claim is possible. |
| D5 | GPU slot on Kane's computer | One slot of up to 3 h, only if entry 8 or 25 calls for it / none | **Conditional.** Only real clips can show a learned model is needed. |
| D6 | Launch: announce and link from his portfolio | After entry 27 / after entry 22 with no real-clip claims | **After 27.** The page then carries a real-camera smoke test, not only synthetic results. |

**Kane's total time:** about 2.5 hours over the build: answering D1–D6 15 min, G0 10 min, three screenshot glances 15 min, Gate A 20 min, Gate B 60 min (including sorting cashews and printing the card), launch review 20 min. The GPU slot, if needed, is 3 hours of machine time and about 10 minutes of his attention.

**Name search** (2026-12-25; GitHub repository search [R38], `in:readme` added on recheck; npm registry [R54]):

| Name | Repository names | READMEs | npm | Finding |
|---|---|---|---|---|
| Kickout Lane | "kickout lane" 0; "kickout defect" 0; "kickout inspection" 0; "kickout vision" 1 (Gaelic football) | 0 | `kickout` is a git release tool; `kickout-lane` free | Clearest |
| Reject Chute | "reject chute" 0; "chute defect" 0; "chute inspection" 0 | 45, mostly sorting lines: the same domain, as a component name | `reject-chute` free | Accurate jargon; collides in the domain's READMEs |
| Quarantine Tray | "quarantine tray" 0; "quarantine inspection" 4, none visual | 20 (antivirus) | `quarantine-tray` free | Matches HOLD; reads first as disease |

Dropped: Hold Point (38 repositories), Second Look (100+), Witness Mark (6), Reject Bin (9, including an industrial reject-bin project).

Not searched: GitHub code search, GitLab, Codeberg, PyPI, domains, trademarks, app stores. The independent review also found no Hugging Face repository using the three phrases (not rechecked by me).

## 9. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| The classical locator fails on a real desk | Live mode unusable | G0 before entry 8; GPU slot pulled forward |
| The synthetic suite grades its own design | Over-claimed robustness | The fixed sentence; locator and tracker metrics as sanity checks only; real claims from real clips |
| A printed card is a photo of a photo | Live mode misleads | Real cashews as the firm live subject; the card is secondary |
| CPU throttling misses the worker, or misjudges phones | Wrong speed claims | Worker kernel proof; benchmarkIndex; device rows only from entry 24 |
| JSPI with WebGPU fails in some browsers | No GPU tier | WASM baseline is complete without it |
| ImageNet origin of the timm weights | Licence question | Card states apache-2.0 [R49]; the ImageNet terms were not read; noted in the model card |
| Brands or people in VisA images | Rights question | QA check in entry 2; affected images dropped |
| CI time grows | Slow pull requests | 15-min subset; sharded nightly job; budget logged in entry 7 |
| Kane's time | Launch waits | 20 entries continue beside G0; every gate step is short and listed |

## 10. Not verified

- Whether Chrome's CPU throttling reaches dedicated workers and ORT's thread workers (S1 tests it).
- The pixel size of the VisA files, and whether one physical item appears in several images [R46].
- The ImageNet terms behind the timm weights.
- How Workers static assets compress `.wasm` and `.onnx`; how long Cloudflare keeps request logs.
- Whether ORT's `jspi` WebGPU path runs in Firefox and Safari. Only the bundle code [R40] and compatibility data [R39] were read.
- Any measured browser speed of these models on a laptop or phone (S1 and entry 24).
- Booking-dialogue quality of 360 M–1 B browser LLMs. Whether WebLLM's shards fit 25 MiB: the largest SmolLM2 file is 33,459,840 B [R42], so as-is they do not.
- GitHub Pages COOP/COEP headers; the file formats `--use-file-for-fake-video-capture` accepts [R36].
- CI run time (the figures in section 3 are arithmetic).
- The price of a real-device testing service.

## 11. Sources (all read 2026-12-25)

- R1 Silero VAD: https://github.com/snakers4/silero-vad
- R3 Moonshine Tiny card: https://huggingface.co/UsefulSensors/moonshine-tiny
- R7 vad-web: https://github.com/ricky0123/vad ; https://registry.npmjs.org/@ricky0123/vad-web/latest
- R8 Smart Turn v3.2: https://github.com/pipecat-ai/smart-turn
- R10 MediaPipe Object Detector: https://developers.google.com/edge/mediapipe/solutions/vision/object_detector
- R11 VisA README: https://github.com/amazon-science/spot-diff
- R12 MVTec AD: https://www.mvtec.com/company/research/datasets/mvtec-ad
- R13 RF-DETR: https://github.com/roboflow/rf-detr
- R14 YOLOX: https://github.com/Megvii-BaseDetection/YOLOX
- R15 YOLOX release assets (GitHub API): https://github.com/Megvii-BaseDetection/YOLOX/releases
- R16 anomalib: https://github.com/open-edge-platform/anomalib
- R17 Ultralytics licence: https://www.ultralytics.com/license
- R19 ORT Web env flags: https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html
- R20 onnxruntime-web 1.31.1 files: https://data.jsdelivr.com/v1/packages/npm/onnxruntime-web@1.31.1 ; https://registry.npmjs.org/onnxruntime-web/latest
- R21 onnxruntime-node 1.31.1: https://registry.npmjs.org/onnxruntime-node/latest
- R23 torchvision MobileNetV3-Small: https://docs.pytorch.org/vision/stable/models/generated/torchvision.models.mobilenet_v3_small.html
- R25 Can I use, getUserMedia: https://caniuse.com/stream
- R26 Can I use, Speech Synthesis: https://caniuse.com/speech-synthesis
- R28 Cloudflare static assets billing: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- R29 Cloudflare Workers limits (modified 2026-12-22): https://developers.cloudflare.com/workers/platform/limits/
- R30 Cloudflare `_headers`: https://developers.cloudflare.com/workers/static-assets/headers/
- R31 MDN crossOriginIsolated: https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated
- R32 GitHub Actions billing: https://docs.github.com/en/billing/concepts/product-billing/github-actions
- R34 GitHub large files: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- R36 WebRTC testing flags: https://webrtc.org/getting-started/testing
- R37 @huggingface/transformers 4.3.2: https://registry.npmjs.org/@huggingface/transformers/latest
- R38 GitHub repository search (via `gh`): https://github.com/search?type=repositories
- R39 MDN browser-compat-data 8.1.14 (WebGPU, JSPI, COEP credentialless, CSP wasm-unsafe-eval, requestVideoFrameCallback): https://cdn.jsdelivr.net/npm/@mdn/browser-compat-data@8.1.14/data.json
- R40 onnxruntime-web 1.31.1 export map and bundles: https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/package.json ; https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/
- R41 WebLLM README and 0.2.89 model list: https://github.com/mlc-ai/web-llm ; https://registry.npmjs.org/@mlc-ai/web-llm/latest ; https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js
- R42 Hugging Face file sizes: https://huggingface.co/api/models/mlc-ai/SmolLM2-360M-Instruct-q4f16_1-MLC/tree/main ; https://huggingface.co/api/models/mlc-ai/Llama-3.2-1B-Instruct-q4f16_1-MLC/tree/main ; https://huggingface.co/api/models/onnx-community/moonshine-tiny-ONNX/tree/main/onnx
- R43 Chrome Prompt API (updated 2026-10-21): https://developer.chrome.com/docs/ai/prompt-api
- R44 GitHub-hosted runners: https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- R45 GitHub Actions limits: https://docs.github.com/en/actions/reference/limits
- R46 VisA paper §4.1: https://arxiv.org/html/2207.14315v1
- R47 VisA archive (HEAD), split files and sample figure: https://amazon-visual-anomaly.s3.us-west-2.amazonaws.com/VisA_20220922.tar ; https://github.com/amazon-science/spot-diff/tree/main/split_csv ; https://github.com/amazon-science/spot-diff/blob/main/figures/VisA_samples.png
- R48 Lighthouse throttling: https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md
- R49 timm mobilenetv3_small_100.lamb_in1k: https://huggingface.co/timm/mobilenetv3_small_100.lamb_in1k
- R50 torchvision models, weight licences: https://docs.pytorch.org/vision/stable/models.html
- R51 CC BY 4.0 legal code: https://creativecommons.org/licenses/by/4.0/legalcode.en
- R52 Cloudflare compression: https://developers.cloudflare.com/speed/optimization/content/compression/
- R53 MDN CSP script-src: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src
- R54 npm registry: https://registry.npmjs.org/kickout ; https://registry.npmjs.org/kickout-lane ; https://registry.npmjs.org/reject-chute ; https://registry.npmjs.org/quarantine-tray
