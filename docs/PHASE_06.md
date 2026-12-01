# Phase 06 — Day and night cycle

Baseline: PR #5 merged to main at `1062eb719b6b7f4c161106d80ffd098ca329c5bf`. Apply this update on `feat/phase-06-day-and-night-cycle`; no dependency or lockfile changes. The ZIP contains complete replacement source files for Phase 06, not a standalone repository.

## Behavior

- Day 1 starts at dawn. Default cycle: 420 seconds of daylight then 180 seconds of night. Day counter increments at dawn. Time advances by bounded simulation ticks rather than wall-clock catch-up.
- Server-owned clock is included in every world snapshot. Clients cannot set online time; separate rooms have separate clocks. Offline uses the same clock and combat rules.
- Sky, fog, ambient and directional light transition smoothly at dawn and dusk. Night visibility is reduced but usable.
- At dusk up to six additional enemies (four runners and two walkers if all positions are safe) spawn at unblocked perimeter locations away from players and existing enemies. A wave is issued once per night. At dawn surviving night reinforcements retreat; daytime enemies stay, and killed daytime enemies do not respawn.
- Night increases detection by 40%, movement speed by 15%, damage by 25% for both tiers. Existing preparation and cooldowns remain active. No new enemy tiers yet.
- HUD displays day number, day/night period, countdown and progress. Offline reset position does not reset time. Full campaign win/loss rules remain Phase 09; loot replenishment and long-run balancing are deferred.

## Configuration and testing

With both servers stopped, `npm ci && npm run verify && npm audit`. Expected 84 foundation/simulation tests and 2 real WebSocket tests (86 total). The authoring environment cannot fetch npm packages; full client type checking, production build, actual network tests and audit must run locally. No lockfile changes expected.

For the standard cycle: `npm run dev:server` in terminal 1 and `npm run dev` in terminal 2. Visit http://127.0.0.1:5173. For quick testing in Git Bash, stop both servers first and use:

```bash
DEADZIE_DAY_SECONDS=30 DEADZIE_NIGHT_SECONDS=20 npm run dev:server
```

```bash
VITE_DAY_SECONDS=30 VITE_NIGHT_SECONDS=20 npm run dev
```

The Vite values affect offline only; online uses server values. Both configurations accept whole seconds 1–3600. Normal commands restore the defaults. The preparation period remains 12 seconds. Build with normal environment before publishing; preview uses whatever cycle settings were compiled into the offline client.

## Manual acceptance (8 checks)

1. Default offline world begins Day 1 daylight and shows a seven-minute countdown; health endpoint reports phase 6.
2. With quick settings, lighting and fog darken gradually at sunset and brighten at dawn; HUD countdown and period change correctly.
3. Night reinforcements appear once per night, favor runners, do not spawn on players; night danger increases. No unlimited spawning.
4. Dawn removes surviving night reinforcements, preserves daytime enemy state and advances day number. Second night spawns a new bounded wave. Offline position reset does not reset clock.
5. Two clients in the same room see synchronized day, period, countdown and enemies; a room created later has an independent clock.
6. Existing weapon, combat, loot, inventory, survival and movement mechanics continue working; walls block attacks. Death and leave handling remain functional.
7. Browser resizing/focus and lobby/room isolation work without unexpected console errors.
8. Normal production build/preview starts, online room connects, and /health reports phase 6.

## Limitations

Night reinforcements retreat rather than persist indefinitely. Prototype values provisional. No 100-day victory/reset, resource replenishment, world saves, sentry guns, base defense or higher tiers until later phases. Offline time pauses when rendering is suspended; server time follows its bounded simulation ticks, not real-world time. Public hosting and performance stress tests deferred.
