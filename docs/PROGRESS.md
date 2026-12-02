
## Phase 08 — Survivor recruitment

Status: Locally accepted; publication pending.

### Completed
- Four named NPC survivors: Mara, Theo, Rin and Jules.
- Discoverable survivors throughout Greyhaven.
- Proximity and visibility-based recruitment.
- Maximum two living recruits per player.
- Follow, Stay and Defend commands.
- NPC movement and environmental collisions.
- Baseball bat, metal pipe and shotgun transfers.
- Shotgun ammunition transfers.
- Atomic inventory deductions.
- Automatic player unequipping when required.
- NPC combat against zombies.
- NPC health, damage and death.
- Visible NPC equipment and ownership indicators.
- Survivor management interface.
- Server-authoritative ownership validation.
- Ownership release on player death or disconnect.
- Multiplayer NPC synchronization.
- Independent NPC state across multiplayer rooms.
- Offline practice recruitment support.
- Existing gameplay systems retained.

### Initial balancing
- NPC population: four per world.
- Recruitment range: 2.5 meters.
- Maximum recruits: two per player.
- NPC maximum health: 100 HP.
- NPC ammunition capacity: eight shotgun shells.
- Existing player weapon damage values retained.

### Verification
- Clean dependency installation: Passed.
- TypeScript checking: Passed.
- Foundation and simulation tests: 112/112 passed.
- Real WebSocket integration tests: 4/4 passed.
- Total automated tests: 116/116 passed.
- Production build: Passed.
- Security audit: 0 vulnerabilities reported.
- Manual acceptance: 8/8 passed.

### Technical decisions
- No new dependencies introduced.
- Existing Colyseus 0.17 configuration retained.
- Shared NPC rules for offline and multiplayer.
- Server controls recruitment, commands and equipment.
- Only the recruiting player can manage their NPCs.
- Living NPCs prevent overlapping construction.
- Released NPCs retain their transferred equipment.

### Known limitations
- Basic NPC navigation.
- No NPC hunger or thirst.
- No NPC healing.
- No equipment retrieval or replacement.
- Unrecruited survivors are ignored by zombies.
- No persistent NPC state.
- Survivor balancing remains provisional.

### Pending
- Pull request review.
- GitHub Actions CI verification.
- Merge into main.

## Next phase

Phase 09 — Survival campaign.

Planned features:
- Three-day prototype survival campaign.
- Configurable 100-day campaign.
- Progressive zombie difficulty.
- Campaign progress tracking.
- Victory after surviving the required days.
- Defeat when all players die.
- Automatic world reset after defeat.
- Campaign restart controls.
- Victory rewards.
- Campaign performance statistics.
- Server-authoritative campaign state.
- Multiplayer campaign synchronization.
