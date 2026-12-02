# Phase 11 — Playable prototype and optimization

Baseline: previously delivered Phase 10 source; PR #10 and CI success user-confirmed, independent GitHub verification returned 404. Overlay this package on the synchronized main branch. No dependency or save-schema changes.

## Changes
- Auto, Low, Balanced and High graphics presets. Resolution caps 0.75/1/1.5 device pixel ratio, Low disables shadows and animated loot, shorter distance fog. Auto starts Balanced; three slow one-second windows below 38 FPS lower quality, eight fast windows at 58 FPS or above raise it. Manual presets never adapt. Settings are separate from campaign checkpoints.
- Renderer and multiplayer SDK load only when entering the game / connecting. Lobby has loading and connection feedback; pending renderer loads are cancelled logically on exit. Repeated box geometries are shared and disposed once, camera scratch vectors reused. Hidden tabs suspend rendering, clear controls and reset FPS sampling; online simulation continues on the server, offline simulation pauses.
- Offline simulation advances at 50 ms steps, catches up by at most 100 ms per render and refreshes snapshots only when stepping. HUD refresh remains 10 Hz; incoming network snapshots no longer trigger additional React renders. Protocol and authoritative server ticks unchanged.
- Inventory, combat and build panels below the game scene; inventory filtering, visible focus control, responsive layouts, reduced decorative motion. Phase 10 saves remain version 1.

## Verification
Stop both servers. Run `npm ci && npm run verify && npm audit`. Expected 154 foundation/simulation and six WebSocket tests (160 total), subject to local verification. Run `npm run dev:server` and `npm run dev`. Production: stop Vite dev, run `npm run build` and `npm run preview`, keeping server running. Health: `/health` on port 5173.

## Manual acceptance
1. Lobby loads; enter offline practice, observe loading feedback. Exit during loading and re-enter; no orphan canvas or extra game loop.
2. Switch Low, Balanced, High and Auto during play; display updates, shadows and fog change without resetting the world. Reload and verify the preset persists independently of saves.
3. Test Auto under sustained low FPS and recovery. Verify manual settings do not adapt. Record FPS and draw calls in the same location and conditions for each preset; no claimed hardware benchmark until measured.
4. Hide/restore a browser tab, including while moving; no stuck input, giant simulation jump or false auto downgrade. Online teammates continue while offline pauses.
5. Check inventory filters, equipment, food, construction and recruitment at desktop and narrow viewport. Keyboard focus indicators and Focus game work; browser reduced-motion preference suppresses decorative loot motion.
6. Verify normal movement, combat, day/night, campaign victory/defeat, construction and recruitment still behave as Phase 10. Compare game-clock progress across graphics presets.
7. Resume an existing Phase 10 offline save and multiplayer checkpoint; verify inventory, vitals, achievements, structures and NPCs. Test two clients and server restart. Use a backup, not your only save.
8. Production preview, health phase 11, lazy chunks in network panel, no unexpected console errors. Run full automated verification and audit before publication.

## Limits
No GPU/FPS improvement or bundle-size result is claimed without measurements on the user's hardware. Long-frame offline catch-up remains bounded; very slow frames can slow offline simulation. No server network protocol change; no new content, permanent cloud storage or gameplay balance changes. The 100-day difficulty balance still needs playtesting. No release tag until acceptance and CI pass.
