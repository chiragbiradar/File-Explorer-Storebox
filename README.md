# Storebox File Explorer

A fully functional VS Code-style file explorer built with React, TypeScript, and Vite. Features a tree view with tab-based editing, keyboard navigation, and localStorage persistence.

## Features

- **Tree Navigation** — Recursive folder/file tree with expand/collapse
- **Tab System** — Preview tabs (single-click) and kept tabs (double-click)
- **Editor** — Plain textarea with VS Code-style dark theme
- **Keyboard Navigation** — Arrow keys, F2 rename, Delete with confirmation
- **Persistence** — Full state saved to localStorage with corruption recovery
- **Edge Cases** — Auto-suffix duplicates, default names, tab auto-close on delete

## Tech Stack

- React 19 + TypeScript
- Vite 8
- CSS Modules (scoped styling)
- Vitest + React Testing Library (54 tests)
- lucide-react (icons)
- No external file-tree or editor libraries

## Quick Start

```bash
cd storebox-app
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run test` | Run tests in watch mode |
| `npm run test:run` | Run tests once |
| `npm run lint` | Run ESLint |

## Project Structure

```
storebox-app/
  src/
    components/          - React components
      FileTree.tsx       - Recursive tree with keyboard nav
      FileTreeItem.tsx   - Individual node (select, expand, edit)
      TabBar.tsx         - Tab bar with preview/keep tabs
      Editor.tsx         - Textarea editor
      Toolbar.tsx        - New File / New Folder buttons
    context/
      FileTreeContext.tsx - All state (tree, tabs, editor)
    utils/
      fileSystem.ts      - Tree CRUD, sorting, navigation
      persistence.ts     - localStorage serialize/deserialize
    types/
      fileSystem.ts      - TypeScript types
    data/
      initialData.ts     - Starter sample tree
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `↑` / `↓` | Navigate tree |
| `←` | Collapse folder / go to parent |
| `→` | Expand folder / go to first child |
| `F2` | Rename selected node |
| `Delete` | Delete selected node (with confirm) |

## Architecture Decisions

See `docs/adr/` for detailed architecture decision records:
- Tab system with preview/keep semantics
- Separate content map (not on tree nodes)
- CSS Modules for scoped styling
- localStorage JSON blob with recovery

## Testing

```bash
npm run test:run
```

54 tests across 4 test files covering tree utilities, persistence, context behavior, and full app integration.

## Assignment

Built as the Storebox Frontend Engineer Assignment — a VS Code-style file explorer with all basic features functional and secure, using best practices and test-driven development.
