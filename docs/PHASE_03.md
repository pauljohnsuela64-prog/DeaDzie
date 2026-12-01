# Phase 03 — World and looting

Apply this overlay to the merged Phase 02 repository. No package changes; retain the working package-lock.json and all package manifests from main. Node 24 recommended. Run `npm ci && npm run verify && npm audit` with both servers stopped. Start `npm run dev:server` and `npm run dev` in separate terminals. Open http://127.0.0.1:5173. Test two or more browser windows. Phase 03 health is `/health` with phase: 3.

## Manual acceptance

1. Offline practice loads, starts empty, and reports Phase 03. Walk through each house's open south-facing entrance and back out; walls and obstacles remain solid. Roofless buildings are deliberate cutaways.
2. Glowing markers appear inside buildings and near spawn routes. Walk close to a marker and press F with the scene focused; pickup prompt identifies the item. A new world randomizes cache positions and item types.
3. Inventory begins empty, stacks duplicate item types and counts up to 12 units. At full capacity no new item can be collected; dropping a unit frees space. Inventory buttons drop a single unit at the player's feet; F can pick it up again.
4. Create a room and join with another browser. Both see the same initial loot, and both start with empty inventories. Move together to one cache; try F in both windows; exactly one inventory gains one item and it disappears for both players.
5. Drop an item from one player's inventory; the other player can collect it. Inventories remain separate and room state is authoritative. A separate room has independent loot. Leaving discards that player's inventory until persistence is implemented.
6. Check movement, sprint, camera orbit, remote animation, and wall collision inside and outside buildings. Q/E or drag rotates, R resets offline position only. No collection through walls or from far away (covered by automated tests).
7. Check the lobby, room code, roster, four-player limit and disconnect handling still work. Resize the viewport; inventory remains readable, clicking Drop returns focus to the scene.
8. Stop Vite dev (keep server running), run `npm run build` then `npm run preview`; repeat one online pickup and drop. Verify `/health` returns phase 3; no unexpected console errors.

## Scope

8 collectible item types: bread, water, bat, pipe, shotgun, wood, stone, scrap metal. No food consumption, weapon equipment or combat, crafting, loot respawn, persistence or account authentication yet. 12-unit capacity is a prototype balancing choice. 18 caches per room; all pickups/drops are server validated. Offline uses the same loot rules. The game remains local-only by default.
