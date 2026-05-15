# Storebox File Explorer

A VS Code-style file explorer built with React, TypeScript, and Vite.

## Features

- Create files and folders
- Edit file and folder names (double-click to rename)
- Delete files and folders
- Nested folder support
- Keyboard-friendly (Enter to confirm, Escape to cancel)

## Tech Stack

- React 19
- TypeScript
- Vite
- No external file-tree libraries (custom-built)

## Setup Instructions

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
  components/     - React components
    FileTree.tsx      - Recursive file tree
    FileTreeItem.tsx  - Individual file/folder item
    Toolbar.tsx       - Action buttons
  context/        - React context
    FileTreeContext.tsx - File tree state management
  data/           - Initial data
    initialData.ts      - Sample file structure
  types/          - TypeScript types
    fileSystem.ts       - File system node types
  utils/          - Utility functions
    fileSystem.ts       - File tree operations
```

## Usage

1. Click "New File" or "New Folder" to create items
2. Click on a folder to expand/collapse it
3. Double-click on any item to rename it
4. Click the trash icon to delete an item
5. Press Enter to confirm rename, Escape to cancel
