# JUNGLE SIEGE — ULTRA project handoff

Last updated: 2026-11-30
Active branch: `ultra-update`
Working PR: #3 (keep it open until gameplay and device testing are complete)

## Product direction (confirmed by the user)
- Main menu, stage selection, upgrade and meta screens stay portrait.
- Every active battle switches to landscape; leaving battle returns to portrait.
- The four existing map-based modes must not deploy player soldiers onto enemy paths. Their gameplay is towers/defenses and abilities.
- Add a separate Army mode: no towers and no map-defense placement; soldiers are the core units. Expand soldier classes and build a meaningful branching progression/specialization system.
- The landscape battlefield should use the entire screen for the map. All controls (defenses, wave start/speed, abilities, HUD) float as compact overlays INSIDE the map bounds, never in a reserved side column or over the enemy route.
- Exactly four defenses selected before battle in map-based modes.
- Five battle speeds; start button changes into speed controls after the wave begins.
- Between waves: 15-second preparation, with a manual start-now option.
- Do not display fixed starting gold as a gameplay HUD element.

## Recent work on ULTRA
- Earlier 0.1.5 CSS commits attempted to make the landscape map dominant and remove the soldier deck.
- 0.1.6 work added a full-viewport battle canvas and floating control panels in `style.css`, and updated the Three.js `fit()` logic in `game.js`.
- These changes have NOT been visually verified on a real phone. The user is currently testing an APK and reported the previous build still showed the map inside a frame with controls outside; the latest full-viewport overlay changes were committed after that report.
- Do not claim a visual/device test passed unless one was actually performed.

## Current code facts found during review
- `index.html` contains the home menu, map, pre-battle loadout, battlefield canvas, tower deck, abilities, wave controls and intermission UI.
- `game.js` has `gameMode='campaign'`, existing modes `survival`, `challenge`, `boss`, `MODE_STAGES`, and mode selection in `modesPanel()`.
- `UNIT` currently contains only three soldier classes: infantry, archer, swords.
- `unitUpgradePanel()` is a simple linear level 1–5 upgrade per unit, not the requested branching Army progression.
- `unitsPanel()` explicitly says soldier deployment is disabled in this build. Existing soldier code remains in the project, but is not yet a complete standalone Army mode.
- `openMap()` currently presents stage lists for campaign and the three existing modes.
- `reset()` currently initializes towers, enemies, soldiers, gold, lives and wave state for map-based battles.
- `startWave()` and `end()` handle survival's effectively endless waves and other mode completion.

## Latest work (2026-11-30)
- ULTRA 0.1.7: hid the fixed starting-gold HUD badge inside landscape battles (`#wrap #coinHud`); the gold economy itself remains unchanged. Commit: `d95ed149c1a5b3313fbb7cb626f9f89d7ab0bac8`.
- The standalone Army mode is not implemented yet. Existing soldier deployment is explicitly disabled (`placeUnit()` returns false and the soldier deck is hidden). Do not describe the Army mode as playable until its own battle loop exists.

## Latest verification (2026-11-30)
- Workflow run #119 completed successfully for the handoff commit `15c94b147bf9a730da0e0ef31646c448fd599a86`. APK artifact `Jungle-Siege-APK-debug` exists (13,952,630 bytes; expires 2026-12-30). This verifies packaging only, not touch/gameplay or visual behavior on a phone.
- Reconfirmed that `unitsPanel()` currently reports deployment disabled, `placeUnit()` is a stub, and `unitUpgradePanel()` only provides linear level 1–5 upgrades. The branching Army mode remains the major unimplemented feature; do not disguise the current linear upgrades as a branching tree.

## Required next implementation sequence
1. Inspect latest branch files and verify exact latest commits before editing; do not assume earlier assistant-reported SHAs are current.
2. Finish landscape map-first UI with the renderer/camera matching the full-screen canvas; ensure overlay controls don't block taps on the map or the enemy path. Remove conflicting legacy landscape grid rules once validated.
3. Build the standalone Army mode as its own selection/preparation/battle flow, with no towers or map-defense system. Add multiple soldier classes and a branching progression tree; preserve permanent unit upgrades/meta systems separately.
4. Confirm the four map modes do not expose soldier deployment and do not spawn player soldiers on enemy paths.
5. Verify the four-defense loadout, 5 speeds, 15-second intermission/manual start, and remove fixed gold from battle HUD.
6. Build APK from the active branch and inspect GitHub Actions status/artifacts. Ask the user to test on device; record exact bugs.
7. Update this file at each major milestone and produce a downloadable repository checkpoint after every 10 user messages that say “كمل شغل”.

