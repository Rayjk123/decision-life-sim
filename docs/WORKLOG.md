---
title: Work log
nav_order: 4
---

# Work log

Newest session first. Each entry: what was done, the current state, and the next steps, so work can resume after a break or a context reset.

## Maple Hollow · illustrated errand interiors

- The Counting House, Carriage Yard and City Hall now have dedicated pixel-art interiors. Their walking paths stay on the clear foreground floor. Rooms show a loading or unavailable message when their art cannot be drawn.
- The desktop browser gate draws all 13 interior backgrounds, including the day and evening cottage variants, and checks the actual image used by the canvas.

## Maple Hollow · monthly status on the resident profile

- Recorded context is visible directly below the outcome in decision views. The resident’s profile shows the viewed month’s context under Monthly status, ahead of Advanced decision details.

## Maple Hollow · context in every decision view

- The decision dialog, resident sidebar and monthly timeline share a situation disclosure. It shows the recorded finances, market, choices and other retained inputs. Older recordings can display month-end memories separately when the model’s exact memory input is unavailable.
- The model and rules comparison explains the shared discipline adjustment and shows the same draw with both sampled moves’ intervals. Copied decision links carry the recorded context.

## Maple Hollow · replay upgrades with a warm browser cache

- A browser could reuse the previous replay module against new HTML and stay on Reconnecting. The static build now gives scripts and styles content-based filenames, including the replay module imported by the town script.
- The browser gate primes and confirms an incompatible cached module, then checks that the new replay opens and loads the saved comparison. Publish versioned assets before the entry page so existing tabs can keep using their original assets.

## Maple Hollow · what-ifs in the decision sidebar

- Technical view shows the viewed month’s featured resident under Advanced decision details. The What if their situation changed? row loads the saved comparison in place. The same row is available in the featured resident’s profile. Existing decision links still work.

## Maple Hollow · decision comparison first

- Decision evidence now opens with both sampled moves and a side-by-side comparison of E07m and the hand-written rules. Rows are ordered by the largest percentage-point difference. The raw odds and exact draw are available in a disclosure.
- A saved what-if names whether the highest-odds move changed. The featured control opens the strongest saved scenario for the viewed month.

## Maple Hollow · E07m flagship recording

- Started a 200-resident E07m run from seed 42, matching the first E06 world’s starting conditions. Three scenarios accompany a featured decision every month, for 3,600 saved variants over 100 years.
- The replay opens the viewed month’s featured decision and verifies all three variants against the bundle. The recorder checkpoints completed months and runs the release verification after all 1,200 months are saved.

## Maple Hollow · saved E07m what-ifs

- Labeled the recorded decision, hand-written rules baseline, and same-model cash what-if separately.
- Generated 300 E07m variants across the three months with retained model inputs. The 61-month E07m excerpt serves them as static data. The public build holds odds and offer changes, and the verification journey checks both balances and probabilities.

## Verification · recorded replay release

- Promoted the static replay preview into a reproducible build and added a browser gate to CI. The gate rejects a corrupt fixture, checks a 503 and recovery at rollover, and attaches evidence for desktop, phone, dated decisions, and lifetime history.
- An independent review found that inconsistent timeline balances and odds could pass packaging. The gate now compares those fields against every frame, rejects both mutations, and checks the displayed values against the final recorded month in Chrome.
- Added a project verification skill, feature map, and [portfolio case study](verification.md). Full recordings can run through the same gate. Hosted CDN delivery and model quality remain separate checks.

## Verification · faster historical warm-up

- Main's browser checks passed on Node 20 and 22, while the first health seed ran just over the eight-second budget. Warm-up now skips unused heuristic prompts and decision records. Normal visible-month records and external model requests are preserved, and the timing budget stays at eight seconds.

## Maple Hollow · clickable indoor residents

- Indoor characters now expose click and tap targets at their current drawn positions. Inspecting a resident, either on the floor or from the indoor roster, keeps the current room visible. Follow switches to the inspected resident when requested.

## Maple Hollow · labeled overview and walking pace

- Overview names are visible on the map. Street walks advance by distance along the whole route, so doorway turns and district boundaries preserve the walking pace.
- Public-room visitors follow browser-local floor paths, with brief stops and routes back to the door. The town clock still controls occupancy. Pausing and reduced motion keep the characters still.

## Maple Hollow · resident chart and public interiors

- Personality moved below the resident's identity. The lifetime chart highlights plotted months on hover or keyboard navigation and opens dated evidence on selection. Recent months use their full timeline records. Older samples show archived wealth and same-month milestones where available.
- Named entrances open live occupant rosters. Look inside stays in a public room as people arrive and leave, including when the room starts empty. Followed workplace and shop visits also render other occupants.

