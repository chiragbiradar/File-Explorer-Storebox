# ADR 0002: Tree View Click Behavior — Separate Selection from Expansion

## Status
Accepted

## Context
The Tree View must support three distinct operations: selecting a node, expanding/collapsing a Folder, and creating new nodes inside a selected parent. The initial implementation conflated selection and expansion: single-clicking a Folder both selected it and toggled its expand state. This created two bugs:

1. Users could not keep a Folder selected without repeatedly expanding/collapsing it.
2. The "create inside selected folder" workflow was unpredictable because selection state changed on every click.

## Decision

Separate the two concerns:
- **Clicking a node name (File or Folder)** → Selects the node. For Folders, this does NOT change expansion state.
- **Clicking the Chevron arrow next to a Folder name** → Toggles expansion/collapse. This does NOT change selection.
- **Create target resolution:**
  - If a Folder is selected → create inside that Folder.
  - If a File is selected → create as a sibling in the File's parent Folder.
  - If nothing is selected → create at root level.

## Consequences

### Positive
- Matches VS Code behavior exactly.
- Selection is stable and predictable.
- Create operations have an unambiguous target.
- Users can browse the tree without losing their selection context.

### Negative
- Requires a separate clickable Chevron element, slightly increasing component complexity.
- Touch/mobile users may find the Chevron tap target small (out of scope for desktop-focused assignment).

## Alternatives Considered

1. **Single-click toggles expand, double-click selects** — Rejected: violates standard UX conventions (double-click usually means "open" or "rename").
2. **Click anywhere on the row toggles expand for Folders** — Rejected: same problem as original — selection and expansion are coupled.
3. **Always expand on select, always collapse on deselect** — Rejected: too aggressive; users often want a Folder selected but collapsed to reduce visual clutter.
