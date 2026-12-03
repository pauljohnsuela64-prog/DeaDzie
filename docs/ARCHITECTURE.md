# Architecture

Local-first npm workspaces. `apps/client` renders the world and UI; `apps/server` will own game simulation; `packages/shared` will hold shared contracts and rules. Phase 0 has a dependency-free static preview and health route in `scripts/preview.mjs`, not gameplay or multiplayer. Workspace packages reserve boundaries only.

Phase 1: TypeScript, Vite, React, Three.js; verify and lock compatible packages on the development machine. Phase 2: Node.js and Colyseus, authoritative room simulation; clients send validated intents, not authoritative health/inventory/damage. Separate rendering and simulation, fixed tick, bounded entities, interpolation. Physics library only when needed. Persistence in Phase 10, with versioned saves and rewards separated from world resets.

Cloudflare Pages, Render, Neon are deployment candidates; assess live pricing, WebSocket support, security and capacity before deployment. No database or authentication required for Phase 0. Never commit secrets. Room access and identity must be designed before public release. See [roadmap](ROADMAP.md).

Phase 02 implementation: `apps/server/src/index.mjs` runs Colyseus private rooms; `packages/shared/src/multiplayer.ts` implements authoritative movement and spawn rules. Clients send intent at 20 Hz and consume full room snapshots. Remote avatars interpolate positions; local authoritative snapshots are rendered without prediction. Vite client and game server are separate processes. Room codes are capability-like invitations, not authentication. Room state is in-memory only. See [Phase 02](PHASE_02.md).

Phase 03: `world.ts` generates collision wall segments from building footprints; render and simulation share that geometry. `loot.ts` owns the item catalog, randomized placement, capacity, line-of-travel reachability, atomic pickup/drop and copy-safe inventory snapshots. `World` uses a per-room `LootState`; the server accepts item ID / item type intents and resolves player identity from the socket. Each client receives shared ground loot and only its own inventory in a 20 Hz world snapshot. Inventory items are conserved by pickup/drop, but discarded on disconnect until persistence. No new npm dependencies. See [Phase 03](PHASE_03.md).

Phase 04: `survival.ts` supplies shared pure step and consumable rules. Each `World` player owns a copy of vitals, with movement and item mutation blocked on death; `consume` validates need and inventory before applying the effect synchronously. Snapshots copy vitals, and server routes resolve identity from session ID. Offline practice uses the same step and loot consumption functions. No new dependencies or persistent state. See [Phase 04](PHASE_04.md).

Phase 05: `combat.ts` owns shared zombie simulation, line-of-sight tests, weapon validation, cooldowns, damage and kills. Each World owns a separate CombatState. Only the server can mutate online combat state; incoming equip IDs are ownership-validated and attack messages accept no target/damage payload. The server selects the nearest visible enemy in range; weapons do not hit players. Shell spending uses the private inventory. Snapshots carry copied zombie state and player equipment/cooldown/kill count. Offline uses identical rules. Simple direct pursuit stops when line of sight is lost; no route finding or respawns yet. See [Phase 05](PHASE_05.md).

## Phase 06 — world time

`packages/shared/src/clock.ts` provides a bounded deterministic world clock and a pure daylight factor. Each `World` owns its clock and combat state, broadcasts the clock through `WorldView`, and applies the day/night transition before combat ticks. Offline practice uses the same shared classes. `CombatState.setNight` issues a bounded reinforcement wave once per night and removes surviving reinforcements at dawn. Client rendering derives light/fog and HUD from authoritative snapshots in multiplayer. Server environment selects durations; Vite settings apply only to offline practice. No client clock messages, persistence or new dependencies.

## Phase 07 construction

`construction.ts` defines immutable recipe specifications, half-meter placement coordinates, 90-degree rotation, shared validation, bounded structures, collision pieces, and repair rules. `World.build` and `World.repair` authorize living players and use `LootState.spendMany` for atomic costs. Clients send only recipe/position/rotation or a structure ID; health, costs and IDs are server-controlled. The room broadcasts structure snapshots and sends a private build-result message. Offline uses the same construction class. Dynamic obstacles are included in player movement, loot reachability, zombie movement, night spawn safety and attack visibility. Zombies with a living target obscured by a construction piece attack the first reachable blocking piece with their regular cooldown and night modifiers. Destroyed pieces are removed immediately. The shelter has three walls and a visual roof hidden near the player, no vertical physics. No persistent structures or advanced navigation yet.

## Phase 08 survivor recruitment

`recruits.ts` owns NPC identity, placement, ownership, orders, equipment, shells, health and movement. Each world has its own RecruitState; World resolves all online actions using the server-assigned room session ID (not a caller-supplied owner). Recruit and transfer require line of sight and a 2.5-meter range; commands require ownership. Transfers synchronously spend one owned inventory item; the server clears player equipment if the last copy was transferred. Follow/defend use the shared CombatState for range, cooldown, damage and kill attribution; recruited NPCs enter the combat target list and can receive zombie damage. Unowned NPCs are noncombatants. NPC snapshots are copied; living NPCs block construction footprints. Owner death/disconnect releases NPCs without cloning equipment. Offline practice uses the same shared rules. No persistence, advanced pathfinding, NPC needs or equipment retrieval yet.

## Phase 09 survival campaign

`campaign.ts` owns the bounded target, lifecycle, immutable snapshots, unique rescues, accepted builds, total kills and surviving winner IDs. `World` advances time only with connected players and is the sole owner of online state. A campaign wins at dawn after the target number of nights, provided a player survives the final tick; defeat takes precedence if no living players remain. Terminal gameplay intents are rejected. Victory can be restarted by a connected winner (or a remaining room member if all winners disconnect); defeat automatically starts a fresh run after eight simulated seconds. Run numbers distinguish resets; all gameplay subsystems, input state, bags, stats and scene models are rebuilt, while room membership and names remain. `local.ts` adapts an in-process World to the client session contract at 20 Hz. No client-provided campaign progress, reward or health is trusted online. Combat tracks total kills, scales nighttime aggression and caps waves at 12; loot retains initial cache coordinates and refills vacant, unblocked locations at regular intervals and dawn. Refill operations are capped at 160 ground items. No persistent campaign rewards, database or reconnect identity yet.

## Phase 10 — Persistence

See [Phase 10](PHASE_10.md) for storage paths, resume credentials, validation, testing and limitations. Existing dependencies and lockfile are unchanged.

## Phase 11

The renderer is loaded asynchronously, as is the multiplayer client SDK on connection. Graphics preferences are independent of world checkpoint schema. Shared box geometry lifetime is scoped to the renderer; dynamic models reuse geometry. HUD rendering is sampled at 10 Hz. The offline adapter runs 50 ms simulation steps and reports whether it advanced; visible rendering does not change server simulation.

## Phase 12 — Content expansion

See [Phase 12](PHASE_12.md) for expanded content, save compatibility, verification and acceptance criteria. The server retains authority over damage, inventories and construction; no new dependencies or message types.

## Phase 13 release candidate

The game still uses one Colyseus process, shared authoritative simulation, per-world JSON checkpoints and browser-local credentials. New per-connection token buckets bound input/action handler calls; server output snapshots retain their normal cadence. A 16-room cap and 128-primary-save cap are provisional limits. Previous valid checkpoints are atomically retained separately, with manual recovery only while the server is stopped. The optional Caddy gateway serves built client assets and proxies matchmaking/WebSocket traffic to the loopback game service. It does not provide authentication; trusted testers only. See [deployment](DEPLOYMENT.md).