## Maple Hollow · monthly financial reviews

- Newly simulated town months now use the engine's monthly policy, including warm-up for new towns. Existing checkpoints keep their published and prepared decisions. The timeline explains why a month can still have no recorded decision.

## Maple Hollow · lo-fi track picker

- Added Rain on Market Lane, Saturday Market, Waterfront Dawn, and Lanterns in Guild Row alongside Maple Evening. The Tracks menu repeats the selected arrangement and stores the selection and volume locally. All five are synthesized in the browser.
- The ten-town demo generation plan is on hold.

## Maple Hollow · mainline sync and Technical view

- Merged mainline through `d867d7b`. Mainline makes E07m the default when a decision endpoint is configured and adds medieval evaluation results, GGUF release assets, and model and dataset cards. The merge retains the town's recorded-model counterfactual. The preview still runs the heuristic unless started with a model endpoint.
- Technical view opens from the town header and uses the month the viewer is watching. It shows a wealth leaderboard chart and a searchable decision explorer with source and model-vs-heuristic filters. Open a resident profile or the exact dated evidence from the panel, or select Back to town to return to the same scene.

## Maple Hollow · release walkthrough and decision links

- View decision opens the dated record from a financial errand or monthly timeline row, including for a departed resident. Copied links carry a labeled copy of the recorded evidence for after the shared timeline rolls over.
- Independent Chromium review found overlapping controls at 390 pixels, arrow keys that interrupted Follow indoors, and no way to resume Follow when the selected resident changed streets. The playback row now has its own space on phones, interior camera input leaves Follow intact, and the selected resident's card remains available across districts.
- The live d3 walkthrough exercised the actual decision, replay, and twice-the-coin probe against the desktop model. The isolated walkthrough allows 35 seconds for individual decisions after a cold d3 request took 13 seconds.
- Independent recheck and WebKit passed at desktop and 320/390-pixel phone widths. The 1,000-resident Chrome soak advanced 17 months and exercised fallback, reconnect, paused playback, Go live, a followed resident's death, and history retention. Post-GC JavaScript heap stayed near 3 MiB. A physical iPhone pass remains open.

## Maple Hollow · model vs. heuristic replay

- Advanced and Monthly timeline evidence now show model and heuristic sampling odds for the same resident state, legal moves, discipline adjustment and draw. The replay reports whether the sampled moves differ. The recorded outcome still reflects the rules check on the model's move.
- The heuristic runs locally before any resident acts. Model fallback decisions and older checkpoints have no model replay to display. The feature covers main moves.
- A local SystemOne fixture exercised the replay and the existing twice-the-coin probe in desktop and 320-pixel Chrome. Live d3 remains unverified.

## Maple Hollow · four streets and dated milestones

- Resident profiles show dates on recent milestones. New towns retain the final eleven months of real warm-up decision history. Quiet months explain the difference between no recorded decision and a recorded decision to do nothing.
- Overview now has four selectable streets with resident counts, indoor counts, and a roster drawn from the same routes as Street. Pin selection inspects the district and Zoom to street opens its illustrated scene. Follow carries the camera across district boundaries.
- Built-in ImageGen used the waterfront and overview as references for three side-on autumn streets with clear foreground walking lanes and aligned entrances. Added Market Lane, Guild Row, and Town Square as lazy-loaded scenes. Their evening treatment uses the town's tint. Existing checkpoints keep their saved history.

## Maple Hollow · lifetime history

- Residents have an on-demand Lifetime history with dated milestones, a year picker, and a net-worth chart. World → Past residents searches completed lives and shows recorded deaths and final net worth.
- New towns record their warm-up years. Older checkpoints recover their retained observations and report where coverage starts. The archive preserves milestones beyond the twelve-month window, and history queries expose only published months through the viewed date.
- A 1,000-resident heuristic warm-up recorded about 575 KB of lifetime data. Browser checks cover living and past-resident histories at desktop and phone widths. The recurring UX loop remains paused.

## Maple Hollow · manual release follow-up

- Independent desktop and phone review matched timeline cash flow and dated events to the ledger and history. The timeline now labels the figures as selected cash flows and explains what else affects cash change.
- A direct d3 request timed out while the desktop GPU was fully occupied. The recurring loop remains paused. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 33

- Expanded monthly timeline rows now show dated life events beside the resident's balances and cash flow. Chrome verified the recorded and older-history states on desktop and phone. The full verification gate passed.
- The user requested a pause after this round. The independent timeline review and live d3 walkthrough remain open. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 32

- Expanded monthly timeline rows show recorded income after tax, living and running costs, discretionary spending, and debt payments in crowns. Older rows explain when totals are unavailable.
- Checkpoint tests cover retention, and the Chrome gate checks both history formats at desktop and phone widths. Live d3 verification remains open. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 31

