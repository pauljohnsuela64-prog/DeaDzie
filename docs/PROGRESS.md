
## Phase 13 — Official release

Target version: v1.0.0
Status: Locally accepted; release publication pending.

### Completed
- Final release candidate branding.
- Multiplayer message rate limiting.
- Active room and persistent world limits.
- Previous-generation checkpoint backups.
- Explicit checkpoint recovery command.
- Resting health regeneration.
- Existing save format compatibility.
- Same-origin production multiplayer configuration.
- Caddy reverse proxy configuration.
- Repeatable simulation benchmark.
- Production deployment documentation.
- Release verification checklist.
- Asset and dependency license documentation.
- Complete gameplay regression testing.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 176/176 passed.
- WebSocket integration tests: 7/7 passed.
- Total automated tests: 183/183 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new npm dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Existing version 1 world save format retained.
- Local-first, zero-budget hosting approach.
- Maximum four players per room.
- Maximum sixteen active rooms.
- Maximum 128 persistent worlds.
- Previous valid checkpoint retained for recovery.

### Known limitations
- Permanent public cloud deployment is not established.
- Full normal-speed 100-day campaign balancing remains pending.
- Advanced NPC and zombie pathfinding remains deferred.
- Cross-device account recovery is not available.
- Multi-server persistence is not supported.
- Configured capacity limits are not verified concurrency guarantees.
- Phase 12 merge and CI were user-confirmed; independent GitHub verification was unavailable.

### Roadmap
All fourteen development phases have been locally accepted.

### Remaining publication steps
- Pull Request #13.
- GitHub Actions CI verification.
- Merge into main.
- Git tag v1.0.0.
- Official GitHub release.

### Post-release
Maintenance, bug fixes, gameplay balancing, performance improvements
and optional permanent public deployment.
