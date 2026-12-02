# Phase 09 — Survival campaign

Baseline: merged PR #8, commit `770b359530130ecb62749ef9bf0a8e646cce0f0a`, CI run 46842509899 successful. This update is not yet accepted or published.

## Apply and verify

Stop both servers. Switch to `main`, pull, create `feat/phase-09-survival-campaign`, then extract the ZIP over the repository root. Keep existing package manifests, lockfile, .git and all unchanged files. No new dependencies. Run `npm ci && npm run verify && npm audit`. Expected 129 foundation/simulation tests, five real WebSocket tests, successful typecheck/build and audit. Authoring verified 129 tests and shared strict TypeScript; client/server syntax passed. Full dependency-based verification is pending because registry DNS failed.

## Campaign rules

- Three days by default (420s daylight + 180s night per day), configurable from 1 to 100 days. Each completed night counts one day. Time advances with players present; offline time pauses when rendering is suspended.
- The final dawn wins only if at least one connected player is alive; all-dead takes precedence. Dead players spectate and cannot mutate gameplay. Disconnecting is not counted as a kill; if no living member remains and dead members are present, defeat occurs. Empty rooms still close as before.
- Victory freezes gameplay and shows the temporary `N-Day Survivor` achievement for living connected winners. A connected winner can start a new run. If all winners leave, any remaining member can restart. Defeat shows results for eight simulation seconds, then resets automatically.
- A new run retains connected IDs and names but resets clock, vitals, loot, inventories, structures, NPCs, zombies and statistics. Joining finished runs is rejected until reset. Active runs still allow new/rejoining players; persistent identity and anti-rejoin rules are deferred.
- Each additional day increases nighttime detection and damage by 10% of the existing nighttime multiplier up to 2x; the additional speed multiplier is capped at 1.25x. Wave size grows from six to at most twelve (safe available locations permitting). Daytime base enemy stats remain unchanged.
- Vacant original food/water/shell caches replenish after 60 simulation seconds; dawn replenishes all vacant original caches. Refill skips blocked or occupied slots and is capped at 160 ground items. Dropped items are not deleted. No passive healing or persistent rewards yet.
- Team stats count all zombie kills (players and NPCs), distinct NPCs rescued and successful construction actions across the run.

## Launch modes (Git Bash)

Normal server: `npm run dev:server`; normal client: `npm run dev`. Open http://127.0.0.1:5173.

Quick victory and restart test (run these in separate terminals):

```sh
DEADZIE_DAY_SECONDS=2 DEADZIE_NIGHT_SECONDS=1 DEADZIE_CAMPAIGN_DAYS=3 npm run dev:server
VITE_DAY_SECONDS=2 VITE_NIGHT_SECONDS=1 VITE_CAMPAIGN_DAYS=3 npm run dev
```

A three-day run takes nine simulation seconds, within the existing 12-second zombie grace period. For multiplayer, join both clients promptly; for a longer manual test use 10s day/5s night. Server configuration controls online rooms and Vite configuration controls offline only.

Original goal (normal ten-minute cycle):

```sh
DEADZIE_CAMPAIGN_DAYS=100 npm run dev:server
VITE_CAMPAIGN_DAYS=100 npm run dev
```

100 days is 16h 40m of simulation. Persistence and full-length balance are not yet implemented; do not rely on leaving the game running across sessions.

## Manual acceptance (8 checks)

1. Normal offline mode shows run 1, three-day goal, 0/3 nights, empty inventory, existing movement and controls; default clock remains 7m/3m.
2. Accelerated three-day offline run advances at dawn and wins after exactly three nights; verify title, frozen clock/actions, restart and fresh run 2.
3. Normal run: let zombies kill your character or wait without water. Verify defeat screen, eight-second countdown, automatic reset, fresh vitals/inventory and run counter.
4. Two clients join normal room; one dies while the other stays alive. Dead client cannot move, attack, collect, build or recruit, but the team continues. If last living player dies, both reset together.
5. Accelerated multiplayer: join before final dawn; both clients see same results and achievement, restart from a winner and verify retained room code/roster and clean world; another room is unaffected.
6. Collect bread/water and observe replacement after 60 simulation seconds or dawn. Collect material cache and verify dawn refill. Check no duplication of occupied cache locations and no inventory changes without pickup.
7. Observe increasing night difficulty and safe wave cap; check all previous construction, NPC, survival, combat, movement and inventory features still work. Use 100-day configuration to confirm the goal displays correctly; do not need to manually play all 100 days.
8. Normal production preview (`npm run build && npm run preview`), resizing, HUD, lobby, focus and disconnect behavior work. `/health` returns phase 9. No unexpected console errors.

After acceptance, update only the Phase 09 section of PROGRESS.md, then manually commit, push, open PR #9, verify CI and squash-merge. Phase 10 is world persistence.
