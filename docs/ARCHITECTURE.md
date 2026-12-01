# Architecture

Local-first npm workspaces. `apps/client` renders the world and UI; `apps/server` will own game simulation; `packages/shared` will hold shared contracts and rules. Phase 0 has a dependency-free static preview and health route in `scripts/preview.mjs`, not gameplay or multiplayer. Workspace packages reserve boundaries only.

Phase 1: TypeScript, Vite, React, Three.js; verify and lock compatible packages on the development machine. Phase 2: Node.js and Colyseus, authoritative room simulation; clients send validated intents, not authoritative health/inventory/damage. Separate rendering and simulation, fixed tick, bounded entities, interpolation. Physics library only when needed. Persistence in Phase 10, with versioned saves and rewards separated from world resets.

Cloudflare Pages, Render, Neon are deployment candidates; assess live pricing, WebSocket support, security and capacity before deployment. No database or authentication required for Phase 0. Never commit secrets. Room access and identity must be designed before public release. See [roadmap](ROADMAP.md).

Phase 02 implementation: `apps/server/src/index.mjs` runs Colyseus private rooms; `packages/shared/src/multiplayer.ts` implements authoritative movement and spawn rules. Clients send intent at 20 Hz and consume full room snapshots. Remote avatars interpolate positions; local authoritative snapshots are rendered without prediction. Vite client and game server are separate processes. Room codes are capability-like invitations, not authentication. Room state is in-memory only. See [Phase 02](PHASE_02.md).