- The smoke walkthrough now has an opt-in model mode that checks the configured model, exact draw and double-coin odds against the recorded decision. A local SystemOne fixture passed on desktop and phone.
- The desktop GPU is still occupied. Live d3 verification remains the release check. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 30

- The full verification gate now runs a repeatable Maple Hollow walkthrough in real desktop and phone Chrome. It covers following, pause and phone layout, retained history, the heuristic double-coin comparison, and World.
- Independent Chrome review passed the phone layout and navigation between Watch, Resident, Advanced and World. Live d3 verification remains open while the desktop GPU is occupied. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 29

- Moved playback status to the header and phone camera controls below the canvas after independent review found the pause banner covering the resident's boots. Real Chrome verified the fix on desktop and at 320 pixels, including the resident profile and doorway controls.
- The live d3 walkthrough is still open while the desktop GPU is occupied. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 28

- Walk cycles now follow travel distance across the street, overview and workplace doorways. Desktop and phone Chrome checks and the full repository gate passed.
- The desktop GPU was still busy. Live d3 verification remains open. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 27

- Added twelve full-body walk poses to each of the six existing resident designs. The town uses the same foot-aligned sprites on streets, on the overview map, and in doorways.
- Desktop and phone Chrome verified cycle playback, pause and reduced motion. The live d3 walkthrough is still open. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 26

- World names the configured model while individual records identify their actual decision source. Desktop and phone Chrome verified the distinction using a local response fixture, and the full verification gate passed.
- The desktop listed d3, but inference timed out while the GPU was fully occupied. The live-model walkthrough remains open. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 25

- Town UI now displays crowns, themed market and personality labels, and consistent choice names from the profile through World and the probe. The vehicle lot and bank are the Carriage Yard and Counting House.
- Chrome passed on desktop and phone. The remaining release check is a featured decision against live d3. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 24

- Independent desktop and phone review passed the full watch route and decision walkthrough. Fixed two findings by refreshing retained history during paused playback and identifying the viewed month in World.
- Real Chrome regression checks covered probe expiry, pinned playback, and focus. Next, align the town’s labels with the medieval theme and walk through a real d3 decision. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 23

- The decision mix labels final outcomes and the outcome rate among known offers. Reopening it refreshes coverage even while the viewed scene remains paused.
- Next, run an independent release walkthrough across watch mode, history, decision comparisons, mix, and the probe. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 22

- What changes the odds? compares the recorded decision with twice the coin, showing legal moves and raw odds under both conditions. Current and archived evidence can open the probe when a capture remains available.
- The read-only path uses precomputed heuristic results or a matching configured model. The model path allows one call at a time per process with a short cooldown and caches repeated results. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 21

- Town decisions now capture a twice-as-much-coin variant from the actual pre-decision context. The capture recomputes available moves and heuristic odds without changing the world. External-model request snapshots have a shorter retention window.
- The next round adds the result endpoint and resident control. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 20

- World now includes a decision mix by personality and recorded source for the retained months. It shows recorded picks, known offers, and picks among those offers. Older unclassified decisions are counted separately.
- Next, determine which recorded decisions can support a reproducible one-fact counterfactual. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 19

- A retained timeline control stays visible if a new month pushes it outside the viewport. When exact sampling controls disappear, keyboard focus returns to Advanced.
- Next up is the decision mix by archetype and recorded source. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 18

- Compare with previous decision shows the two dates, outcomes, sources, triggers, draws, offered moves and raw odds changes. It uses the previous recorded decision even when no decision was recorded in an intervening month.
- New town records capture selected pre-decision inputs for the comparison. These inputs load with the resident’s timeline. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 17

- A live month update preserves open timeline rows, nested decision details, and keyboard focus. If the inspected month drops out of retention, focus returns to the timeline heading.
- Next, compare consecutive decisions and commission an independent review. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 16

- Decision evidence now shows the cumulative interval that contained the draw. The readout adds precision for close calls, and Exact sampling values opens the unrounded draw, bounds, and sampling odds on keyboard or touch.
- Next, preserve timeline rows and inspection focus across live month changes. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 15

- A recorded decision now keeps its source, raw odds, sampling odds, and draw in the retained monthly timeline. Expand a row to view the evidence or see that only its outcome was retained.
- A twelve-month, 1,000-resident heuristic sample held about 1.77 MB of history in a 3.70 MB checkpoint. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 14

- The monthly timeline now shows the recorded move and net-worth change at a glance. Expand a month for its ending balances and cash and debt changes. Comparisons require the immediately preceding month.
- Next, keep decision evidence accessible from historical timeline rows and commission the next independent review. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 13

