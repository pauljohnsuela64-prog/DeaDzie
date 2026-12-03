# Testing

## Phase 0 automated

Run `npm ci` then `npm run verify`: Node syntax checks, HTTP preview tests, documentation presence checks and static build. No external game packages required. CI runs the same checks on Node 24. This does not validate future gameplay.

## Phase 0 manual acceptance

1. Confirm Node, npm and Git work.
2. Confirm clean install succeeds and all six tests pass.
3. Run `npm run dev`; visit http://127.0.0.1:5173 and confirm the DeaDzie Phase 0 screen, with no error in browser console.
4. Visit http://127.0.0.1:5173/health; confirm status ok and phase 0.
5. Resize the browser; confirm the page remains readable.
6. Review roadmap, design, architecture and progress; agree to scope.
7. Confirm `dist/` and `node_modules/` are ignored and no secrets are present before publishing.

Report errors and fix before moving on. Later phases add gameplay, multiplayer, security and browser tests.

## Phase 01 verification

The Phase 0 commands above describe the historical starter. Phase 01 uses TypeScript, Vite and Node tests for shared movement and collision logic. Run `npm install` once for the updated lockfile, then `npm ci` and `npm run verify`. See [Phase 01 manual acceptance](PHASE_01.md). No browser automation yet; run the desktop gameplay checklist.

## Phase 02

`npm test` runs foundation, movement and multiplayer simulation tests. `npm run test:network` starts an isolated game server on a temporary local port and exercises the actual Colyseus SDK: create, join, synchronize movement, isolate rooms, reject fifth and missing-room joins, disconnect. `npm run verify` runs both test suites, type checking and build. See [Phase 02](PHASE_02.md) for browser acceptance. The new integration test has not been executed in the authoring environment (registry unavailable).

## Phase 03

`npm test` now runs 42 foundation, movement, multiplayer and loot tests. `npm run test:network` extends the real socket test with far-pickup rejection, duplicate pickup prevention, private inventory snapshots and synchronized drop. Full `npm ci && npm run verify && npm audit` with both servers stopped. Follow [Phase 03 manual acceptance](PHASE_03.md). Phase 02 was subsequently verified locally and merged with successful CI.

## Phase 04

Existing test command includes added survival cases in `tests/multiplayer.test.mjs`; the real network test now covers authorized consumption, rejecting invalid requests, synchronized vitals and sprint stamina. Run `npm ci && npm run verify && npm audit` before [Phase 04 manual acceptance](PHASE_04.md). Phase 03 was verified and merged with successful CI.

## Phase 05

`npm test` includes 15 new combat cases in the existing simulation suite (72 total including foundation). `npm run test:network` covers synchronized zombies, rejected forged attacks and unowned equipment, and a valid attack cooldown in addition to earlier coverage. Combat kills and ammunition consumption are tested in the shared simulation. Run `npm ci && npm run verify && npm audit` and the [Phase 05 acceptance checklist](PHASE_05.md).

## Phase 06

Run `npm ci && npm run verify && npm audit` (84 foundation/simulation tests and 2 WebSocket integration tests expected). Tests exercise the clock boundaries, night population, attack modifiers, dawn retreat and synchronized rooms. Use the accelerated cycle documented in [Phase 06](PHASE_06.md) for manual acceptance; normal cycle remains seven minutes day, three minutes night.

## Phase 07

Run `npm ci && npm run verify && npm audit` with both servers stopped. Expected 98 simulation/foundation tests and 3 real WebSocket integration tests. The new simulation cases cover resource supply, grid validation, station requirement, overlap/occupancy rejection, atomic costs, cap, movement/loot/combat collision, shelter entrance, repair, destruction, zombie damage, room isolation and dead/unknown clients. The new WebSocket case builds a table using real pickups, checks duplicate rejection, private cost deduction, synchronized structures, full-health repair rejection and room isolation. Follow [Phase 07](PHASE_07.md) for eight manual checks.

## Phase 08

Run `npm ci && npm run verify && npm audit`. Expected 112 foundation/simulation tests and four real WebSocket integration tests. New tests cover spawn safety, ownership, proximity, command validation, follow/stay/defend, obstacle collision, transfers, ammunition, damage, death, release and room isolation. The new network test uses actual clients and authoritative movement to recruit, reject non-owner commands, synchronize orders and release ownership on leave. Follow [Phase 08 manual acceptance](PHASE_08.md).

## Phase 09

Run `npm ci && npm run verify && npm audit`. Expected 129 foundation/simulation tests and five real WebSocket integration tests. The 17 new cases cover length validation, empty-room clock, final-night victory and defeat precedence, winners and snapshot isolation, terminal action rejection, reset/roster invariants, spectator state, all-player defeat, ownership-related stats, bounded difficulty, cache refill and offline adapter parity, including an accelerated 100-day simulation with a nonaggressive test fixture. The fifth WebSocket test synchronizes victory, rejects invalid and premature restart requests, and resets both connected clients without changing another room. Two earlier death tests now stop at defeat rather than inadvertently simulating into the next run. Follow [Phase 09 manual acceptance](PHASE_09.md).

## Phase 10 — Persistence

See [Phase 10](PHASE_10.md) for storage paths, resume credentials, validation, testing and limitations. Existing dependencies and lockfile are unchanged.

## Phase 11

Run `npm ci && npm run verify && npm audit`. Expected 154 foundation/simulation tests and six real WebSocket tests. See [Phase 11 acceptance](PHASE_11.md). GPU frame rates and production bundle sizes must be measured on actual hardware; no new dependencies or save-schema changes.

## Phase 12 — Content expansion

See [Phase 12](PHASE_12.md) for expanded content, save compatibility, verification and acceptance criteria. The server retains authority over damage, inventories and construction; no new dependencies or message types.

## Phase 13 release candidate

Use the real main-derived lockfile: `npm ci && npm run verify && npm audit`. Expected 176 foundation/simulation + 7 live WebSocket tests. Run `node --experimental-strip-types scripts/release-benchmark.mjs` for a repeatable simulation-only benchmark. For full browser, four-player network, backup recovery, normal-speed campaign and optional remote gateway tests, follow [release checklist](RELEASE_CHECKLIST.md). Do not mistake the accelerated 100-day fixture or simulation benchmark for a human playthrough or measured hosting capacity.
