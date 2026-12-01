
# DeaDzie Development Progress

## Phase 00 — Project planning and setup

Status: Completed and published.

### Completed
- Project roadmap and game design.
- Technical architecture and workspace structure.
- Static website preview.
- Automated tests and GitHub Actions CI.
- Asset licensing documentation.

### Verification
- Automated tests: 6/6 passed.
- Manual acceptance: 6/6 passed.
- GitHub Actions CI: Passed.
- Published to main.

## Phase 01 — 3D game foundation

Status: Locally accepted; publication pending.

### Completed
- React, TypeScript, Vite and Three.js integration.
- Low-poly Greyhaven village.
- Playable third-person character.
- Walking and running animations.
- WASD and arrow-key movement.
- Sprinting and normalized diagonal movement.
- Third-person camera rotation and obstacle avoidance.
- Building, obstacle and map boundary collisions.
- Player HUD and empty inventory placeholder.
- Player position reset.

### Verification
- Dependency installation: Passed.
- Automated tests: 16/16 passed.
- TypeScript checking: Passed.
- Production build: Passed.
- Manual acceptance: 8/8 passed.

### Known limitations
- Single-player environment only.
- Fixed starting position.
- Placeholder low-poly assets.
- No zombies, combat, looting or construction yet.

### Pending
- Pull request review and merge.
- GitHub Actions CI verification.

## Next phase

Phase 02 — Multiplayer foundation.

Planned features:
- Node.js and Colyseus game server.
- Private multiplayer rooms.
- Create and join rooms.
- Randomized player spawning.
- Player movement synchronization.
- Connection and disconnection handling.
- Support for up to four players.
