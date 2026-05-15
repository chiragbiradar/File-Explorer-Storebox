# ADR 0001: Tab System with Preview/Keep and localStorage Persistence

## Status
Accepted

## Context
The assignment requires a VS Code-style file explorer with file content editing. We need to decide:
1. How files open from the tree view (single-click vs double-click behavior)
2. How many files can be open simultaneously
3. How unsaved changes are handled
4. Whether state survives page refresh

## Decision

### Tab Behavior
- **Single-click** on a File in the Tree View opens it as a **Preview Tab** (temporary).
- **Double-click** on a File converts it to a **Kept Tab** (persistent).
- Only **one Preview Tab** exists at a time. Opening another File via single-click replaces the existing Preview Tab.
- **Unlimited Kept Tabs** are allowed.
- Closing a tab **auto-saves** the file content (no prompt).

### Persistence
- All file system state (tree structure + file contents) is persisted to **localStorage**.
- State is restored on page load.
- If localStorage is empty or corrupted, fall back to `initialData.ts`.

## Consequences

### Positive
- Matches VS Code behavior closely, which is the assignment reference.
- Users don't lose work on accidental refresh.
- Preview Tab reduces clutter when browsing files.
- Auto-save on close is simple and avoids modal complexity.

### Negative
- localStorage has a ~5MB limit. Large files or deep trees could hit this.
- No multi-device sync (out of scope for this assignment).
- Auto-save on close means users cannot discard changes intentionally.
- Preview Tab logic adds complexity to tab state management.

## Alternatives Considered

1. **No Preview Tab, all tabs are Kept** — Simpler but doesn't match VS Code and clutters the tab bar when browsing.
2. **Prompt on close for unsaved changes** — More control for users but adds modal complexity and deviates from "auto-save" requirement.
3. **IndexedDB instead of localStorage** — Higher capacity and better structure, but overkill for a take-home assignment.
4. **No persistence** — Simpler code but poor UX; refresh loses all work.
