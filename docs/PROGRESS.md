
## Phase 03 — World and looting

Status: Locally accepted; publication pending.

### Completed
- Five enterable abandoned buildings.
- Solid walls and accessible doorways.
- Randomized loot distribution with 18 caches per world.
- Visible loot markers and nearby pickup prompts.
- Eight initial collectible item types.
- Functional player inventory with a 12-unit capacity.
- Automatic item stacking.
- Individual item dropping and recollection.
- Multiplayer resource sharing.
- Server-authoritative loot collection.
- Duplicate item collection prevention.
- Independent loot and inventories across rooms.
- Offline practice with full looting functionality.
- Existing multiplayer and movement functionality retained.

### Available items
- Bread
- Water
- Baseball bat
- Metal pipe
- Shotgun
- Wood
- Stone
- Scrap metal

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 42/42 passed.
- Real WebSocket integration: 1/1 passed.
- Total automated tests: 43/43 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- Retained Colyseus 0.17 configuration.
- No new dependencies introduced.
- Server controls multiplayer loot and inventory mutations.
- Cutaway buildings simplify indoor exploration.

### Known limitations
- Food and drinks cannot be consumed yet.
- Weapons cannot be equipped or used yet.
- Resources cannot be crafted yet.
- Loot does not respawn.
- Inventories are not persistent.
- No zombies or survival statistics yet.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 04 — Survival mechanics.

Planned features:
- Health, hunger, thirst and stamina.
- Gradual hunger and thirst depletion.
- Sprint stamina consumption and recovery.
- Food and drink consumption.
- Starvation and dehydration damage.
- Multiplayer-synchronized survival statistics.
- Updated survival HUD.
