
## Phase 07 — Crafting and construction

Status: Locally accepted; publication pending.

### Completed
- Resource-based construction recipes.
- Crafting table construction.
- Wooden walls and reinforced barricades.
- Enterable shelter modules.
- Green/red building placement previews.
- 90-degree structure rotation.
- 0.5-meter placement grid.
- Server-authoritative placement validation.
- Atomic construction material deductions.
- Dynamic structure collisions.
- Individual structure health.
- Zombie attacks against blocking structures.
- Structure destruction and collision removal.
- Resource-based structure repairs.
- Expanded construction material availability.
- Multiplayer construction synchronization.
- Independent structures across multiplayer rooms.
- Offline practice construction support.
- Existing survival, combat and day/night systems retained.

### Construction balancing
- Crafting table: 3 wood + 1 scrap metal, 100 HP.
- Wooden wall: 2 wood, 120 HP.
- Barricade: 2 wood + 1 scrap metal, 160 HP.
- Shelter module: 4 wood + 2 stone, 220 HP.
- Repair: 1 wood restores up to 35 HP.
- Maximum structures: 32 per world.
- Initial loot caches: 74.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 98/98 passed.
- Real WebSocket integration tests: 3/3 passed.
- Total automated tests: 101/101 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Shared construction rules for offline and multiplayer.
- Server controls construction, repairs and resource deductions.
- Advanced construction requires a nearby crafting table.
- Nighttime damage multipliers apply to structure attacks.
- Procedural low-poly structure geometry.

### Known limitations
- Construction is limited to outdoor locations.
- Shelter roofs are visual only.
- No demolition or material refunds.
- No structure ownership permissions.
- No persistent structures or resource replenishment.
- No mines or sentry guns yet.
- Basic zombie navigation.
- Construction balancing remains provisional.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 08 — Survivor recruitment.

Planned features:
- Discoverable NPC survivors.
- Survivor rescue and recruitment.
- Follow, stay and defend commands.
- Weapon transfer to recruited survivors.
- NPC movement and environmental collisions.
- NPC combat against zombies.
- NPC health, damage and death.
- Survivor management interface.
- Server-authoritative survivor management.
- Multiplayer NPC synchronization.
