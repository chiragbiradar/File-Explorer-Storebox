import type { AppState } from '../types/fileSystem';

export const STORAGE_KEY = 'storebox-explorer';

export const serializeState = (state: AppState): string => {
  return JSON.stringify({
    tree: state.tree,
    tabs: state.tabs,
    editor: {
      contents: state.editor.contents,
      dirtyFiles: Array.from(state.editor.dirtyFiles),
    },
    ui: state.ui,
  });
};

export const deserializeState = (json: string | null): AppState | null => {
  if (!json) return null;

  try {
    const parsed = JSON.parse(json);

    if (
      !parsed.tree ||
      !Array.isArray(parsed.tree) ||
      !parsed.tabs ||
      !parsed.editor ||
      !parsed.ui
    ) {
      return null;
    }

    return {
      tree: parsed.tree,
      tabs: {
        openTabs: parsed.tabs.openTabs || [],
        previewTab: parsed.tabs.previewTab || null,
        activeTab: parsed.tabs.activeTab || null,
      },
      editor: {
        contents: parsed.editor.contents || {},
        dirtyFiles: new Set(parsed.editor.dirtyFiles || []),
      },
      ui: {
        expandedIds: parsed.ui.expandedIds || [],
        selectedId: parsed.ui.selectedId || null,
      },
    };
  } catch {
    return null;
  }
};

export const saveState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, serializeState(state));
  } catch {
    // Silently fail if localStorage is unavailable or full
  }
};

export const loadState = (): AppState | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return deserializeState(stored);
  } catch {
    return null;
  }
};
