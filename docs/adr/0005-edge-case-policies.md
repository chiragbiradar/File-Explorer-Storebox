# ADR 0005: Edge Case Policies — Deleted Open Files, Duplicate Names, Empty Names

## Status
Accepted

## Context
The file explorer must handle edge cases gracefully to prevent data loss, user confusion, or broken UI states. Three specific scenarios need explicit policies.

## Decision

### Deleting a File That Is Open in a Tab
When a File is deleted from the Tree View while it has an open Tab (Preview or Kept), the Tab **closes automatically**. The content is removed from the Content Store. No confirmation beyond the standard delete confirmation is required.

### Duplicate Names in the Same Folder
When creating or renaming a node results in a duplicate name within the same parent Folder, the system **auto-suffixes** the name with an incrementing number in parentheses: `New File`, `New File (1)`, `New File (2)`. This applies to both Files and Folders.

### Empty Names on Create
If a user creates a new File or Folder and confirms with an empty or whitespace-only name, the system assigns a **default name** (`New File` or `New Folder`) instead of canceling the creation.

### Empty Names on Rename
If a user renames an existing File or Folder and confirms with an empty or whitespace-only name, the rename operation is **canceled** and the original name is preserved.

## Consequences

### Positive
- Auto-closing tabs on file deletion keeps the tab bar consistent with the tree.
- Auto-suffixing prevents name collisions without blocking the user.
- Default names on create ensure every created node has a valid name.
- Canceling empty renames protects existing names from accidental erasure.

### Negative
- Auto-closing tabs may surprise users who expected the content to persist.
- Auto-suffixing can produce cluttered names if users repeatedly create without renaming.
- No undo mechanism means accidental deletes or renames are permanent.

## Alternatives Considered

1. **Keep tab open after file deletion** — Rejected: creates a dangling tab with no corresponding tree node, complicating state synchronization.
2. **Prevent duplicate names entirely** — Rejected: blocking creation is frustrating; auto-suffix is a smoother UX.
3. **Cancel creation on empty name** — Rejected: leaves the user with no feedback; default name is clearer.
4. **Allow empty names on rename** — Rejected: empty names are invalid and break the UI.
