# Storebox File Explorer — Domain Glossary

## Terms

### File
A named document that can be opened in the editor pane and has editable text content. Files are leaf nodes in the tree — they cannot contain children.

### Folder
A named container that can hold Files and other Folders. Folders can be expanded or collapsed in the tree view. Selecting a Folder does not open it in the editor.

### Editor Pane
The main content area where opened Files are displayed and their contents can be edited. Supports multiple open Files via a tab system.

### Tree View
The sidebar panel that displays the hierarchical File and Folder structure. Supports create, rename, delete, expand, and collapse operations.

### Tab
A UI element in the Editor Pane that represents one open File. Clicking a Tab switches focus to that File's content.

### Preview Tab
A temporary Tab opened by single-clicking a File in the Tree View. Opening another File via single-click replaces the Preview Tab. Double-clicking a File converts its Preview Tab into a Kept Tab.

### Kept Tab
A persistent Tab opened by double-clicking a File. Kept Tabs remain open until explicitly closed and survive navigation between other Tabs.

### Unsaved Indicator
A visual marker (dot) on a Tab indicating the File's content has been modified since it was last saved. Auto-save triggers when a Tab is closed.

### Content Store
A separate key-value map (`Map<string, string>`) where keys are File IDs and values are the File's text content. The Content Store is decoupled from the Tree View to prevent editor typing from re-rendering the tree.

### State Slices
The application state is divided into three independent slices managed within React Context:
1. **Tree State** — The hierarchical File and Folder structure (expanded/collapsed, selected node, inline editing).
2. **Tab State** — Which Files are open, which is the Preview Tab, which are Kept Tabs, which Tab is active.
3. **Editor State** — The Content Store and dirty-state tracking per open File.

### Selection
The act of highlighting a File or Folder in the Tree View. Selection is independent of expansion state. Clicking a Folder name selects it; clicking its Chevron does not.

### Chevron
A small arrow icon next to a Folder name in the Tree View. Clicking the Chevron toggles the Folder's expansion state without changing Selection.

### Sibling Creation
When a File is selected and the user clicks "New File" or "New Folder", the new node is created in the same parent Folder as the selected File (not inside the File itself, which is impossible).

### Editor
The main content area where a File's text content is displayed and edited. Implemented as a plain HTML `<textarea>` styled to resemble VS Code's editor (dark background, monospace font, no line numbers). No syntax highlighting or heavy editor dependencies.

### CSS Module
A scoped stylesheet file (`.module.css`) co-located with its React component. CSS Modules prevent class name collisions and keep component styles isolated. All component styling uses CSS Modules; global styles are limited to `index.css` (reset + theme variables only).

### Theme
The visual color scheme of the application. Dark theme only — no light/dark toggle. Colors match the VS Code dark palette.

### Visible Node List
A derived array of node IDs representing all FileSystemNodes currently visible in the Tree View (i.e., not inside a collapsed Folder). Used for efficient ↑/↓ arrow key navigation.

### Keyboard Navigation
Tree traversal via keyboard: ↑/↓ moves between visible nodes, → expands or descends into a Folder, ← collapses or ascends to the parent Folder. F2 triggers rename, Delete triggers deletion with confirmation.

### Auto-Suffix
When a new node is created with a name that already exists in the target Folder, the system automatically appends a numeric suffix (e.g., `New File`, `New File (1)`, `New File (2)`) to ensure uniqueness within that Folder.

### Default Name
When a user creates a new File or Folder and confirms without entering a name, the system assigns a default name (`New File` or `New Folder`) instead of canceling the operation.

### Persistence
The entire application state (Tree State, Content Store, Tab State, and UI state such as expanded Folders and selected node) is serialized to a single JSON blob and stored in `localStorage` under the key `storebox-explorer`. On first load or parse failure, the system initializes from the starter sample tree. Invalid references in persisted state are silently discarded during recovery.

### Auto-Save
File content changes are persisted to `localStorage` on a debounced basis (after a short pause in typing). Structural changes (create, delete, rename) trigger an immediate save.

### Tree Sorting
Folders are always listed before Files at each sibling level. Within each group, items are sorted alphabetically by name (case-insensitive).

### File Type Icon
A visual icon in the Tree View indicating the type of a File based on its extension (e.g., React icon for `.tsx`, CSS icon for `.css`, JSON icon for `.json`). Icons are rendered using the `lucide-react` icon library.
