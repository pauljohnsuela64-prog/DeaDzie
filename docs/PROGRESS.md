
## Phase 06 — Day and night cycle

Status: Locally accepted; publication pending.

### Completed
- Server-authoritative world clock.
- Seven-minute daytime period.
- Three-minute nighttime period.
- Synchronized multiplayer day counter.
- Gradual sunrise and sunset transitions.
- Dynamic environmental lighting and fog.
- Reduced nighttime visibility.
- Nighttime zombie reinforcements.
- Increased nighttime zombie aggression.
- Safe reinforcement spawn locations.
- Bounded nighttime zombie population.
- Night reinforcement retreat at dawn.
- World clock HUD and countdown.
- Configurable cycle durations for testing.
- Independent world clocks across multiplayer rooms.
- Shared offline and multiplayer cycle rules.
- Existing combat, survival and inventory systems retained.

### Initial balancing
- Daytime: 420 seconds.
- Nighttime: 180 seconds.
- Full cycle: 600 seconds.
- Night reinforcements: up to four Runners and two Walkers.
- Nighttime detection range: increased by 40%.
- Nighttime movement speed: increased by 15%.
- Nighttime attack damage: increased by 25%.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 84/84 passed.
- Real WebSocket integration tests: 2/2 passed.
- Total automated tests: 86/86 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Server controls multiplayer world time.
- Night reinforcements spawn once per night.
- Surviving night reinforcements retreat at dawn.
- Defeated daytime zombies remain defeated.
- Accelerated cycle configuration for testing.

### Known limitations
- No shelter construction yet.
- No higher-tier zombies yet.
- No persistent world saves.
- No resource replenishment.
- No official 100-day victory condition.
- Offline clock pauses when rendering is suspended.
- Cycle durations and difficulty remain provisional.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 07 — Crafting and construction.

Planned features:
- Crafting table.
- Resource-based crafting recipes.
- Building placement preview.
- Wooden walls and barricades.
- Basic player-built shelters.
- Structure health and damage.
- Zombie attacks against structures.
- Structure repairs.
- Server-authoritative construction.
- Multiplayer construction synchronization.
