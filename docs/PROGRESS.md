
## Phase 04 — Survival mechanics

Status: Locally accepted; publication pending.

### Completed
- Health, hunger, thirst and stamina statistics.
- Gradual hunger and thirst depletion.
- Sprint stamina consumption and recovery.
- Exhaustion-based sprint restrictions.
- Bread and water consumption.
- Inventory consumption validation.
- Starvation and dehydration damage.
- Player death and action restrictions.
- Multiplayer-synchronized survival statistics.
- Server-authoritative consumable effects.
- Survival HUD and death screen.
- Guaranteed initial bread and water supplies.
- Offline practice using shared survival rules.
- Existing multiplayer, movement and looting retained.

### Initial balancing
- Maximum health: 100.
- Maximum hunger: 100.
- Maximum thirst: 100.
- Maximum stamina: 100.
- Hunger depletion: 0.2 per second.
- Thirst depletion: 0.3 per second.
- Sprint stamina consumption: 18 per second.
- Stamina recovery: 12 per second.
- Starvation damage: 3 HP per second.
- Dehydration damage: 5 HP per second.
- Bread restores 35 hunger.
- Water restores 45 thirst.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 57/57 passed.
- Real WebSocket integration: 1/1 passed.
- Total automated tests: 58/58 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Shared survival rules for offline and multiplayer.
- Survival mutations controlled by the server.

### Known limitations
- No passive health regeneration.
- No medical equipment yet.
- No persistent character state.
- Loot does not respawn.
- Rejoining creates a new survivor.
- Campaign defeat and world reset reserved for Phase 09.
- Survival balancing remains provisional.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 05 — Combat and zombies.

Planned features:
- Walker and Runner zombie types.
- Zombie spawning and movement.
- Player detection and pursuit.
- Zombie attacks and player damage.
- Weapon equipping.
- Melee and ranged combat.
- Zombie health and death.
- Server-authoritative combat.
- Multiplayer combat synchronization.
