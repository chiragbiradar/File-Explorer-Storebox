export interface FileSystemNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileSystemNode[];
  isEditing?: boolean;
  isExpanded?: boolean;
}

export interface TabState {
  openTabs: string[];
  previewTab: string | null;
  activeTab: string | null;
}

export interface EditorState {
  contents: Record<string, string>;
  dirtyFiles: Set<string>;
}

export interface UIState {
  expandedIds: string[];
  selectedId: string | null;
}

export interface AppState {
  tree: FileSystemNode[];
  tabs: TabState;
  editor: EditorState;
  ui: UIState;
}
