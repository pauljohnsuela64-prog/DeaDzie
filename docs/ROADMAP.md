# DeaDzie — Development Roadmap & Workflow

**Status:** Phase 00 accepted and published; Phase 01 implementation delivered, acceptance pending  
**Target:** Browser-based, low-poly 3D cooperative zombie survival game  
**Budget:** No required paid services for local development; public hosting on free tiers is a goal, not a guarantee.  
**Repository:** `DeaDzie` (public portfolio repository)

## 1. Game vision

Players spawn at random safe starting points with an empty inventory. During the day, they explore, collect food, water, weapons and materials, rescue survivors, and build a shelter. At night, more zombies appear and stronger types threaten the group and its defenses. The full campaign lasts 100 in-game days. If all participating players are dead, that run ends and the world resets for the next run. Surviving Day 100 grants a persistent reward. World progress should be resumable across sessions.

### Agreed content and scope

- Food and drinks: burger, pizza, bread, fruits, cola, water, beer.
- Melee: katana, bat, pipe, knife, machete.
- Ranged: AK-47, M4, sniper rifle, shotgun (fictional in-game equipment).
- Deployables: mines, traps.
- Building: crafting table, house, barricades, sentry guns.
- NPC survivors: rescue, recruit, equip with weapons, and command to help defend the group.
- Zombie tiers: walker, runner, brute, mutant, abomination (working names).
- Cooperative PvE, desktop browsers first, third-person camera proposed.

### First playable prototype (v0.1.0)

Small handcrafted map; private rooms for 2–4 players, with solo testing; random safe spawns; bread, water and basic materials; bat, pipe and shotgun; walkers and runners; day/night cycle; basic shelter, barricades and crafting table; one recruitable survivor type; three-day test campaign; basic save/resume. The full 100-day campaign and complete content list are later milestones. Temporary low-poly assets are acceptable. PvP, public matchmaking, mobile support, large maps and voice chat are outside the initial scope.

Suggested test configuration: 7-minute day and 3-minute night; configurable shorter test cycles for development. Death handling proposal: dead players spectate for the current run, with disconnected players treated separately from dead players. Review revival rules before implementing the campaign. Exact rewards, balance, asset choices and final title presentation are subject to playtesting.

## 2. Technical baseline

| Layer | Proposed technology | Responsibility |
|---|---|---|
| Language | TypeScript | Shared contracts, client and server logic |
| Client | Vite, React, Three.js | Menus, HUD, 3D scene, input and rendering |
| Physics | Simple collision initially; Rapier if needed | Collision and movement |
| Server | Node.js, Colyseus | Authoritative multiplayer rooms and simulation |
| Persistence | PostgreSQL, Neon candidate | Versioned saves and persistent rewards |
| Testing | Vitest, Playwright as appropriate | Unit, integration and browser smoke tests |
| Delivery | Git, GitHub, GitHub Actions | Version control, CI and releases |
| Deployment | Cloudflare Pages, Render, Neon candidates | Static client, WebSocket game server, database |

Start local-first, with npm workspaces and a single repository. Keep dependencies minimal and lock versions after verifying compatibility in Phase 0. The browser is not authoritative for health, damage, inventory, loot, construction, world time, NPCs or victory. Clients send validated input/intents; the server simulates and broadcasts authoritative results. Separate rendering from simulation. Use a fixed simulation tick, bounded entity counts and interpolated remote movement; tune by measurement. No authentication/database account needed for initial local phases. Design room access and identity before public deployment; never put secrets in client builds or Git. Avoid exposing private room codes in public logs. Treat disconnects, timeouts and save failures explicitly.

Candidate deployment services must be rechecked against current pricing, WebSocket support, resource limits, sleep behavior and acceptable-use policies before deployment. Free-tier capacity for a live game is unproven. Local multiplayer must remain usable if cloud deployment is not viable.

## 3. Repository layout (target, created incrementally)

```text
DeaDzie/
  apps/
    client/             # Browser game and UI
    server/             # Authoritative multiplayer server
  packages/
    shared/             # Types, protocol and shared rules
  docs/
    ROADMAP.md
    GAME_DESIGN.md
    ARCHITECTURE.md
    PROGRESS.md
    TESTING.md
    ASSET_LICENSES.md
  .github/workflows/    # CI
  .gitignore
  README.md
  package.json
  package-lock.json
```

## 4. Phase-by-phase roadmap

Each phase is a separate reviewable increment. Do not begin the next phase until the current phase passes its acceptance checks and is approved. A roadmap change must be explicitly discussed and recorded.

