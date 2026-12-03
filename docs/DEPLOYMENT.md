# Deployment — single-host release candidate

No paid services are required for local play. Do not expose the Vite development server, game server port, source tree or save directory directly to the public internet. The supplied Caddyfile is an example for a trusted multiplayer test on one machine. The live proxy and network require local acceptance; Caddy is not bundled. No domain, cloud account or hosted deployment is created by this package.

## Local production preview (no additional tools)

1. Node.js 24 recommended. From repository root run `npm ci`, `npm run verify`, `npm audit`.
2. Terminal 1: `npm run dev:server` (default host 127.0.0.1, port 2567).
3. Terminal 2: `npm run build && npm run preview`. Open http://127.0.0.1:5173. This is local preview, not an internet production server. Existing browser saves remain available at the same origin.

## Same-origin gateway and temporary friend testing

Install Caddy v2 (https://caddyserver.com/docs/install) and optionally cloudflared (https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/). Use trusted binaries and validate the configuration. Keep both loopback-only services on the same host. In Git Bash from the repo root:

```sh
VITE_GAME_SERVER=same-origin npm run build
caddy validate --config deploy/Caddyfile --adapter caddyfile
```

Run the following in separate terminals:

```sh
HOST=127.0.0.1 PORT=2567 npm run dev:server
```

```sh
caddy run --config deploy/Caddyfile --adapter caddyfile
```

Open http://127.0.0.1:8080. Create/join a room in separate browser profiles. Check `/health` for **gateway** health only; create/join is the actual game service check. Caddy must serve `dist` (built assets only). `/matchmake/*` and WebSocket upgrades forward to the local Colyseus service. No direct inbound firewall rule is required for the tunnel. Check the browser console for CSP violations, matchmake routing and WebSocket upgrade failures before proceeding.

For a temporary HTTPS demo to trusted friends, run:

```sh
cloudflared tunnel --url http://127.0.0.1:8080
```

Share only the generated HTTPS URL privately and use the same URL for all players. Stop the tunnel after testing. Quick Tunnels are for development/testing, not permanent production hosting. The host machine must remain on and connected. A random URL is NOT authentication; anyone who obtains it can attempt to create a room. Browser saves and resume credentials are origin-specific: changing the URL loses access to the previous origin's browser storage, not the server files. Do not use a temporary URL for an important 100-day campaign. For long-term use, prefer an authenticated private network or a stable HTTPS domain/tunnel with access controls, documented backups and tested capacity. Costs and eligibility depend on the provider; no free always-on guarantee.

## Cloud options reviewed

- Render free web services support WebSockets but use ephemeral storage; persistent disks require paid services. Do not deploy durable JSON checkpoints on an ephemeral free instance. https://render.com/docs/free
- Cloudflare Quick Tunnels: temporary test endpoint, no uptime guarantee. https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/
- A static host alone cannot run Colyseus or store multiplayer checkpoints. A permanent cloud deployment needs a durable storage backend, a stable HTTPS endpoint and capacity/security validation. Single-process save writes are not safe for multiple replicas.

## Persistence and security

Default server saves: `%USERPROFILE%\\.deadzie\\saves` on Windows. Set `DEADZIE_SAVE_DIR` to an absolute private directory if needed, outside served assets and repo. Save ID filenames are UUIDs; previous valid generation is `.json.bak`. Stop the server and copy the entire directory elsewhere periodically; one-generation backups on the same disk are not disaster recovery. To restore a known valid backup after backing up the current files:

```sh
node --experimental-strip-types apps/server/src/recover-save.mjs YOUR-WORLD-UUID --server-stopped
```

Use the same save directory environment variable. The command deliberately replaces the primary with the older validated checkpoint and can roll back progress; never run against an active server. Resume credentials are private bearer secrets in browser storage. Do not share screenshots of them, upload them, or clear browser data if you need them. No account recovery. Do not commit saves or private configuration. A 16-room cap, per-client message budgets and 128-save cap reduce resource growth but do not provide DDoS protection or abuse prevention; do not advertise an unrestricted public endpoint without further hardening. Restrict access to trusted testers.

Review the existing `.gitignore` and add `.deadzie/`, `deadzie-saves/`, `*.json.bak` and `DeaDzie-Phase-*.zip` if missing. Keep any custom local ignore rules. Do not move server saves into the repository merely to use these patterns.
