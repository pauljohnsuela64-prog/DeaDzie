# Phase 05 — Combat and zombies

Baseline: PR #4 merge `1e0a3dcd1483f34eb4ae8497070e04a2017e3351`. Overlay these complete changed/new files on a clean feature branch. No dependency or lockfile changes. Node 24 recommended. Stop all servers before `npm ci && npm run verify && npm audit`.

## Gameplay

Each room or practice world contains six fixed initial enemies: four Walkers and two Runners. They stand still for the first 12 simulated seconds of the world (not per player), then detect the nearest living visible player. They approach with shared collision rules and attack within reach. Walls block sight and attacks. No navigation around corners yet; enemies lose sight and wait until they see a player again. Dead enemies disappear permanently until a new world is created. The existing survival stats still apply.

The inventory starts empty. F collects nearby loot. Each world guarantees one bat, one pipe, one shotgun and at least two individual shell caches among the ten indoor caches; other indoor items are randomized. Eight outdoor food/water caches remain. Shells use the existing 12-unit inventory capacity. Equip weapons through inventory buttons; Fists switches to unarmed. Dropping the last equipped weapon automatically switches to fists. Space or Attack attempts a hit on the nearest visible zombie in range (no aiming required). Cooldown applies even on a miss. Shotgun consumes one shell per accepted shot, including misses. No ammo means no shot. The kill count credits the finishing blow. No PvP.

| Weapon | Damage | Range (game units) | Cooldown (seconds) |
| --- | ---: | ---: | ---: |
| Fists | 12 | 1.7 | 0.55 |
| Bat | 28 | 2.2 | 0.75 |
| Pipe | 24 | 2 | 0.65 |
| Shotgun | 65 | 10 | 1.2 |

Walker: 50 HP, speed 1.55, 8 contact damage, 1.35 second attack interval, detection 10 units. Runner: 65 HP, speed 3.2, 12 contact damage, 1 second attack interval, detection 13 units. These values are provisional gameplay balance, not realistic weapon specifications.

## Manual acceptance (8 checks)

1. Offline practice starts with empty inventory and fists; six zombies appear, preparation timer counts down, and both zombie types are distinguishable.
2. After preparation, approach an enemy. Walkers and Runners pursue visible living players; runners move faster. Walls block detection and strikes. Contact damage has a cooldown.
3. Press Space in range. Enemy health decreases; rapid repeated attacks are bounded by cooldown. Kill an enemy; its model disappears and the kill counter increments once.
4. Find a bat or pipe indoors, equip it, observe held equipment and increased damage. Drop the final equipped weapon and verify fists are restored.
5. Find shotgun and shells indoors. Equip, fire and check one shell is consumed per shot (including a miss). No shells prevents shooting. Switch weapons and confirm cooldown cannot be bypassed.
6. Create a room and join in a second browser. Both players see the same enemies and their movement, attacks, deaths and equipment; kills are credited once and other players cannot be damaged by attacks. Separate rooms remain independent.
7. Allow a zombie to kill one player. Dead player cannot move, equip, attack or use items; other player can continue. Lobby, loot, vitals, movement, sprint, camera, and collision regression checks still work.
8. Test focus, resizing, browser console, production preview and `/health` (phase 5). Check that online combat works in production preview with server running.

## Verification

Run `npm ci && npm run verify && npm audit`. Expect 72 foundation/simulation tests and one WebSocket integration test. The npm registry is unavailable in the authoring environment, so complete client typecheck, build, SDK test and audit need local confirmation. Start server (`npm run dev:server`) and client (`npm run dev`) separately. For production preview stop client only, run `npm run build && npm run preview`.

## Deferred

Full pathfinding, wandering, noise attraction, infection, advanced enemy tiers, respawns and hordes, day/night difficulty, weapon durability, detailed combat animation, aiming, medical supplies and persistence are not implemented. Six enemies are a limited initial encounter, not the 100-day campaign. Phase 06 adds the day/night system. No additional packages or external assets.