- Advanced now shows raw odds separately from the ordered sampling odds, marks the sampled move, and reports the final outcome and recorded decision source. Older frames show that sampling evidence was unavailable.
- Next round should make the monthly timeline compact with month-end balance changes. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 12

- The scene and resident profile keep the viewed month while paused. Local playback finishes the viewed day before starting the next known month. Go live switches immediately to the latest shared frame and its clock.
- Next work should make the stored decision evidence more legible and distinguish raw model scores from the probabilities actually used to pick a move. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow · round 11

- Resident profiles now have a monthly timeline sourced from the same checkpoint as the scene. It loads up to 12 visible months on demand, with dated balances and recorded moves where available. Existing checkpoints build history as their current month advances.
- Next round will keep the viewed month pinned during local pause or playback when the shared month rolls over. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 10

- Follow and Stop following are available directly beside the resident’s name. Opening or closing the profile leaves Follow as it was. Profiles and rankings use the simulation’s player-facing occupation labels.
- The first ten watch-focused rounds are complete. The next phase starts with a retained resident timeline and month rollover behavior. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 9

- Cottage hearth sparks and small shifts in posture add motion to quiet stops. Reduced motion leaves settled interiors still. The town clock shows time of day alongside the resident’s individual activity.
- Isolated Chrome checked the animated cottage and workplace on desktop and a still reduced-motion interior on a narrow phone. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 8

- Street and Overview remember separate camera settings. Switching views keeps the profile, open Advanced section, Follow state and playhead. The selected map view is visibly marked.
- Next round adds subtle idle activity and a fresh independent review. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 7

- Changing playback speed or resuming preserves the playhead in the current month. Go live explicitly returns to the shared town clock at 1×.
- The Round 6 review found this rewind, view switches resetting the profile and zoom, and idle scenes holding perfectly still. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 6

- Tall phone views bring the cottage and workplaces closer while keeping the followed resident in frame. Desktop interiors retain the wide composition.
- Chrome verified the interior framing at 320 × 640, 390 × 844, and 1440 × 900. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 5

- A cottage interior completes the illustrated loop from home to work and back. The resident starts and ends the day by the hearth. Step outside applies to the current home visit.
- Next round reviews the full watch experience on desktop and phone. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 4

- Work and civic errands have separate destinations on the illustrated street. Civic trips head across the bridge. The street zoom shows its effective magnification, and fixed interiors show Fit.
- Next round should improve the quiet time spent at home. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 3

- Follow view now bridges the street and indoors with a doorway approach and brief fade. Reduced motion skips those interior animations. Late commuters still have a work stop before their errand.
- Desktop and narrow-phone Chrome checks walked a resident from work to the bank and home. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 2

- The resident profile keeps Follow beside the name and leaves room for the scene on small phones. Chrome verified touch scrolling and camera panning against an isolated town.
- Next round focuses on doors and transitions. [UX loop](../packages/town/UX-LOOP.md)

## Maple Hollow UX · round 1

- Following a working resident opens one of seven illustrated workplace scenes based on their career. The resident name opens their card from inside or outside. The overview keeps the selected resident.
- The [UX loop](../packages/town/UX-LOOP.md) records the initial independent review and the next priorities.

## Session 2026-11-22 (late): fine-tuning parked, d3 kept; town history; medieval re-theme; behaviour work; handoff

