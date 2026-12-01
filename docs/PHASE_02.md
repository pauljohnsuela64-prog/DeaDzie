# Phase 02 — Multiplayer foundation

Apply this update over the merged Phase 01 tree (do not replace .git). Create `feat/phase-02-multiplayer-foundation` first. Run `npm install`, then `npm ci`, then `npm run verify`. Commit the resulting package-lock.json. Two terminals: `npm run dev:server` (127.0.0.1:2567) and `npm run dev` (127.0.0.1:5173). Open two browser tabs, create a room as Alpha, copy its case-sensitive code, join as Bravo. Click the scene to move; inactive/background tabs stop sending movement and the server expires stale input. Use several windows side by side to observe both clients. Reset is intentionally only available offline.

## Acceptance

1. Offline practice still works and the health endpoint reports phase 2.
2. Create a room and see its code, roster and server-selected spawn.
3. Join a second tab with that code; both names appear and both spawn safely.
4. Move and sprint in both windows; remote movement appears in the other window, including collisions.
5. Create a separate room; its players remain isolated.
6. Fill a room to four players; fifth and invalid codes fail cleanly.
7. Leave a room and confirm the avatar and roster entry disappear for remaining players. Stop the server and verify the error and menu recovery.
8. Resize and lose focus; no stuck movement. Production preview works with game server still running.

## Network design

Colyseus 0.16 private room, case-sensitive room ID, no public listing. 20 Hz server simulation and full bounded snapshots (max four players). Clients send direction and sprint intent, never position. Server validates finite bounded input, applies shared collision/speed rules, expires idle input after 300ms and drops departed players. Remote avatars interpolate positions; local player follows snapshots directly (no client prediction yet). All room state is in memory and lost on server stop/last leave. Room codes are not authentication. There is no production abuse protection or reconnection yet. Localhost only by default; internet deployment is later. Optional `VITE_GAME_SERVER` and `HOST`/`PORT` permit future configuration; no secrets belong in client variables. No cloud costs.

## Test limitations

Shared tests run without external packages on Node 22+. Real WebSocket integration test included in `npm run verify`; registry access was unavailable in the authoring environment, so the full dependency install and end-to-end test must be run locally before accepting. SDK docs: https://0-16-x.docs.colyseus.io/room and https://0-16-x.docs.colyseus.io/client.
