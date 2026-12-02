# Phase 07 — Crafting and construction

Baseline: PR #6 merge `f75db5549a26a6f1cc737cd14da057607a3102ad`. Apply the ZIP over the existing repository on `feat/phase-07-crafting-and-construction`. This is a complete set of replacement/new source files for this increment, not a standalone repository. Keep package manifests, lockfile, .git and unmodified files. No dependencies changed.

## Gameplay

Players start empty-handed. The original 18 loot caches remain, plus 56 outdoor single-unit material caches (32 wood, 16 stone, 8 scrap). Collect resources with F. Select a recipe from the Build panel; a green or red ghost is placed 3.3 meters forward relative to camera, snapped to a 0.5-meter grid. Turn the camera or move to adjust. T rotates by 90 degrees. B or Build places the preview. Cancel exits selection. The initial table is hand-built; other structures require a nearby, visible table (5.5 meters). Costs are deducted only on successful placement. Max 32 structures per room. All living room members can use a table or repair any damaged structure. The roof is visual only and hides near the camera/player. Placement is outdoors, clear of existing buildings, loot, players, zombies, reset spawn and other structures. No demolition or refund yet.

| Recipe | Materials | Health |
|---|---|---:|
| Crafting table | 3 wood + 1 scrap | 100 |
| Wooden wall | 2 wood | 120 |
| Barricade | 2 wood + 1 scrap | 160 |
| Shelter module | 4 wood + 2 stone | 220 |

Repair: 1 wood restores up to 35 HP to a reachable damaged structure. Zombies attack a blocking structure if it obscures a detectable player, and use their existing attack cooldown and night damage modifier. If a structure reaches zero HP it disappears and stops blocking movement and attacks. This is direct-line behavior, not full pathfinding; zombies cannot navigate arbitrary mazes yet. Resources are finite and not replenished. No sentries, traps, persistence or ownership permissions in this increment.

## Verification

`npm ci && npm run verify && npm audit`

Authoring: 98 foundation/simulation tests pass; strict shared TypeScript and source syntax checks pass. Registry DNS unavailable, so complete client typecheck/build, live network tests and audit must be run locally. Expected 101 tests total, including three network tests.

## Launch

Terminal 1: `npm run dev:server`

Terminal 2: `npm run dev`

Open http://127.0.0.1:5173. Optional accelerated night (stop both servers first): `DEADZIE_DAY_SECONDS=30 DEADZIE_NIGHT_SECONDS=20 npm run dev:server` and `VITE_DAY_SECONDS=30 VITE_NIGHT_SECONDS=20 npm run dev`.

## Manual acceptance (8 checks)

1. Offline inventory starts empty. Collect 3 wood and 1 scrap, select table, place at a clear green preview. Verify exact material deduction and visible table. An unobstructed camera direction near the spawn works well; rotate to avoid loot.
2. Select wall, barricade and shelter near the table. Check costs, preview rotation, invalid red previews and no spending for blocked/overlap/insufficient/far-from-table placements. Gather more materials along other spawn routes as needed; keep one wood for repair.
3. Built walls/barricades stop player movement; shelter has open entrance and a roof visible from outside. Walk inside and out; check camera. A wall blocks pickup and weapon targeting through it.
4. Lure a Walker or Runner to the other side of a wall on a clear line between zombie and survivor. Health bar drops on zombie attacks while wall protects you. Let a structure break and confirm collision disappears. Avoid static walls between zombie and player, which stop pursuit.
5. Repair damaged structure within reach with 1 wood, verify health increases by at most 35 and inventory drops by one. Full-health, missing-material and out-of-reach cases cannot spend materials.
6. Two browser clients join one room, see the same structures and damage, use the same station, and can repair each other's builds. Builder alone pays. Overlapping attempts cannot double spend. Another room starts with no structures.
7. Verify day/night, enemy waves, survival, movement, loot, inventory, combat, death restrictions and lobby still work. Test responsive HUD, focus and cancellation; no unexpected console errors.
8. Stop accelerated servers if used. Start normal game server; `npm run build` then `npm run preview`. Check the browser production preview and /health (phase 7).

Proceed to PR #7 only after all automated checks and manual acceptance pass. Next: Phase 08 — Survivor recruitment.