- **Fine-tuning study** (`docs/finetune/`): labels were the lever (same 0.8B: heuristic labels 62% of gold moves, d3 61%, Haiku 96%); on the independent golden suite the best fine-tune (E06) ties d3:4b (71/48 vs 72/48), beating it on red flags and losing on signature deals. **User: stick with d3.**
- **Loop 31** towns with a past (every age from month 0); **32** medieval re-theme (SPEC #19); **33** d3 re-measured and re-worded (64/38 → 68/43); **34** market news as consequences, red-flag warnings, memories up, rentals legal more often, bankruptcy frees tenants, older residents' full life stories (d3 70/48, published); **35** "Why?" probes.
- **Numbers:** d3:4b `words` 70% overall / 48% pairs (medieval); heuristic 82.7 / 66.7; health: largest age group 0.22-0.26, median retirement 62-67.
- **Verified:** `npm run verify` green at every commit (types, ~96 tests, eval regression, health, UX smoke 38 checks, docs sync, leak scan). **Not verified:** the 20-year d3 world on the medieval town (running at handoff).
- **Next:** `docs/HANDOFF.md`.

## Maple Hollow · isolated pixel-town branch

- Added a watch-only town with a shared 90-second month clock, resident follow mode, leaderboard, and an optional decision feed showing actual move probabilities and draws.
- The standalone town uses its own checkpoint and port. It starts with the heuristic and can connect to a decision model through `DECISION_URL` in a separate deployment.
- Added a standalone AWS deployment with CloudFront and S3 for static files, a throttled API Gateway route to Lambda, and a private S3 checkpoint. The next month is prepared when a viewer polls, and conditional writes keep concurrent viewers on one timeline. The clock resumes from the last observed phase after 15 minutes away.
- See [the town runbook](../packages/town/README.md) for launch and deployment.

## Handoff to the next session (start here)

**Verified**
- 37 tests pass; heuristic and random modes run end to end; resume is byte-identical; dashboard serves the world files.
- Eval baselines: random 15% overall, heuristic 77% (scenarios high, pairs 56%). Experiment separation: random 8%, heuristic 32%.

**Not verified yet**
- **Kev has never run for real.** `worker/src/kev.ts` was built against Kev's source and tested only with a mock server (`worker/test/kev.test.ts`). The cloud workspace couldn't reach Hugging Face, so weights never downloaded. Expect small fixes on first contact (response field names, `state` format, timeouts, throughput).
- Kev-0.8B speed on the Mac (MLX). We need it to decide ~1,000 sims × ~1/3 per month inside a ~90 s month.

**Steps, in order**
1. Put the repo under git: `git init -b main && git add -A && git commit -m "Initial import: sim core, worker, evals, dashboard"`.
2. `npm install && npm test` (all 37 must pass).
3. Install `uv` if missing (`curl -LsSf https://astral.sh/uv/install.sh | sh`), then run `./scripts/kev.sh` in the background and wait for it to say it's serving on port 8009. First run clones Kev into `.kev/` and downloads weights (if Hugging Face is slow, the `kev-1.0` GitHub release has `kev-0.8b.tar.gz` plus `SHA256SUMS.txt`).
4. `npm run kev:check`: one real decision compared with the heuristic, plus throughput. Fix `kev.ts` (and the mock in `kev.test.ts`) if the real response differs.
5. `npm run eval -- --decider kev --style all --verbose`: compare with the heuristic's 77% / 56% pairs. Record the scores per style here.
6. `npm run experiment -- --deciders heuristic,kev --seeds 1 --years 10`: record separation and signature moves.
7. Short real run: `npm run sim -- --decider kev --months 24 --pop 200`, then `npm run dashboard` and check the decision cards read sensibly.
8. Then follow the roadmap in `docs/SPEC.md` (item 2 if Kev underperforms, otherwise item 3 "Why?" probes, then employment links).
9. Update this log and commit.

**Prompt to paste into the new session**
> Read CLAUDE.md, docs/SPEC.md and docs/WORKLOG.md (start with "Handoff to the next session"). Kev has never been run for real: get Kev-0.8B serving locally on this Mac's GPU, fix anything in the Kev client that doesn't match the real API, then run kev:check, the eval suite with all three styles, and the experiment. Record the results in the worklog, compare against the heuristic baseline, and propose what to do next from the roadmap. Commit after each step.

## Session 3 · 2026-11-21 (Mac, first real Kev)

**Done**
- Repo under git (initial commit); open-source README, MIT `LICENSE`, `docs/assets/icon.svg`. `scripts/kev.sh` had lost its execute bit; now committed as 100755.
- 37/37 tests pass on the Mac (Node 20.11).
- Kev-0.8B serving locally: `kev.serve` on `mps via mlx (bfloat16)`, port 8009. Not Ollama: Kev's own Uvicorn server, weights from Hugging Face.
- **`kev:check` passes with no client changes.** The real response matches `kev.ts`: `answers.main.probabilities` keyed by our move ids, `usage.input_tokens`, `latency_ms`.
  - Sample (Ivy, early retiree, 388 input tokens): Kev nothing 71% / buy_home 22% / buy_car 7%; heuristic 70 / 28 / 2. Sensible: a frugal early retiree mostly stands pat and avoids the car.

**Throughput (the problem)**
- One decision takes ~1.7 s of model time. 8 concurrent requests: 23 calls in 43.9 s = **0.5 calls/s**, p50 13.3 s (queueing).
- Why concurrency doesn't help: Kev's MLX backend runs batches **one request at a time** (`.kev/kev/mlx_model.py` `probs_batch`); only the CUDA path runs requests together.
- 300 calls (1,000 sims × ~⅓ a month) take ~570 s against a 90 s month target, so **~6× short**. 200 sims (~65 calls) take ~2 min a month, which is fine for evals and short runs.
- Levers: shorter states (`terse` style, trimming `recent`), fewer calls (yearly reviews for steady sims), the CUDA box in roadmap item 7 (real batching), or hosted Jev.

**Golden eval, Kev-0.8B** (`evals-results/eval-kev-all-2026-11-22T02-03-45-389Z.*`)

| Style | Overall | Scenario score | Top pick in character | Pairs | Personality pass | Memory | Lifecycle |
|---|---|---|---|---|---|---|---|
| words | **53%** | 62% | 50% | **39%** | 19% | 100% | 80% |
| numbers | 52% | 61% | 50% | 39% | 19% | 100% | 80% |
| terse | 46% | 61% | 50% | 22% | 19% | 100% | 100% |
| *heuristic (words)* | *77%* | | | *56%* | *98% score* | | |
| *random* | *15%* | | | | | | |

- **Kev does not beat the heuristic.** Best style is `words` (keep it as the default), at 53% overall and 39% on pairs, against 77% and 56%.
- **"Nothing" is Kev's top pick in all 30 scenarios.** It gets 27–45% of the probability, and the rest is spread fairly flat with similar shapes across archetypes (buy_rental is often second, even for savers and spenders). "Top pick in character" is 50% only because `nothing` is an acceptable pick in about half the scenarios.
- **What it reads:** layoffs (laid-off-nothing +0.25), card debt (-0.04), a stock-loss memory (-0.04), and archetype swaps somewhat (4 of 5 pass in `words`). **What it ignores:** persona text alone and traits alone (+0.00), rates, crashes, a weak jobs report, boom FOMO, town vacancies, age. So it reacts to big situation facts but barely to personality, which is the point of the sim.
- An untested hypothesis: option-order bias, since `nothing` is always listed first. Check with `/v1/systemone/permute` (roadmap item 3) before concluding it's a pure prior.
- The eval ran much faster per call (14 s for the `words` run) than `kev:check`'s 1.7 s/decision. Eval states are probably shorter and share prefixes (Kev has a prefix cache). Not investigated.

**Option-order check** (`npm run eval:permute`, 30 scenarios × 8 orders, `words`)
- **Not the cause.** `nothing` is the top pick in 99% of 240 orders. p(nothing) is 0.37 when listed first, 0.38 when not first and 0.40 when last.
- An option listed first gets 0.82× its mean probability, a mild penalty for going first, not a bonus. The argmax is stable in 28 of 30 scenarios, and the mean max spread across orders is 0.10.
- So the pull toward "change nothing" is a genuine preference; Kev's training uses "none" options (`--p_none_pair`), which may explain it.

**`focused` state style** (new; persona first, standout traits as phrases, spare cash, empty fields dropped, repeated memories collapsed; about 35–40% shorter than `words`)

| Kev-0.8B | Overall | Scenario score | Top pick in character | Personality pass | Pairs |
|---|---|---|---|---|---|
| words | 53% | 62% | 50% | 19% | 39% (7/18) |
| **focused** | **55%** | **70%** | **63%** | **44%** | 33% (6/18) |

- Personality reads much better: archetype swaps move picker→stocks +0.24 and fire→index +0.23, and `nothing` is no longer the top pick for picker, fire and biz.
- Pairs are a wash, within about one pair. Two misses are just under the 0.03 bar (card debt -0.027, rates -0.026). Persona-only, traits-only, crash, jobs, boom, age and vacancies still barely move.

**Kev-4B** (`./scripts/kev.sh jaredpalmer/kev-4b`: a rank-16 LoRA on `Qwen/Qwen3.5-4B-Base`, MLX bf16, temperature 2.41; about 11 GB in the HF cache together with 0.8B)
- **Faster than 0.8B on this Mac.** `kev:check` takes 664 ms for one decision (0.8B: 1,768 ms). Throughput is 1.1 calls/s, p50 6.0 s at 8 concurrent (0.8B: 0.5/s). 300 calls take ~260 s, still ~3× over a 90 s month. So the 0.8B per-call cost was mostly not model size: probably overhead or warm-up, worth profiling.
- Ivy sample: nothing 78% / buy_home 19% / buy_car 3%.

| Golden eval | Overall | Scenario score | Top in character | Avoided | Personality pass | Pairs |
|---|---|---|---|---|---|---|
| Kev-0.8B words | 53% | 62% | 50% | 67% | 19% | 39% |
| Kev-0.8B focused | 55% | 70% | 63% | 73% | 44% | 33% |
| **Kev-4B words** | **72%** | **82%** | **77%** | **93%** | **75%** | **56% (10/18)** |
| Kev-4B focused | 70% | 80% | 77% | 80% | 75% | 56% |
| *heuristic* | *77%* | | | | *98% score* | *56%* |

- On 4B, `words` beats `focused` (better at staying out of avoid, 93% vs 80%). `focused` only helped the small model, so keep `words` as the default.
- **Pairs: same count as the heuristic, different pairs.** Kev-4B reads persona text alone (spender +0.14), a stock-loss memory (-0.28), card debt (-0.07), town vacancies (-0.09), a layoff (+0.17), and every archetype swap (picker→stocks +0.50). The heuristic passes traits-only, rates and the business-failure memory, where Kev doesn't. **Both fail** crash, weak jobs, boom FOMO, raise memory and age, so Kev ignores market signals and age entirely.
- **New failure mode: over-investing.** `invest_index` is the top pick for the spender, the unemployed sim (59% avoid), card debt, the new grad and the status lawyer. The 0.8B "nothing" prior is gone, and an index-fund prior has taken its place.

**d3 via Ollama (desktop GPU over the LAN)**
- `d3` is vLLM Semantic Router's decision model in the Ollama library (`d3:2b/4b/9b/27b`, Apache 2.0). The 4B tag is 4.84B parameters (Qwen3.5-4B plus a 334M vision projector), Q8_0, 5.8 GB, with a 4,096-token context. It needs Ollama ≥ 0.40.9.
- **Ollama serves the same `POST /v1/systemone` shape as Kev**, so `kev.ts` works unchanged: point `--kev-url`/`KEV_URL` at `http://<host>:11434` and set `--model d3` or `KEV_MODEL=d3`. The response matches (choice probabilities keyed by move id, score probabilities, `noul`, `usage.input_tokens`) except there's no `latency_ms`, and the client falls back to wall-clock time.
- Added `KEV_MODEL` (and `--model` on the experiment) so `kev:check`, eval, experiment and sim can all target another model.
- **Speed:** the first call took 40 s (model load); warm calls take ~40 ms. `kev:check` gives 8.9 calls/s at 8 concurrent, p50 0.9 s, **300 calls ≈ 34 s, inside the 90 s month.** That's the first setup that fits the 1,000-sim target.

| Golden eval | Overall | Scenario score | Top in character | Avoided | Personality pass | Pairs | Suite time |
|---|---|---|---|---|---|---|---|
| **d3 words** | **77%** | **88%** | **87%** | 93% | **94%** | **61% (11/18)** | 6 s |
| d3 focused | 72% | 90% | 90% | 93% | 94% | 44% | 5 s |
| Kev-4B words | 72% | 82% | 77% | 93% | 75% | 56% | 55 s |
| *heuristic* | *77%* | | | | *98% score* | *56%* | |

- d3 ties the heuristic overall and is **the first model to beat it on pairs**. `words` is again the best style.
- **Reads strongly:** archetype and persona text (picker→stocks +0.90, persona-only spender +0.65), all three memories (stock loss -0.18, business failure -0.11, raise +0.04), card debt (-0.26), age (+0.04).
- **Ignores:** traits alone, rates, crash, weak jobs, boom and vacancies. Every model so far misses market signals; that's now the clearest gap in the state or the suite.
- **Situation blind spots:** the unemployed sim still invests (90% avoid; laid-off pair -0.01), and an investor buys another rental while rentals sit empty (93% avoid). Personality overrides red-flag situations.
- **Very sharp distributions** (often > 0.9 on one move, e.g. 0.99 in a probe). With discipline-scaled sampling this means less variety than Kev; check archetype mixes in the experiment.

**d3:2b** (2.4B, Q8_0, 3.2 GB)
- 16.5 calls/s (p50 69 ms at concurrency 1), about 2× d3:4b. 300 calls take ~18 s.
- 66% overall with `focused` (61% with `words`), pairs 44%. Like Kev-0.8B, the small model prefers `focused`. It defaults to `invest_index` (the top pick in 12 of 30 scenarios with `words`), the way Kev-0.8B defaults to `nothing`. Not good enough to trade quality for speed.

**Ollama parallelism**
- Even with `OLLAMA_NUM_PARALLEL=4` confirmed on the desktop, d3 serves one request at a time. Throughput is flat at ~8.5/s from concurrency 2 to 16 while latency doubles, and the model loads at a byte-identical 6,337,593,343 bytes, so no extra slots were allocated. The cause isn't verified: it may be forced single-slot for vision or recurrent models, or the decision endpoint may not batch. vLLM (d3's home project) would batch, but needs WSL or Linux.

