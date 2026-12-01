# DeaDzie

Cooperative browser-based low-poly 3D zombie survival game. Start with nothing, scavenge in daylight, defend at night, and survive 100 days together.

**Current milestone: Phase 01 — local playable 3D foundation (acceptance pending).** Multiplayer begins in Phase 02. This build contains no zombies, loot or survival simulation yet.

## Local setup

Use Node.js 24 LTS (22.12+ supported by the tooling), npm and Git. From the repository root, after the initial dependency lockfile has been generated:

```bash
npm ci
npm run verify
npm run dev
```

When applying the Phase 01 update for the first time, run `npm install` before `npm ci` to regenerate the lockfile for the new dependencies. Open http://127.0.0.1:5173 and click the scene. The local health check is http://127.0.0.1:5173/health. Stop the server with Ctrl+C. For a production build test, run `npm run build` then `npm run preview` (stop the dev server first). If port 5173 is occupied, stop the other server or run `npm run dev -- --port 5174` and open that port. Desktop WebGL 2 support required. No database, cloud credentials or paid services are needed.

## Controls

WASD / arrows: move. Shift: sprint. Q/E or mouse drag: orbit camera. R / Reset position: return to fixed safe spawn. Click scene to focus; losing focus clears input. Buildings are solid placeholders, not explorable interiors. The browser HUD reports movement and an empty inventory placeholder.

## Documentation

- [Roadmap and workflow](docs/ROADMAP.md)
- [Game design](docs/GAME_DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Progress](docs/PROGRESS.md)
- [Testing](docs/TESTING.md)
- [Asset licenses](docs/ASSET_LICENSES.md)
- [Phase 01 handoff and acceptance](docs/PHASE_01.md)
