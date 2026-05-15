# Complete VS Code-Style File Explorer

## Status
ready-for-agent

## Problem Statement

The Storebox File Explorer assignment requires a fully functional VS Code-style file explorer with file and folder management, content editing, tab system, keyboard navigation, and persistence. The current codebase has a basic tree view with create/rename/delete operations, but is missing the core features that make it a true file explorer: tab-based file editing, content persistence, keyboard navigation, and proper state architecture. The existing implementation also has behavior mismatches with the documented architectural decisions (ADRs) and lacks CSS Modules, proper state slicing, and localStorage persistence.

## Solution

Build a complete VS Code-style file explorer that supports:
- Hierarchical file and folder tree with expand/collapse
- Tab-based file editing with preview and kept tabs
- Plain textarea editor styled like VS Code
- Full keyboard navigation (arrow keys, F2, Delete)
- localStorage persistence with recovery
- Proper state architecture with three independent slices
- CSS Modules for scoped styling
- Edge case handling (duplicate names, empty names, deleted open files)

## User Stories

1. As a user, I want to see a file tree in the sidebar so that I can browse my project structure.
2. As a user, I want to click a folder's chevron to expand or collapse it so that I can control what I see.
3. As a user, I want to click a folder's name to select it without expanding it so that I can create items inside it.
4. As a user, I want to click a file's name to open it in a preview tab so that I can quickly view its contents.
5. As a user, I want to double-click a file to open it in a kept tab so that it stays open while I browse other files.
6. As a user, I want to see tabs for all open files so that I can switch between them.
7. As a user, I want to close a tab so that I can clean up my workspace.
8. As a user, I want to edit a file's contents in a textarea so that I can modify my code.
9. As a user, I want unsaved changes to be indicated with a dot on the tab so that I know what needs saving.
10. As a user, I want my changes to auto-save when I close a tab so that I don't lose work.
11. As a user, I want to create a new file by clicking a button so that I can add files to my project.
12. As a user, I want to create a new folder by clicking a button so that I can organize my files.
13. As a user, I want new items to be created inside the selected folder so that they go to the right place.
14. As a user, I want new items created while a file is selected to appear as siblings in the same parent folder so that the behavior is predictable.
15. As a user, I want to rename a file or folder by pressing F2 or double-clicking so that I can give things meaningful names.
16. As a user, I want duplicate names to be automatically suffixed so that I don't get errors.
17. As a user, I want empty names on creation to default to "New File" or "New Folder" so that the app doesn't break.
18. As a user, I want empty names on rename to cancel the operation so that I don't accidentally erase names.
19. As a user, I want to delete a file or folder with a confirmation dialog so that I don't accidentally lose work.
20. As a user, I want deleting an open file to close its tab automatically so that the UI stays consistent.
21. As a user, I want to navigate the tree with arrow keys so that I can work without a mouse.
22. As a user, I want to press F2 to rename the selected node so that I can work efficiently.
23. As a user, I want to press Delete to remove the selected node so that I can work efficiently.
24. As a user, I want my project to survive a page refresh so that I don't lose work.
25. As a user, I want the app to recover gracefully if stored data is corrupted so that I'm not stuck with a broken app.
26. As a user, I want folders to be listed before files and both to be alphabetical so that I can find things easily.
27. As a user, I want file-type-specific icons so that I can identify files at a glance.
28. As a user, I want a dark theme that looks like VS Code so that the app feels professional.
29. As a user, I want basic ARIA attributes so that screen readers can navigate the tree.
30. As a user, I want the app to start with sample data on first visit so that I can see how it works immediately.

## Implementation Decisions

### State Architecture: Three Independent Slices

The application state is divided into three independent slices managed within React Context:

1. **Tree State** — The hierarchical File and Folder structure, selected node, inline editing flags, and expansion states.
2. **Tab State** — Which Files are open, which is the Preview Tab, which are Kept Tabs, and which Tab is active.
3. **Editor State** — The Content Store (Map<string, string> keyed by file ID) and dirty-state tracking per open File.

This separation prevents editor typing from re-rendering the tree and keeps each slice focused and testable.

### Tab Behavior

- **Single-click** on a File in the Tree View opens it as a **Preview Tab** (temporary). Opening another File via single-click replaces the existing Preview Tab.
- **Double-click** on a File converts it to a **Kept Tab** (persistent).
- Only **one Preview Tab** exists at a time. **Unlimited Kept Tabs** are allowed.
- Closing a tab **auto-saves** the file content (no prompt).
- An **unsaved indicator dot** appears on tabs with modified content.

### Tree Click Behavior

- **Clicking a node name** (File or Folder) → Selects the node. For Folders, this does NOT change expansion state.
- **Clicking the Chevron arrow** next to a Folder name → Toggles expansion/collapse. This does NOT change selection.
- **Create target resolution:**
  - If a Folder is selected → create inside that Folder.
  - If a File is selected → create as a sibling in the File's parent Folder.
  - If nothing is selected → create at root level.

### Editor

The main content area uses a plain HTML `<textarea>` styled to resemble VS Code's editor:
- Dark background matching the theme
- Monospace font
- No border, no outline on focus
- Full width and height of the editor pane
- No line numbers, no syntax highlighting

Explicitly excludes Monaco Editor, CodeMirror, and any other heavy editor dependencies.

### Persistence

