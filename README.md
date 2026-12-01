# DeaDzie

Cooperative browser-based low-poly 3D zombie survival game. Start with nothing, scavenge in daylight, defend at night, and survive 100 days together.

**Current milestone: Phase 02 — multiplayer foundation (acceptance pending).** No zombies, loot, or survival simulation yet.

## Local setup

Node.js 24 recommended (22.12+ supported). From repository root, run `npm install` once when applying this update, then `npm ci` and `npm run verify`. The lockfile must be committed. After verification, open two terminals:

```sh
npm run dev:server
```

```sh
npm run dev
```

Open http://127.0.0.1:5173 in two tabs/windows. Create a private room, then join using its case-sensitive code. Offline practice does not require the server. Health: http://127.0.0.1:5173/health. Production test: stop Vite dev, `npm run build` and `npm run preview` (leave the game server running).

WASD/arrows move; Shift sprints; Q/E or mouse drag orbits camera; click the scene to focus. R/reset only works in offline practice. Four players maximum. Rooms are ephemeral, local-only by default, without authentication or public deployment. WebGL 2 required.

## Documentation

- [Roadmap](docs/ROADMAP.md)
- [Game design](docs/GAME_DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Progress](docs/PROGRESS.md)
- [Testing](docs/TESTING.md)
- [Asset licenses](docs/ASSET_LICENSES.md)
- [Phase 01](docs/PHASE_01.md)
- [Phase 02 handoff and acceptance](docs/PHASE_02.md)
