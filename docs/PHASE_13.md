# Phase 13 — Official release candidate

Baseline: delivered Phase 12 package and the user's confirmation of PR #12 merge, CI, manual acceptance and synchronized main. Independent GitHub access returned HTTP 404; local git network access also failed. Do not overwrite the existing dependency lockfile or manifests with historical copies. Review the diff against your actual main.

## Changes

- Release-candidate UI and Phase 13 development/preview health endpoint.
- Configurable same-origin production endpoint; existing development default unchanged.
- Caddy reverse-proxy example for a single locally hosted instance and HTTPS tunnel testing. This is not an always-on hosted deployment.
- Per-client bounded token buckets: movement burst 60, refill 40/s; actions burst 24, refill 12/s. Excess messages ignored. Snapshot output is not throttled by message budget. Up to 16 active rooms (four players each), 128 persistent primary save files; these are provisional single-host limits, not measured capacity. Save limits do not delete existing campaigns. Neither limits nor room codes replace network access controls.
- Keep previous validated server checkpoint as `.json.bak`; unchanged saves do not rotate backup. Reject corrupted primary writes and recover explicitly using the operator CLI with server stopped. Version 1 remains unchanged. Browser offline checkpoints are not automatically backed up by this change.
- Slow health regeneration at 0.2 HP/s while stationary and hunger/thirst each at least 75 after depletion. No revival. This is a provisional balancing change, not evidence the normal-speed 100-day campaign is beatable.
- Expanded release documentation and regression tests.

See [deployment](DEPLOYMENT.md) and [release checklist](RELEASE_CHECKLIST.md). Use the prior project's actual dependency manifests and lockfile; no new npm dependencies. The release version bump is an explicit local step after acceptance.

## Authoring verification

Recovered source before changes: 168/168 foundation and simulation tests. Release candidate: 176/176 (eight new tests), strict shared TypeScript checks, all client TypeScript/TSX transpilation diagnostics and server/new network test syntax checks passed. Benchmark on Node v22.16.0: 6,000 ticks (300 simulation seconds), four player snapshots serialized each tick, 1,385 ms wall time, 0.231 ms mean/tick, 2.924 ms largest observed tick. Not a browser/network benchmark or a full 100-day playthrough. Reproduce with `node --experimental-strip-types scripts/release-benchmark.mjs`.

Expected complete local suite: 183 tests (176 foundation/simulation, seven live WebSocket tests). The seventh WebSocket test exercises message budgets and continued world snapshots. Actual npm registry DNS returned EAI_AGAIN, and the recovered archive's old manifests/lockfile are not the current ones. No dependency install, full client typecheck/build, live WebSocket tests, audit, Caddy validation, hardware benchmark or remote deployment was performed in the authoring environment. Caddy and cloudflared are optional external tools; neither is bundled. These remain local acceptance gates.
