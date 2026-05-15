# ADR 0006: localStorage Persistence with Single JSON Blob

## Status
Accepted

## Context
The application must survive page refreshes without losing user data. We need to decide the storage format, recovery strategy, and save frequency.

## Decision

### Storage Format
A single JSON blob stored in `localStorage` under the key `storebox-explorer`. The blob contains:
- `tree`: The File and Folder hierarchy
- `contents`: The Content Store (file ID → text content map)
- `tabs`: Tab State (open tabs, preview tab, active tab)
- `ui`: UI State (expanded folder IDs, selected node ID)

### First Load
If `localStorage` is empty or missing, initialize from `initialData.ts` (starter sample tree with `src/`, `components/`, `App.tsx`, `package.json`).

### Parse Failure Recovery
If `localStorage` contains invalid JSON or throws on parse, **reset to starter sample tree**. No error screen; silently recover to a known-good state.

### Invalid Reference Recovery
If persisted state contains references to file IDs that no longer exist in the tree (e.g., an open tab for a deleted file), **silently discard the invalid references** and keep the valid state.

### Auto-Save Frequency
- **Content changes:** Debounced save (300ms after last keystroke) to avoid excessive `localStorage` writes.
- **Structural changes:** Immediate save on create, delete, or rename.
- **UI state changes:** Immediate save on expand/collapse, tab switch, or selection change.

## Consequences

### Positive
- Single key simplifies storage management and atomic updates.
- Starter sample tree gives users something to interact with immediately.
- Parse-failure reset ensures the app never gets stuck in a broken state.
- Invalid-reference recovery prevents dangling tabs or corrupted UI.
- Debounced content saves balance durability with performance.

### Negative
- Single blob means all state is read/written together; large trees could cause UI jank during serialization.
- `localStorage` has a ~5MB limit; very large files or deep trees could hit this.
- Silent recovery on parse failure means users lose data without warning.
- No versioning or migration strategy; changing the state shape in the future will break existing stored data.

## Alternatives Considered

1. **Separate keys per state slice** — Rejected: more complex to keep in sync; risk of partial corruption.
2. **IndexedDB** — Rejected: higher capacity but overkill for assignment scope; adds async complexity.
3. **No UI state persistence** — Rejected: losing expanded folders and open tabs on refresh is poor UX.
4. **Save only on explicit user action** — Rejected: contradicts the auto-save requirement; users expect data to survive refresh.
