# Phase 08 — Survivor recruitment

Baseline: PR #7 merge `c89382a75e5a562ee195152ba6b22951fce1468b`. Apply the ZIP on `feat/phase-08-survivor-recruitment` over the merged repository. Keep the existing lockfile, package manifests, .git and unmodified files. No new dependencies.

Four NPC survivors (Mara, Theo, Rin and Jules) wait at safe outdoor positions around Greyhaven. Gold NPC names indicate unrecruited survivors; green indicates recruited survivors. Approach within 2.5 meters and clear line of sight, then click Recruit in the Survivor panel below the scene. Each player may control up to two living NPCs. Only the recruiting player can command or equip their own NPCs. Commands can be issued remotely within the room: Follow moves toward the owner while respecting obstacles and fights nearby zombies; Stay holds position and does not attack; Defend holds position and automatically attacks visible zombies in weapon range. NPCs start with fists, 100 HP and no ammo. Give a bat, pipe or shotgun to an unarmed NPC from the owner's inventory within 2.5 meters and clear line of sight; give shells one at a time to a shotgun-equipped NPC (eight maximum). Each shot spends a shell. Transfers are one-way for now; dropping or retrieving NPC equipment is deferred. If the transferred weapon was the player's last equipped copy, their equipment returns to fists.

Recruitment is voluntary (no combat rescue prerequisite). Waiting NPCs are ignored by zombies until recruited; recruited NPCs take zombie damage and can die. Dead NPCs cannot be recruited or commanded, and do not respawn. On owner death or disconnect, living NPCs revert to waiting with their equipment retained; other players may recruit them. No friendly fire, hunger/thirst for NPCs, healing, navmesh, or persistence yet. NPCs are not physical obstacles to players, but living NPCs block construction placement. Follow is direct steering and may stall behind buildings; use doorways or lead them around obstacles. NPC kills count separately from player kills. Four initial NPCs, 2.5-meter range, two recruits per player and eight shell capacity are provisional.

## Verification and launch

Stop both servers; run `npm ci && npm run verify && npm audit`. Launch `npm run dev:server` and `npm run dev` in separate terminals. Open http://127.0.0.1:5173. Offline practice is supported. Optional accelerated night: `DEADZIE_DAY_SECONDS=30 DEADZIE_NIGHT_SECONDS=20 npm run dev:server` and `VITE_DAY_SECONDS=30 VITE_NIGHT_SECONDS=20 npm run dev`.

Authoring checks: 112/112 foundation and simulation tests, strict shared TypeScript checking, client transpilation syntax, and server/network-test JavaScript syntax passed. Registry DNS failed (EAI_AGAIN), so full dependency-based client typecheck, build, four real WebSocket tests, browser acceptance and audit are pending on the local machine. Expected total: 116 automated tests.

## Manual acceptance

1. Offline practice shows four waiting NPCs with names, health and distances. Recruit is disabled until within 2.5 meters with clear line of sight.
2. Recruit a survivor and see them follow. Stay and Defend hold position; Follow resumes movement and respects walls. Recruit a second; third is rejected.
3. Collect a bat or pipe and give it to your nearby unarmed NPC. One item leaves your inventory, held equipment updates, and a second weapon transfer is rejected.
4. Recruit an unarmed NPC, give a shotgun and shells, check the ammo limit and that shots consume one shell. Empty ammo prevents firing. NPCs only fight zombies, not teammates.
5. Let a recruited NPC encounter zombies: health decreases, a dead NPC cannot act or be recruited. Defend attacks in range; Stay does not attack. Owner death releases surviving recruits.
6. Two clients share NPC state. A second client cannot recruit a claimed NPC or command/equip someone else's NPC. Leaving releases ownership. Separate rooms remain isolated.
7. Existing building, loot, movement, inventory, survival, combat, day/night and lobby features still work. Building over a living NPC is rejected.
8. Stop Vite dev, run `npm run build` and `npm run preview`. Normal production preview works, HUD remains usable when resized, and `/health` reports phase 8.

Next: Phase 09 — Survival campaign, including the three-day prototype objective, victory/defeat, and world reset foundations for 100 days.