**Docs site** (GitHub Pages from `/docs`, theme `just-the-docs` as a remote theme)
- `docs/index.md` (home), `docs/results.md` (leaderboard, speed, pair and scenario matrices, findings, method), plus SPEC and WORKLOG with nav front matter.
- Raw results in `docs/results/data/<model>-<style>.json`. `npm run docs:results` regenerates the tables between the `<!-- generated:* -->` markers. To add a run, copy its JSON there (with a `model` field) and add the model to `MODELS` in `scripts/results-page.ts`.
- `npm run eval` now records `model` in its JSON and file name (`eval-kev-d3-words-...`). Host URLs are deliberately left out so LAN addresses don't get published.
- Not verified: the Jekyll build (no Jekyll on the Mac). Check the first GitHub Pages build.

**Next**
1. **Publish the docs**: create the GitHub repo, push, and enable Pages from `main` `/docs`.
2. **Market signals**: no model reacts to crash, boom or weak-jobs pairs, not even the heuristic. Rewrite the market line so it states consequences ("the index just fell 14%, a crash"), or check whether the pairs measure the right move. Then target the red-flag cases (an unemployed sim investing, buying rentals into vacancies).
3. **Experiment and a 24-month run with d3:4b** (fast enough now). Watch whether its sharp distributions reduce variety within an archetype.
4. Fine-tuning on golden-style labels with held-out scenarios, and profiling Kev's MLX per-call overhead, are both lower priority now that d3 on the desktop covers speed.

