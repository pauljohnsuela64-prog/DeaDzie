
## Phase 05 — Combat and zombies

Status: Locally accepted; publication pending.

### Completed
- Walker and Runner zombie types.
- Six initial zombies per world.
- Twelve-second preparation period.
- Distance and line-of-sight player detection.
- Zombie pursuit and environmental collisions.
- Zombie attacks and damage cooldowns.
- Unarmed combat.
- Baseball bat and metal pipe melee combat.
- Shotgun ranged combat.
- Collectible shotgun shells.
- Weapon equipping and unequipping.
- Visible equipped weapons.
- Zombie health bars and death handling.
- Individual player kill tracking.
- Server-authoritative combat validation.
- Weapon ownership and ammunition validation.
- Friendly fire disabled.
- Multiplayer combat synchronization.
- Offline practice combat support.
- Existing survival and looting mechanics retained.

### Initial balancing
- Walkers: 50 HP, 8 attack damage.
- Runners: 65 HP, 12 attack damage.
- Fists: 12 damage.
- Baseball bat: 28 damage.
- Metal pipe: 24 damage.
- Shotgun: 65 damage.
- Initial population: four Walkers and two Runners.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 72/72 passed.
- Real WebSocket integration: 1/1 passed.
- Total automated tests: 73/73 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Shared combat rules for offline and multiplayer.
- Server controls damage, ammunition and kill attribution.
- Automatic targeting used for prototype combat.
- Procedural low-poly zombie models.

### Known limitations
- Zombies do not respawn yet.
- Basic obstacle avoidance and navigation.
- No manual aiming.
- No weapon durability.
- No noise-based zombie attraction.
- Higher-tier zombies reserved for future phases.
- Combat balancing remains provisional.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 06 — Day and night cycle.

Planned features:
- Synchronized world clock.
- Daytime and nighttime transitions.
- Dynamic environmental lighting.
- Sunrise and sunset.
- Increased nighttime zombie population.
- Increased nighttime aggression.
- Nighttime zombie spawning.
- Day and night HUD indicators.
- Shared multiplayer world time.
- Configurable cycle duration.
