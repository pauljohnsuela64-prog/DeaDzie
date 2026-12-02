# Phase 12 — Content expansion

Baseline: delivered Phase 11 ZIP; PR #11 merge, CI and synchronized main were confirmed by the user. GitHub returned HTTP 404 during independent verification. Review the diff to preserve any unpublished edits. No changes to package manifests, dependency lockfile, network messages or save version are required. Apply the ZIP at repository root on `feat/phase-12-content-expansion`.

## Content

- Food: burger (+50 hunger), pizza (+45), fruits (+25). Drinks: cola (+30 thirst), beer (+15). Existing bread/water unchanged. All effects are fictional game values; full needs/dead survivors cannot consume.
- Equipment: katana, knife, machete, AK-47, M4 and sniper rifle. Rifle ammo is shared by AK-47/M4; sniper ammo is separate; shotgun retains shells. Players and NPCs must own the appropriate equipment and spend the matching ammunition. NPCs retain the existing eight-unit ammo limit; the internal `shells` field remains for save compatibility and stores the equipped weapon's ammo count.
- New worlds contain 95 loot caches (21 new); the existing 68×68 world gains three marked supply sites: northwest depot (-29,-30), northeast checkpoint (25,-6), southeast lookout (29,20). Existing spawn food/water and materials remain. Food/drinks/ammo replenish every 60 simulation seconds and all original vacant caches at dawn.
- Walkers and Runners remain; Brute appears in eligible night waves from day two and Night Hunter from day three (subject to safe spawn availability). Brutes have greater health and structure damage; Hunters pursue faster. Night waves remain bounded by 12 and retreat at dawn.
- Three new build recipes require a nearby crafting table: spike trap (2 wood + 1 stone), game mine (2 scrap + 1 stone), sentry (3 scrap + 2 wood + 1 stone). Trap and mine are non-solid, one-use abstract zombie-only damage effects. Sentry is solid, automatically damages visible zombies on the server's periodic combat tick, currently needs no reload; defenses contribute team kills rather than personal kills. No real-world device simulation. Existing placement, resource, structure limit and repair rules retained; spent single-use defenses must be rebuilt.
- All models are procedural simple shapes; no new assets or licenses required.

## Save compatibility and limitations

Version 1 is unchanged. The included fixture is a synthetic checkpoint produced by the delivered Phase 11 simulation before making these changes; it contains no credentials or personal data. Old worlds restore their exact original loot and refill spots; new supply caches appear in a fresh world or after a campaign reset. Back up existing saves before testing. Phase 12 saves containing new types are not guaranteed to load in Phase 11. The map boundary, 12-item inventory and 32-structure cap remain unchanged. Supply sites are marked ground areas, not new enterable buildings. All new content balancing remains provisional. No improved barricade variant, advanced pathfinding, manual aiming, turret ammunition, public deployment or hardware benchmarks in this increment.

## Verification

Run `npm ci && npm run verify && npm audit` on the existing repository. Authoring checks: foundation/movement/simulation tests 168/168, strict shared TypeScript check, client transpilation syntax check, network/server syntax check. Expected complete suite: 174 tests (168 foundation/simulation + 6 real WebSocket tests). Full client typecheck, production build, live integration, audit and browser acceptance pending on development machine. Do not publish until these pass.

## Manual acceptance

1. Start a new offline world (back up old saves first). Explore all three marked supply areas; collect new items and check the 95 initial caches across the world.
2. Consume burger, pizza, fruits, cola and beer when needs are below maximum. Confirm correct stat effects, item deduction and full-needs rejection.
3. Equip katana, knife and machete, then AK-47, M4 and sniper rifle. Confirm matching ammo, cooldown, visible equipment and inventory filtering.
4. Recruit and equip NPCs with expanded weapons; verify correct ammunition transfer, ownership and combat.
5. Test night waves on days two and three, Brute/Hunter appearance when safe spawn positions are available, and dawn retreat. For quick testing use `VITE_DAY_SECONDS=30 VITE_NIGHT_SECONDS=20 VITE_CAMPAIGN_DAYS=3 npm run dev` offline; multiplayer uses `DEADZIE_DAY_SECONDS=30 DEADZIE_NIGHT_SECONDS=20 DEADZIE_CAMPAIGN_DAYS=3 npm run dev:server`. Keep players alive for transitions.
6. Build the three new defenses near a table; check costs and placement, zombie-only damage, one-use traps/mines and periodic sentry attacks. Confirm no friendly damage.
7. With two separate browser profiles, confirm shared loot, new zombie/defense state and room isolation. Save/restore new equipment and defenses; restore a backed-up Phase 11 checkpoint.
8. Verify graphics presets, responsive HUD, campaign progress, production preview, existing gameplay and client /health phase 12. Record any errors, performance regressions or balance concerns.
