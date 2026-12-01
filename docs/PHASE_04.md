# Phase 04 — Survival mechanics

Apply this overlay to merged Phase 03 (`7a978ec5b515af2553ea1a76b8c55790acdcaf7e`). No dependency or lockfile changes. Stop both dev processes, run `npm ci && npm run verify && npm audit`, then launch `npm run dev:server` and `npm run dev` separately. Open http://127.0.0.1:5173. `/health` returns phase 4.

## Rules (prototype tuning)

- All four stats start at 100. Hunger drains 0.2/s and thirst 0.3/s in active simulation. From full, hunger reaches zero after 8m20s, thirst after about 5m33s. At zero, health drains at 3/s for hunger and 5/s for thirst (additive).
- Moving while sprinting drains stamina at 18/s; walking or standing restores 12/s. Exhaustion prevents sprinting until stamina reaches 25. Walking is still possible. No drain if sprint is held but the character is not moving.
- Bread restores up to 35 hunger; water restores up to 45 thirst. Use the Eat or Drink button. No item is spent if the corresponding stat is full, the player is dead, or the item is absent. No passive health regeneration or healing item yet.
- All eight outdoor spawn-route caches are bread/water (four of each), in randomized reachable positions. Ten indoor caches retain randomized item types. No loot respawn yet.
- At zero health, movement, pickup/drop and consumption stop. Offline reset only relocates a living player and retains inventory and stats. Leave and start fresh to restart practice. Online dead players remain in their room until leaving; other survivors continue. Full campaign defeat/reward/reset arrives in Phase 09. Disconnect currently discards character state.
- Server simulation remains authoritative; clients send item IDs/types and movement intent, not vitals. Offline practice uses the same shared survival and loot rules. Offline time follows active frames, online time follows server ticks, both cap catch-up after stalls. No persistent data or public deployment yet.

## Manual acceptance

1. Offline practice opens in Phase 04, all four vitals start at 100 (needs begin decreasing immediately), inventory empty. Health endpoint reports phase 4.
2. Wait 10–20 seconds in focus; hunger/thirst decrease and health remains 100. Stamina remains full while idle.
3. Sprint in a clear area for about six seconds; stamina falls, sprint ceases at zero, walking still works. Release Shift and recover. Sprinting against a wall or standing still does not drain stamina.
4. Pick up bread and water along outdoor paths. Eat/drink from the inventory after the associated stat decreases. Corresponding stat increases and one unit disappears; other stats are unchanged apart from normal decay. Drop/recollect items still works.
5. Create a room, join in a second window. Confirm both players have independent stats; one player's consumption does not refill the other. Observe other player movement and sprinting; pickup/drop and room isolation still work.
6. In a fresh solo world, do not drink and keep the tab active for about six minutes. Verify dehydration warning, health depletion, death screen and disabled movement/item actions. Reset cannot bypass death; return to menu and start a new practice world to regain full stats. Automated tests cover starvation too.
7. Confirm camera, open doorways, movement, lobby, room capacity, connection-loss handling, and HUD resizing; no unexpected console errors. Inventory controls restore game focus after use.
8. Stop client dev only, build and run preview; repeat online pickup/consume and check `/health` reports phase 4. No unexpected console errors.

Run all automated verification and manual acceptance before publishing. Vite chunk warning is a known performance item, not a failing build. No new packages; preserve the exact working lockfile.
