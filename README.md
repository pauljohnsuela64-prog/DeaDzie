# DeaDzie

Cooperative browser-based low-poly 3D zombie survival game. Start with nothing, scavenge in daylight, defend at night, and survive 100 days together.

**Current milestone: Phase 0 — project foundation (not gameplay).**

## Local setup (Windows PowerShell)

Use Node.js 24 LTS (22 also supported by this starter), npm and Git. From the repository root:

```powershell
npm ci
npm run verify
npm run dev
```

Open http://127.0.0.1:5173 and http://127.0.0.1:5173/health. Stop with Ctrl+C. If PowerShell blocks npm.ps1, use `npm.cmd` in place of `npm`. If the port is occupied, use `$env:PORT = '5174'; npm run dev` and open port 5174.

The Phase 0 preview uses Node built-ins only. It is not a production game server. The static build goes to `dist/`. Phase 1 replaces this temporary preview with the TypeScript/Vite/React/Three.js client; actual multiplayer arrives in Phase 2. No cloud accounts, secrets or paid services needed now.

## Documentation

- [Roadmap and workflow](docs/ROADMAP.md)
- [Game design](docs/GAME_DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Progress](docs/PROGRESS.md)
- [Testing](docs/TESTING.md)
- [Asset licenses](docs/ASSET_LICENSES.md)