| Phase | Deliverable | Minimum acceptance gate |
|---|---|---|
| 00 — Planning & setup | Verify local prerequisites, initialize repository, document scope/architecture, bootstrap workspace and CI | Clean install, workspace checks pass, docs agree, no secrets; user confirms baseline |
| 01 — Playable client | Low-poly test scene, third-person camera, player controls, collision, HUD shell | Movement, camera and collision work; scene loads without errors; resize works |
| 02 — Multiplayer foundation | Private create/join rooms, shared player state, safe random spawns, disconnect handling | Two independent browser clients join same room, see each other, isolate from other rooms; empty starting inventory; invalid room/input rejected |
| 03 — World & looting | Small map, buildings, resource nodes, randomized loot, interaction, inventory | Both clients see consistent pickups; simultaneous pickup grants item only once; loot and inventory server-controlled |
| 04 — Survival stats | Health, hunger, thirst, stamina, bread/water, healing basics | Stats and consumables behave consistently across clients; invalid actions rejected; dead players cannot act |
| 05 — Combat & zombies | Bat, pipe, shotgun; walkers and runners; server-driven AI, damage, basic ammo | Enemies chase and attack; combat and kills synchronized; invalid range/ammo/actions rejected; entity counts bounded |
| 06 — Day/night | Authoritative clock, lighting, nighttime spawn and tier rules | Both clients agree on day and phase; night measurably increases threat; clock transition tested with short cycle |
| 07 — Crafting & shelter | Resource recipes, crafting table, basic walls, roof, barricades, damage and repair | Players can construct/repair valid pieces; invalid or overlapping placements rejected; material spending atomic; zombies damage structures |
| 08 — Survivor NPC | Rescue, recruit, follow/stay/defend, equipment transfer | One NPC rescued and recruited, follows commands, equips an item once, defends allies and can die; state synchronized |
| 09 — Campaign rules | Three-day test campaign, increasing difficulty, spectator/death state, win/loss/reset | All-dead condition ends run and resets on restart; surviving final test night wins once; disconnected players not mistakenly killed; tests use configurable clocks |
| 10 — Persistence | Versioned save/load, room ownership, resume, reward record foundation | Restart and reload preserve agreed world state; corrupt/failed saves handled; completed/reset runs cannot resurrect old inventory; rewards separate from run |
| 11 — Prototype release | Multiplayer polish, performance pass, CI, cloud deployment feasibility and v0.1.0 | 2–4 real clients complete three-day run; save/resume works; browser tests pass; test server performance and hosting limits documented; publish only after approval |
| 12 — Content expansion | Remaining food, weapons, zombie tiers, mines/traps, sentries, more locations and balance | Add content in small increments; test each item and synchronized behavior; verify asset licenses and performance |
| 13 — Full campaign & release | 100-day campaign, final threat, persistent rewards, accessibility/polish, v1.0.0 | Automated accelerated 100-day simulation plus real multiplayer playtests; reward once per valid win; loss resets run; cloud reliability, security and release checks pass |

## 5. Our collaboration workflow

1. ChatGPT states the phase objective, boundaries, files, prerequisites, and acceptance criteria before implementation.
2. ChatGPT provides complete new files or a downloadable ZIP of the phase changes, including relative paths, dependency instructions, and a change summary. Small updates may be delivered as exact code blocks or patches. Never overwrite unreviewed user edits. Files are generated for the current turn; later changes are based on the actual current files or Git state.
3. The user applies the files locally and runs the exact PowerShell commands supplied. No Codex is required. Never ask for secrets or commit `.env` files.
4. Run automated checks (format/lint/typecheck/tests/build as configured). ChatGPT distinguishes checks actually executed in its own environment from checks the user must run. The user shares errors, screenshots, logs, or relevant files if needed.
5. Perform the phase-specific manual acceptance checklist, including separate browser windows or devices for multiplayer. The user confirms pass/fail. Fix bugs within the same phase and rerun affected checks; do not advance on failure.
6. After acceptance, update `docs/PROGRESS.md` with the phase, date, tested commit, results, known limitations and next step. The user manually reviews, commits, pushes, opens a pull request, checks CI, and merges. ChatGPT provides exact Git commands suited to the current branch/repository state. No automatic publication.
7. Start the next phase only when the previous phase is accepted and merged (or the user explicitly approves a different workflow).

### Standard phase handoff format

- Phase number/name and scope
- Downloadable files or full code with paths; replacement vs new files clearly marked
- Prerequisites and PowerShell commands
- Automated checks and their actual status
- Manual acceptance checklist
- Known limitations and troubleshooting notes
- Git publication commands after acceptance
- Progress record and next phase

### Git convention

`main` stays stable. Use a feature branch such as `feat/phase-01-game-foundation`. Commit messages describe the phase (`feat: implement phase 01 game foundation`). Review `git status` and `git diff` before committing; never blindly stage secrets or generated files. Use pull requests and required passing CI when available. Tag approved releases (`v0.1.0`, `v1.0.0`). Never force-push or delete user work without explicit authorization.

## 6. Quality and scope rules

- Fun and reliable gameplay before graphical polish.
- Multiplayer-first architecture; local solo play is also supported for testing.
- Server authority and input validation; isolate private rooms.
- No paid service, paid asset or new major scope without user approval.
- Use original or properly licensed assets; track source, author, license and modifications.
- No fake tests, unsupported completion claims or skipped acceptance gates.
- Record bugs, limitations and roadmap decisions. Keep README reproducible and portfolio-ready.
- Optimize with measured frame time, server tick time, entity counts, network traffic and memory rather than guessed capacity.

## 7. Current status and next action

Phase 00 accepted locally and published at commit 79882d6; user confirmed CI passed. Phase 01 delivers the local 3D client; install dependencies, generate the lockfile, verify the full build and manually accept gameplay before publication. No cloud accounts or deployments have been created.
