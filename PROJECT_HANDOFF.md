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
- The user explicitly requested a backup after every 10 messages saying “كمل شغل”. Current cycle count: 3/10 (three user messages saying “كمل شغل” have been received in this cycle).
- At 10/10, create a durable GitHub checkpoint and provide the branch ZIP/archive link and a concise handoff report.
- Work does not continue in the background after a response. Only report actions actually completed in the current session.
- Be honest about build success versus real device/gameplay testing.
