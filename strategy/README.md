# JUNGLE SIEGE — Godot strategy project

This directory is the isolated home of the new strategy game. The legacy Tower Defense implementation remains at the repository root and is not part of this Godot project.

## Current stage
Architecture and data-contract foundation. No playable scene, imported world map, verified historical dataset, or Android build is included yet.

## Planned structure
- `project.godot` — Godot project entry point and project settings.
- `scenes/` — menu, world map, country/region interaction, and gameplay scenes.
- `scripts/` — domain logic and presentation controllers, kept separate.
- `data/schemas/` — machine-readable contracts for scenario, country, and region records.
- `data/scenarios/` — scenario-specific political/geographic state and dataset manifests.
- `data/countries/` — stable country identity records.
- `data/regions/` — scenario-addressable region records.
- `assets/` — only assets used by the new project.
- `docs/` — technical architecture and implementation decisions.

## Data principles
1. Stable IDs are used for references; translated display names are not identifiers.
2. Country identity is separate from scenario-specific state.
3. Borders, ownership, leaders, and political status are scenario-dependent.
4. Population and demographic values require year, geography, source, and confidence metadata.
5. Unknown values stay unknown; do not fill gaps with invented numbers.
6. Cross-references must be validated before a dataset is considered usable.

See [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md) for the initial domain model and implementation order.
