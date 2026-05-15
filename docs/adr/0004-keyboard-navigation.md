# ADR 0004: Keyboard Navigation in Tree View

## Status
Accepted

## Context
The Tree View must support keyboard navigation to feel like a real IDE explorer. We need to decide the scope of keyboard features and how to implement them efficiently.

## Decision

Implement the following keyboard features in the Tree View:

| Feature | Behavior | Priority |
|---------|----------|----------|
| ↑ / ↓ | Navigate to previous/next visible node | Must |
| → | Expand collapsed Folder, or move to first child if already expanded | Must |
| ← | Collapse expanded Folder, or move to parent if already collapsed | Must |
| F2 | Start renaming the selected node | Must |
| Delete | Delete selected node with confirmation dialog | Must |
| Tab | Basic focus navigation between buttons, tree, editor | Must |
| ARIA | `role="tree"`, `role="treeitem"`, `aria-expanded`, `aria-selected` | Must |
| Ctrl+N / Ctrl+Shift+N | New file / new folder shortcuts | Optional (nice-to-have) |

Explicitly skip:
- Roving tabindex / complex focus management
- Full screen-reader live regions
- Keyboard drag-and-drop
- Virtualized accessibility

### Implementation Strategy
Maintain a derived `visibleNodeIds: string[]` array computed from the tree state and expanded Folders. This array powers ↑/↓ navigation without traversing the tree on every keypress.

## Consequences

### Positive
- Tree feels like a professional IDE component.
- Low implementation cost with `visibleNodeIds` derivation.
- ARIA attributes provide basic accessibility without heavy investment.
- Confirmation dialog on Delete prevents accidental data loss.

### Negative
- `visibleNodeIds` must be recomputed on every expand/collapse or tree mutation.
- Cross-platform shortcut handling (Ctrl vs Cmd) adds minor complexity for optional shortcuts.
- Confirmation dialog is a modal, which requires additional component and state.

## Alternatives Considered

1. **Full roving tabindex with arrow keys** — Rejected: too complex for assignment scope; standard Tab focus is sufficient.
2. **No keyboard navigation** — Rejected: would feel like a toy, not an IDE.
3. **Ctrl+N as must-have** — Rejected: browser conflicts (Ctrl+N opens new window) make it unreliable; better to skip than ship a broken shortcut.