## Session 2 · 2026-11-21 (evening)

**Done**
- **Golden eval suite** (`packages/evals`): 30 scenarios + 18 counterfactual pairs authored by Claude Opus with rationales; scenario builder that uses the real rules engine; grader; `npm run eval` for random, heuristic and Kev, with `--style all` to compare state wordings; JSON + markdown reports in `evals-results/`.
- **World experiment** (`npm run experiment`): random vs heuristic (vs Kev) on the same seeds; personality separation and signature-move metrics.
- **Ledger**: every cash change goes through `post()`; per-sim monthly flows; shown on the dashboard.
- **Realism fixes**: full-time business owners quit their job (with a six-month runway requirement), side hustles don't; losing businesses close after six months; credit card limit, then past-due bills, then bankruptcy; debt-to-income counts rent; car price capped at half of income; inheritance to newcomers; leaner budget when out of work.
- **Connected economy**: sim landlords and sim tenants (matching, move-outs, rent cuts); business profit from residents' spending with crowding.
- **Resume** from yearly snapshots (`--resume`), byte-identical to a straight run.
- **Dashboard** (`npm run dashboard`, zero dependencies): archetype chart, leaderboard, decision explorer (probability bars, dice roll, what the model saw, filters for close calls / surprises / disagreements), sim panel (money in/out, what they own, life story).
- **State styles**: words / numbers / terse.
- **Tests**: 37 passing. Unit tests for moves, rules, policy, triggers, prompts and the grader; integration tests for 20-year ledger conservation, tenant/landlord consistency, files written, resume, Kev outage fallback, Kev disk cache, golden dataset validity, and heuristic beating random.