## User collaboration / reporting rules
- The user explicitly requested a backup after every 10 messages saying “كمل شغل”. Current cycle count: 7/10 (this latest user message asking to continue is the seventh in the current cycle; three remain before the requested checkpoint).
- At 10/10, create a durable GitHub checkpoint and provide the branch ZIP/archive link and a concise handoff report.
- Work does not continue in the background after a response. Only report actions actually completed in the current session.
- Be honest about build success versus real device/gameplay testing.


## Fourth work session — architecture audit (2026-11-30)
- Re-read current `game.js`, `index.html`, and `style.css` on `ultra-update` before editing.
- Confirmed the Survival choice in `modesPanel()` launches `playMode(0)` directly (no stage-list/map-selection screen). However, `playMode()` still assigns a randomly selected `ROUTES[]` path to the shared tower-defense battlefield. This is not a genuinely map-free survival arena; do not claim it is.
- Confirmed the independent Army mode is not implemented: `UNIT` contains only three basic records; `placeUnit()` always rejects deployment; `renderSoldierDeck()` always hides the deck; and the existing soldier upgrade UI is a linear 1–5 progression, not branching specializations. Existing `update()` primarily simulates enemies and towers, so a real Army mode needs its own combat loop / battlefield state, not just another menu panel.
- No gameplay code was changed in this audit because a superficial panel-only change would misrepresent functionality. Next implementation should first add an explicit Army mode state and dedicated arena/combat loop, then connect class-specific units, formation commands, active abilities, and persistent branching upgrades. Keep tower modes' four-defense prep flow separate.
- Latest confirmed APK remains workflow #119, successful; run #118 was cancelled. Build packaging is not device gameplay validation.


## Fifth work session — persistent soldier specializations (2026-11-30)
- Added persistent `extra.unitSpecializations` storage with safe default initialization in `game.js`.
- Replaced the misleading soldier control panel (which showed deployed counts/removal despite deployment being unavailable) with a class loadout panel for infantry, archers, and swordsmen.
- Each class now has two named specialization choices with descriptions and bonuses; choices unlock at class level 3, are saved through `saveExtra()`, and are restored on reopening the panel. Added responsive styling in `style.css`.
- This is a real persistent progression/loadout foundation, not a claim that the Army battle mode is playable. Specialization bonuses are currently descriptive and are not yet applied to combat stats because soldier deployment/combat is still disabled. The next step is a separate Army battle loop and wiring the selected specialization into actual unit stats.
- Commits: `aaf4e9f7644ac65e6b4173ddbc191ebb73a0a10b` (logic), plus the following style commit.


## Sixth work session — calculated soldier progression stats (2026-11-30)
- Added `unitCombatStats(type)` to derive a class's health, damage, attack rate, and range from its permanent level and selected specialization.
- Each level now contributes +12% health, +10% damage, and +6% attack rate. Class branches apply distinct modifiers: infantry Guardian +30% health / Vanguard +25% damage; archer Marksman +22% range and +18% damage / Volley +30% attack rate; swords Duelist +25% attack rate and +12% damage / Bulwark +30% health.
- The soldier loadout panel now displays the calculated stat preview for each class; added compact styling. Values are calculated from saved progression, so changing a specialization updates the displayed combat profile immediately.
- Important limitation: this stat calculation is not yet connected to a playable Army battle loop because soldier deployment/combat remains disabled. Do not claim units are fighting or that these bonuses affect the existing tower-defense modes.
- Commits: `e6cd82830437546de6fdf8edff67a5518d0eb07c` (logic), plus the following style commit.


## Seventh work session — survival architecture recheck (2026-11-30)
- Re-fetched the latest `game.js` from `ultra-update` before planning further implementation.
- Confirmed Survival is still not map-free: `playMode()` selects a random `ROUTES[]`, calls `setMap(stage.wp)`, then opens the same four-defense `showPrep()` flow. `buildWorld()` paints the route and `update()` advances enemies along `pos(d,total)`. Therefore removing only the map screen or changing its label would not satisfy the user's request.
- Confirmed Survival currently uses the tower-defense wave/spawn system and ends on life loss; it is endless in wave count but remains a route-defense mode. A genuinely mapless Survival requires a separate arena/enemy movement and targeting model, not a cosmetic edit to `playMode()`.
- No gameplay code was changed in this audit: the next safe implementation should introduce a dedicated Survival arena state and movement/combat path, while preserving the existing map-based modes. Avoid claiming mapless Survival until that loop is implemented and tested.
- Latest checked workflow: #125 succeeded for commit `7977f9170f39497703de10f9b4199fb8537d5218`; artifact `Jungle-Siege-APK-debug` exists (13,954,063 bytes). This is packaging verification only, not device/gameplay validation.
- Current user-requested checkpoint counter: 9/10; create the durable checkpoint after one more user message saying “كمل شغل”.

