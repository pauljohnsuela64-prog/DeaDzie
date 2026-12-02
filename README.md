# DeaDzie

Cooperative browser-based low-poly 3D zombie survival game. Start with nothing, scavenge in daylight, defend at night, and survive 100 days together.

**Current milestone: Phase 12 — content expansion (acceptance pending).** Explore, loot, manage survival needs and fight Walkers and Runners with friends.

## Local setup

Node.js 24 recommended (22.12+ supported). From repository root, run `npm ci` and `npm run verify` using the existing merged lockfile. Phase 12 does not change dependencies. After verification, open two terminals:

```sh
npm run dev:server
```

```sh
npm run dev
```

Open http://127.0.0.1:5173 in two tabs/windows. Create a private room, then join using its case-sensitive code. Offline practice does not require the server. Health: http://127.0.0.1:5173/health. Production test: stop Vite dev, `npm run build` and `npm run preview` (leave the game server running).

WASD/arrows move; Shift sprints; Q/E or mouse drag orbits camera; click the scene to focus. F picks up the nearest reachable loot; use Drop in the inventory to drop one unit. Use Eat or Drink for bread or water. Equip a collected weapon, press Space (or Attack) to strike the nearest visible zombie within range; shotgun shots consume shells. R/reset only relocates a living offline character and keeps inventory and vitals. Dead players spectate while teammates survive. If all players die, the room resets after eight seconds. Victory freezes gameplay until an eligible member starts a new run. Four players maximum. Rooms are local-only by default; versioned checkpoints and private resume credentials support restoration. Public deployment and account authentication are not implemented. WebGL 2 required.

Select a construction recipe, rotate the preview with T and build with B. Place a crafting table first, then build walls, barricades and a shelter near it. Repair damaged structures with wood.

Approach one of four named NPCs within 2.5 meters and use the Survivor panel below the scene to recruit, command or transfer weapons and shells. Follow accompanies you, Stay holds position without attacking, and Defend attacks nearby zombies.

Daylight lasts 7 minutes; night lasts 3 minutes. Night introduces extra zombies and stronger aggression; dawn advances the day count. For accelerated local testing see [Phase 06](docs/PHASE_06.md).

## Campaign

Default: three completed day/night cycles (30 simulation minutes). The server accepts `DEADZIE_CAMPAIGN_DAYS=100` for the original 100-day goal; `VITE_CAMPAIGN_DAYS=100` selects that goal in offline practice. Night difficulty rises by 10% per day, capped at 2× the base night difficulty; speed scaling is capped separately at 1.25× existing nighttime speed. Safe reinforcement positions limit each wave to at most 12. Food, water and shell caches replenish every 60 simulated seconds when vacant; dawn replenishes all vacant original caches. Victory awards a survivor title to living connected players; team statistics and rewards are now persisted in Phase 10 checkpoints. See [Phase 09](docs/PHASE_09.md) for accelerated testing and restart rules.

## Documentation

- [Roadmap](docs/ROADMAP.md)
- [Game design](docs/GAME_DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Progress](docs/PROGRESS.md)
- [Testing](docs/TESTING.md)
- [Asset licenses](docs/ASSET_LICENSES.md)
- [Phase 01](docs/PHASE_01.md)
- [Phase 02 handoff and acceptance](docs/PHASE_02.md)

- [Phase 03 handoff and acceptance](docs/PHASE_03.md)

- [Phase 04 handoff and acceptance](docs/PHASE_04.md)

- [Phase 05 handoff and acceptance](docs/PHASE_05.md)

- [Phase 06 handoff and acceptance](docs/PHASE_06.md)

- [Phase 07 handoff and acceptance](docs/PHASE_07.md)

- [Phase 08 handoff and acceptance](docs/PHASE_08.md)

- [Phase 09 handoff and acceptance](docs/PHASE_09.md)

## Phase 10 — Persistence

See [Phase 10](docs/PHASE_10.md) for storage paths, resume credentials, validation, testing and limitations. Existing dependencies and lockfile are unchanged.

## Phase 11 — Optimization

Choose Auto, Low, Balanced or High graphics in the game. Inventory and construction controls are below the viewport; use Focus game to return keyboard control to the scene. See [Phase 11](docs/PHASE_11.md) for verification and performance measurement.

## Phase 12 — Content expansion

See [Phase 12](docs/PHASE_12.md) for expanded equipment, consumables, nighttime enemies, supply sites, construction recipes, save compatibility and acceptance testing.
