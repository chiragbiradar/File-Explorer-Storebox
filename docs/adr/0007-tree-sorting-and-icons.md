# ADR 0007: Tree Sorting and Icon System

## Status
Accepted

## Context
The Tree View needs visual polish to match a VS Code-style explorer. Two decisions: how nodes are ordered, and what icons represent them.

## Decision

### Tree Sorting
At every sibling level, Folders are listed first, followed by Files. Both groups are sorted alphabetically by name (case-insensitive). This matches VS Code behavior and keeps the tree predictable.

### Icon System
Use `lucide-react` as the icon library. Provide file-type-specific icons based on file extension (e.g., React icon for `.tsx`, CSS icon for `.css`, JSON icon for `.json`). Folders have distinct open and closed icons. Emojis and the unused `icons.svg` sprite sheet are removed.

## Consequences

### Positive
- Alphabetical sorting with folders-first is instantly familiar to VS Code users.
- `lucide-react` provides consistent, professional SVG icons with minimal bundle impact (~20KB).
- File-type icons make file identification faster.
- Removing emojis and unused assets cleans up the codebase.

### Negative
- Adds one dependency (`lucide-react`).
- File-type icon mapping requires maintenance when new extensions are introduced.
- Sorting on every render requires a stable sort or memoization to avoid performance issues in large trees.

## Alternatives Considered

1. **Mixed alphabetical sorting** — Rejected: folders-first is standard IDE behavior.
2. **No sorting (creation order)** — Rejected: becomes chaotic as users create and delete items.
3. **Emoji icons** — Rejected: inconsistent across platforms, not professional.
4. **Custom SVG sprite sheet** — Rejected: `icons.svg` exists but is unused; maintaining a custom sprite is more work than `lucide-react`.
5. **Inline SVG components** — Rejected: duplicates effort that `lucide-react` already solves.