A single JSON blob stored in `localStorage` under the key `storebox-explorer`. The blob contains tree, contents, tabs, and UI state.

- **First load:** Initialize from `initialData.ts` (starter sample tree).
- **Parse failure:** Reset to starter sample tree.
- **Invalid references:** Silently discard invalid references during recovery.
- **Auto-save frequency:**
  - Content changes: Debounced save (300ms after last keystroke).
  - Structural changes: Immediate save on create, delete, or rename.
  - UI state changes: Immediate save on expand/collapse, tab switch, or selection change.

### Keyboard Navigation

| Feature | Behavior |
|---------|----------|
| ↑ / ↓ | Navigate to previous/next visible node |
| → | Expand collapsed Folder, or move to first child if already expanded |
| ← | Collapse expanded Folder, or move to parent if already collapsed |
| F2 | Start renaming the selected node |
| Delete | Delete selected node with confirmation dialog |
| Tab | Basic focus navigation between buttons, tree, editor |

ARIA attributes: `role="tree"`, `role="treeitem"`, `aria-expanded`, `aria-selected`.

### Edge Case Policies

- **Deleting an open File:** Tab closes automatically.
- **Duplicate names:** Auto-suffix with incrementing number in parentheses (`New File (1)`, `New File (2)`).
- **Empty names on create:** Default to `New File` or `New Folder`.
- **Empty names on rename:** Cancel operation, revert to original name.

### Tree Sorting

At every sibling level, Folders are listed first, followed by Files. Both groups are sorted alphabetically by name (case-insensitive).

### Icon System

Use `lucide-react` as the icon library. Provide file-type-specific icons based on file extension. Folders have distinct open and closed icons.

### CSS Architecture

- **Global styles (`index.css`):** Reset, theme variables, body styles only.
- **Component styles:** CSS Modules (`.module.css`) co-located with components.
- **Theme:** Dark only (VS Code style). No light/dark toggle.

### Modules to Build/Modify

1. **Tree State Module** — File tree structure, selection, expansion, inline editing, CRUD operations, sorting, sibling creation resolution.
2. **Tab State Module** — Preview/kept tab tracking, active tab, tab closing, unsaved indicator logic.
3. **Editor State Module** — Content Store (file ID → content map), dirty tracking, auto-save triggers.
4. **Persistence Module** — localStorage read/write, serialization, deserialization, corruption recovery, debounced saves.
5. **Keyboard Navigation Module** — Visible node list derivation, arrow key handlers, F2, Delete, focus management.
6. **Tree View Component** — Recursive rendering, chevron interaction, ARIA attributes, selection highlighting.
7. **Tab Bar Component** — Tab list rendering, close buttons, active tab highlighting, unsaved dots.
8. **Editor Component** — Textarea with VS Code styling, content binding, onChange handlers.
9. **Toolbar Component** — New File and New Folder buttons with icon integration.
10. **Edge Case Handler Module** — Duplicate name detection, auto-suffix, default name assignment, empty name cancellation.

## Testing Decisions

### What Makes a Good Test

Tests should verify **external behavior**, not implementation details. For example:
- "Clicking New File creates a visible file node" — good (behavior).
- "Clicking New File calls `addNodeToParent` with the correct arguments" — bad (implementation detail).

### Modules to Test

1. **Tree State Module** — Test CRUD operations, sorting, sibling resolution, edge cases (duplicates, empty names).
2. **Tab State Module** — Test preview/kept tab transitions, tab closing, unsaved indicator logic.
3. **Editor State Module** — Test content updates, dirty tracking, auto-save triggers.
4. **Persistence Module** — Test serialization round-trip, corruption recovery, invalid reference handling.
5. **Keyboard Navigation Module** — Test visible node list derivation, arrow key movement logic.
6. **Edge Case Handler Module** — Test duplicate name suffixing, default name assignment, empty name cancellation.

### Test Framework

Use **Vitest** (aligns with Vite ecosystem) with **React Testing Library** for component tests and **@testing-library/user-event** for interaction tests.

### Prior Art

No existing tests in the codebase. This is a greenfield testing setup.

## Out of Scope

- Syntax highlighting in the editor
- Monaco Editor, CodeMirror, or any heavy editor dependency
- Light/dark theme toggle
- Drag-and-drop file reordering
- Multi-select in the tree
- Search/filter in the tree
- File content search
- Git integration
- File system integration (this is an in-memory explorer)
- Right-click context menus
- Advanced accessibility features (live regions, virtualized accessibility)
- Full roving tabindex / complex focus management
- Ctrl+N / Ctrl+Shift+N keyboard shortcuts (optional nice-to-have, not required)
- Undo/redo system
- Multi-cursor editing
- Code folding, auto-indent, bracket matching

## Further Notes

- The assignment explicitly bans ready-made file-tree libraries (react-arborist, rc-tree, react-complex-tree). All tree rendering must be custom-built.
- The assignment requires chat history submission. All interactions with Command Code must be logged to `storebox-app/chat-history.md`.
- The starter sample tree should include files with actual content so users can immediately experience the editor.
- Performance consideration: The visible node list for keyboard navigation should be derived from the tree state and expanded folders, not computed on every keypress by traversing the tree.
- The `FileSystemNode` type should not include a `content` field — content lives in the separate Content Store to prevent tree re-renders on typing.
