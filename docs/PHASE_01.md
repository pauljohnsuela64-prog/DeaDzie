# Phase 01 — Playable client foundation

Status: implementation delivered; local install, full verification, gameplay acceptance and CI pending. Phase 00 was accepted and published at commit 79882d6; user confirmed CI passed.

## Scope

Desktop browser training village with original primitive low-poly meshes, WASD/arrow movement, Shift sprint, orbiting third-person camera (Q/E or mouse drag), collision against buildings, crates, tree trunks and world limits, reset, and HUD shell with empty inventory. This is a local-only simulation; no network, loot, zombies, time cycle, or actual survival stats yet. Fixed safe spawn for repeatable testing; random spawns belong to Phase 02. Buildings have solid placeholder exteriors only. No external assets or asset purchases. The simulation is separated from the renderer so it can be adapted to server authority in Phase 02. Variable client frame stepping is capped and subdivided; the multiplayer server will need its own fixed tick.

## Apply from repository root

On clean main, pull, create `feat/phase-01-game-foundation`, then copy the contents of the update ZIP into the repository root. Replace only included files. Retain `.git`, other docs, and server workspace. The previous Phase 00 scripts `scripts/preview.mjs` and `scripts/build.mjs` are obsolete; remove with `git rm scripts/preview.mjs scripts/build.mjs`. The existing lockfile is intentionally not replaced by the ZIP: run `npm install` once to resolve and update it, then `npm ci` to verify reproducibility. Node 24 recommended (minimum 22.12). The package registry was unavailable in the delivery environment, so dependencies and browser build require local verification. Commit the updated lockfile after acceptance.

Commands: `npm install`, `npm ci`, `npm run verify`, `npm run dev`. Open http://127.0.0.1:5173. The local `/health` returns phase 1. Vite preview health is a development/preview check, not a production backend API. Desktop WebGL 2 required. `npm run preview` serves the built app after `npm run build`; stop the development server first. Dev server is intentionally localhost only.

## Manual acceptance

1. Scene loads in desktop browser without WebGL or console errors. Village, roads, trees and character visible.
2. Click scene; WASD and arrow keys move in expected directions; releasing keys stops.
3. Shift increases movement speed; diagonals do not move faster than straight; HUD state follows movement.
4. Q/E and mouse drag orbit camera; controls stay camera-relative. Camera pulls in near solid obstacles.
5. Walk/sprint into houses, crates and boundaries; cannot pass through; slide along wall.
6. R and Reset position restore same safe spawn; inventory remains empty.
7. Resize browser; scene and HUD remain visible. Switch tabs or move focus away while holding keys; movement stops when focus returns.
8. Local health endpoint reports phase 1; stop dev server and verify production preview runs after build.

## Publication gate

Record actual local results in PROGRESS.md after acceptance, review diff, commit, push branch, open PR and verify CI before squash merge. Do not start Phase 02 before acceptance and merge. No external deployment in this phase.