**Current state (seed 1, 200 sims, 50 years, heuristic)**
- 64 bankruptcies in 50 years (~0.6% of sims a year); homeownership 47–73% by archetype.
- Medians: index $2.7M, saver $2.6M, early retiree $1.9M, business owner $1.3M, real estate $1.2M, stock picker $963k, balanced $934k, status $819k, spender $308k.
- Eval baselines: random 15% overall, heuristic 77% overall (pairs 56%).
- Experiment baselines (3 seeds × 30 years): separation random 8%, heuristic 32%.

**Next**
1. On the Mac: `./scripts/kev.sh`, then `npm run kev:check` and `npm run eval -- --decider kev --style all --verbose`. Record the numbers here. This is the key result: does Kev beat 77%, and especially the heuristic's 56% on pairs?
2. `npm run experiment -- --deciders heuristic,kev --seeds 1 --years 10` for the world-level comparison.
3. Depending on results: pick the best state style as default; try Kev-4B; consider fine-tuning Kev on golden-style labels.
4. Then "Why?" probes, employment links to sim businesses, and the pixel town.

**Tuning notes**
- Wealth runs high across generations (inheritance compounds). Consider estate taxes or splitting estates.
- Bankruptcy is concentrated in business owners and status seekers; check whether that reads as believable in the dashboard.
- Rentals can oversupply (many rent cuts); real estate investors respond by buying fewer.

## Session 1 · 2026-11-21

**Done**
- Repo scaffold (npm workspaces, TypeScript via `tsx`, no native dependencies), `sim-core` engine, Kev gateway, CLI, `kev:check`, first 7 tests, first tuning passes (student and retiree cash flow, down payments from investments, today's dollars, home tiers, business profit scale, per-sim stock noise).

**Notes**
- Kev's default port is 8008; `scripts/kev.sh` uses 8009 to match the code (`KEV_URL` overrides).
- The device shell is a Linux VM, so Kev must be started from macOS Terminal to use the Apple GPU (MLX).
- Remote tools cannot write inside `.git`, so commits are made from your own terminal.
