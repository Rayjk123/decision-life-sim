# Maple Hollow

Watch one shared simulation advance on a 90-second day clock. Click a resident or find one in Leaderboard. Open Advanced decision details to inspect a recorded move. Speed and pause controls affect the local animation. In Overview, inspect any of the four street pins to see who is there and what they are doing. Zoom to street opens the illustrated scene. Following a resident carries the camera between streets and into interiors. Use the lighting control to preview Daylight or Evening.

The [UX handoff](UX-HANDOFF.md) maps the resident, leaderboard, and world inspector views to current fields and the records needed for future historical detail.

Open **Technical view** from the town header for a wealth leaderboard chart, searchable decision explorer, and decisions by personality for the shared world. **Past residents** lets you search completed lives. Open **Lifetime history** in a resident profile for milestones by year and a net-worth chart. An older town shows where its saved coverage begins.

Choose **View decision** during a recorded errand or in the monthly timeline. The dated evidence opens over the town. Copy the link to share it. The link opens the record while it is retained and carries a labeled copy of the evidence for after the twelve-month timeline rolls over.

Open **Tracks** to choose from five original lo-fi loops and adjust the volume. Your selection repeats and is remembered alongside volume and mute on that browser.

## Run locally

From the repository root, run `npm ci` and `npm run town`, then open http://127.0.0.1:5192. The town warms up ten simulated years from seed 42 before opening. Set `DECISION_URL` to a server that supports `/v1/systemone` and `DECISION_MODEL` to its model name, such as `d3`. Without a URL, the town uses the heuristic. Configure `TOWN_DATA`, `TOWN_PORT`, or `TOWN_POP` to give local instances separate checkpoints, ports, and population sizes. Use one local server per checkpoint.

Run `npm run town:smoke` to check the watch-to-decision flow in Chrome at desktop and 320/390-pixel phone widths. The test starts a temporary heuristic town on a free loopback port. Set `CHROMIUM_PATH` to use a specific Chromium executable. The full verification gate runs this check as well. For Safari-engine coverage, install WebKit with `npx playwright-core install webkit` and run `npm run town:smoke -- --webkit`.

Run `npm run town:soak` for the 1,000-resident Chrome check. It accelerates the shared clock and checks reconnect, pause, Go live, model fallback, resident death, timeline retention, and browser heap after garbage collection across published months.

To exercise the configured model and its counterfactual from the same browser flow, run:

```sh
DECISION_URL='http://<ollama-host>:11434' DECISION_MODEL=d3 npm run town:smoke -- --live-model
```

The live check uses a 12-resident town. It requires a recorded decision and a double-coin comparison from the named model and checks both against the saved evidence. The full verification gate runs the heuristic check.

## Verify a recorded release

Use `npm run town:replay:verify` for the static browser fixture. For a recorded world, pass `--source <run-dir> --site <new-site-dir> --evidence <new-evidence-dir>` after npm's `--`. The report captures the bundle digest, data counts, screenshots, and a trace on failure. Serve the resulting site directory with a static origin. See the [verification case study](../../docs/verification.md).

A replay can include same-model what-ifs. When a saved comparison is available, **What if their situation changed?** shows the changed inputs and raw odds. The live town offers a double-cash probe. The decision card leads with **Decision model vs. rules baseline**. It shows both picks, both sets of adjusted odds, and the difference in percentage points for each move. **Raw odds and draw details** opens the model’s original scores and sampling math. **Try a saved what-if** opens the strongest saved scenario for the viewed month when one is available. A what-if says whether the highest-odds move changed.

To generate the 200-resident flagship from seed 42, run the recorder below. It records one featured decision per month with three E07m variants: double cash, a 20% pay raise, and a Guild Fund crash with weaker jobs. It resumes from its checkpoint and publishes a month after all three variants finish.

```sh
DECISION_URL=http://<desktop-host>:8010 node --import tsx scripts/town-record-e07m.mjs <run-directory>
```

For the retained E07m recording, export eligible samples from the private checkpoint into a new replay input directory. The exporter accepts a limit per retained month. The static builder publishes the odds and moved offers. Model requests and the private checkpoint stay local.

```sh
DECISION_URL=http://<desktop-host>:8010 node --import tsx scripts/town-export-e07-what-ifs.mjs <recording> <new-directory> 100
```

## Host a shared town

Run `bash packages/town/deploy/aws.sh` from an AWS profile with CloudFormation, CloudFront, API Gateway, Lambda, IAM, and S3 deployment access. It prints a public HTTPS URL. The stack stores the private checkpoint in S3, writes with an ETag precondition, and retains the checkpoint bucket on stack deletion. The deployment artifacts have a separate private bucket. CloudFront serves the static app from a private S3 bucket. Only the town API reaches Lambda, through API Gateway with a best-effort throttle of 5 requests per second and a burst of 10. Static delivery and API requests are metered. This throttle limits downstream work and is not a hard billing cap.

The hosted app uses the heuristic. A foreground viewer requests the latest frame periodically and triggers preparation of the next month. After 15 minutes without viewers the shared clock resumes where it was last observed. The server retains one visible frame and one pending frame. Resident placement and route animation are deterministic and represent map locations, while resident money and choices come from the simulation engine.