## Eighth work session — survival combat implementation planning (2026-11-30)
- Re-inspected the actual movement and tower targeting sections of `game.js` before making a survival change.
- Confirmed the shared tower targeting loop uses enemy world coordinates and can support a central-arena survival variant, but enemy movement, spawn positions, map painting, and pointer placement are currently coupled to the route grid.
- No gameplay code change was made in this session: a safe implementation needs coordinated changes to enemy spawn coordinates, arena movement/goal handling, route-free terrain rendering, and defense placement restrictions. A partial edit to `playMode()` alone would create broken or invisible enemies.
- Checkpoint counter is now 8/10; two more user continuation messages remain.

## Ninth work session — first route-free Survival arena implementation (2026-11-30)
- Implemented and committed a dedicated Survival arena path in `game.js` (`252989fc4608527b704ff51732b738ba5b1f263c`). Survival no longer selects a random `ROUTES[]` or calls `setMap()`; it clears route geometry and keeps the existing defense/ability preparation flow.
- Added a central crystal core landmark. Survival enemies now spawn from randomized arena edges and move directly toward the core instead of traversing waypoint paths. A core breach costs player lives; endless wave scaling and existing tower targeting/shots are retained.
- Map-based campaign/challenge/boss continue to use their existing `setMap()` routes. Since Survival leaves the route set empty, the existing placement check permits placing selected defenses around the arena.
- Important verification limit: source edits are committed, but no browser/device playtest has yet confirmed balance, camera framing, edge spawning, tower placement, or ability targeting in the APK. Inspect the new Actions run and fix any build/test failures before calling this release-ready.
- Current user-requested checkpoint counter: 9/10; one more user continuation message remains before creating the durable checkpoint.


---

## Continuity update — 2026-12-29 (authoritative current handoff)

### Important identity correction
- This is the **original JUNGLE SIEGE Tower Defense game**. The user explicitly confirmed the name remains JUNGLE SIEGE.
- Do not interpret the project as a new global strategy game. Do not use Godot or the accidental `strategy-rebuild` branch as the project's development base.
- Continue the existing game on `ultra-update` only. Do not modify `main` or merge PR #3 without explicit approval.

### Latest branch state checked
- Current branch head at review: `da07f58a4a0be91c143189f01a023f6a9fe41561`.
- Commit message: `Fix Soldier Arena APK asset bundling and orientation`.
- Files include `soldier-arena.js`, `game.js`, `index.html`, `style.css`, Android wrapper and GitHub Actions workflows.
- User personally reported that the APK installed/opened and the Soldier Arena entry button opened the arena. The user then said the arena design itself was very poor. Treat entry as user-confirmed for the tested APK; do not treat design quality as accepted.
- Latest checked APK workflow run #175 was cancelled; latest Pages deployment run #106 failed. Do not claim either succeeded.

### New continuity documents
- `MEMORY_ARCHIVE.md`: long-form project memory and confirmed constraints.
- `SOLDIER_ARENA_SPEC.md`: current Soldier Arena code facts, user-approved direction, design gaps and open questions.
- `CONTINUITY_PROTOCOL.md`: process for carrying context from this chat to the next and every later chat.
- `HANDOFF_PROMPT.md`: copy-ready message for the next conversation.

### Immediate next task
Do not immediately make another blind code change. First review the Soldier Arena with the user’s design feedback, establish the exact visual/interaction problems, propose a complete improved layout, then implement on `ultra-update`. Keep all protected Tower Defense modes intact. Build and verify the APK workflow, then ask for phone testing and record the result.

### Source of truth
Read `MEMORY_ARCHIVE.md`, `SOLDIER_ARENA_SPEC.md`, `CONTINUITY_PROTOCOL.md`, `NOTES.md`, and `HANDOFF_PROMPT.md` before continuing. This 2026-12-29 section supersedes stale 2026-11-30 "latest" labels above wherever they conflict; historical entries remain as history.
