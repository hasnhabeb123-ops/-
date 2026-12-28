# Technical Architecture — JUNGLE SIEGE

Status: initial proposal derived from the approved project vision. Items marked **open** are not final game-design decisions.

## 1. Runtime architecture

Use a data-driven, layered Godot architecture:

- **Presentation layer**: map rendering, UI, input, camera, selection highlights.
- **Application layer**: commands initiated by the player and turn/time progression.
- **Domain layer**: country, region, scenario, diplomacy, economy, research, population, and military rules.
- **Data layer**: versioned JSON datasets, schemas, provenance, and save-game serialization.

Presentation code must not directly mutate canonical world data. Player actions should pass through command/services, validate preconditions, then apply state changes. This makes later AI, multiplayer, save/load, and UI changes less invasive.

## 2. Core entities and relationships

### Country identity
A country record represents a reusable country identity, not a timeless set of borders. It contains:
- stable ID (for example, an internal slug);
- canonical names and localized display names;
- optional historical aliases;
- optional ISO codes where applicable;
- references to metadata, not scenario ownership.

### Scenario
A scenario defines a time slice and the world configuration for that playthrough:
- stable scenario ID, title, start date/year, and calendar/time model;
- references to country and region records;
- scenario-specific country states;
- scenario-specific region ownership/control;
- leaders and government configuration with validity dates and source metadata;
- border/adjacency graph for that scenario;
- dataset version and source manifest.

A modern map must not be reused as the authoritative border layout for WWI or WWII.

### Region
A region is a playable geographic unit within a scenario. It has:
- stable region ID scoped by scenario (or a globally stable ID if later data supports it);
- owning country and, separately where needed, controlling country;
- neighboring region IDs;
- optional parent administrative area;
- geometry reference (not embedded geometry in the first schema);
- strategic/economic attributes only when sourced or explicitly designed.

Ownership and control are separate because occupation, disputed status, and temporary control may differ.

### Country scenario state
A country’s state within a scenario includes:
- government type and stability;
- leader references and validity interval;
- treasury, resources, production, and other simulation state (runtime/save data);
- diplomatic relations, treaties, transit rights, sanctions;
- military and research state.

The initial data contract separates historical starting facts from mutable gameplay state. Runtime values belong in a new game/save state, not in immutable source records.

## 3. Initial JSON data contracts

The JSON Schema files under `data/schemas/` define the first record shapes:
- `country.schema.json`
- `region.schema.json`
- `scenario.schema.json`

These are contracts, not populated historical datasets. Do not treat example placeholders or missing fields as factual country data.

### Demographic provenance
Any population, religion, denomination, or social-composition observation should carry:
- reference year or date range;
- geographic scope and boundary basis;
- value and unit;
- source name and URL or publication identifier;
- method/estimate notes and confidence where available.

A scenario loader should reject or flag observations that cannot be matched to the scenario's geography/time context. Do not fabricate demographic percentages.

## 4. Recommended project layout

```text
strategy/
  project.godot
  README.md
  scenes/
    boot/
    main_menu/
    world_map/
    country/
  scripts/
    core/
    domain/
    services/
    ui/
  data/
    schemas/
    countries/
    regions/
    scenarios/
  assets/
    maps/
    ui/
    fonts/
  docs/
    TECHNICAL_ARCHITECTURE.md
```

Keep all new game files under `strategy/`. Do not edit the legacy root-level HTML/JS/CSS, Android wrapper, or the `ultra-update` branch as part of this project.

## 5. Initial loading and validation pipeline

1. Read the selected scenario manifest.
2. Load referenced country and region records.
3. Validate required IDs and schema shape.
4. Validate references: every region owner/controller and neighbor must resolve.
5. Validate graph consistency: adjacency should be reciprocal unless a documented one-way movement rule is intentionally introduced.
6. Validate date ranges for leaders, governments, and demographic observations.
7. Build an in-memory world model.
8. Expose read-only query methods to map/UI systems; mutate through domain commands.

A failed validation should produce a useful error report and stop loading the affected dataset rather than silently dropping records.

## 6. Proposed implementation order

1. Review and test the country/region/scenario data contracts.
2. **Added:** a synthetic two-country/three-region fixture and a GDScript cross-reference validator.
3. **Added:** a JSON loader and a Boot scene configured as the Godot main scene; it loads the synthetic fixture and displays validation output when run.
4. Add a simple interactive region graph before importing a full world map.
5. Add map geometry and country selection.
6. Add a minimal playable loop.
7. Add one integrated economy slice, then expand diplomacy, research, population, and military.

## 7. Open decisions

These remain open and must not be silently decided by implementation:
- first playable scenario and initial country set;
- turn-based versus continuous time and time-step length;
- geographic granularity and source of map geometry;
- how contested territory and overseas territories are represented;
- government model details (including the earlier “option 2” whose full description is not present in the current authoritative notes);
- meaning of the previously selected “Plan A” where its details are not recorded;
- save format and offline/online requirements;
- combat and logistics simulation depth.

## 8. Verification policy

A file being committed to GitHub does not mean it has been imported, opened, or run in Godot. Godot editor validation, runtime validation, and Android export will be reported separately and only after they are actually performed.

## 9. Fixture and validator implementation note — 2026-12-28

A synthetic fixture is stored under `data/fixtures/test_world/`, with its country, region, and scenario records under the corresponding data directories. `scripts/core/world_data_validator.gd` checks declared IDs, duplicate IDs, scenario membership, ownership/controller references, neighbor references, and reciprocal adjacency. It does not perform full JSON Schema validation. The script and fixture have been committed but have not yet been executed in Godot; runtime correctness remains unverified.

## 10. Boot path — committed, not yet run

`scenes/boot/boot.tscn` and `scenes/boot/boot.gd` form the first startup screen. `scripts/core/world_data_loader.gd` reads the scenario manifest and its referenced country/region JSON files, then calls `WorldDataValidator`. `project.godot` points to this Boot scene. This startup path is committed to GitHub but has not been opened or executed in the Godot editor/runtime; parsing and runtime behavior remain unverified.
