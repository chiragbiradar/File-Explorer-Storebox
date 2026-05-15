import { describe, it, expect, vi } from 'vitest';
import {
  STORAGE_KEY,
  serializeState,
  deserializeState,
  saveState,
  loadState,
} from './persistence';
import type { AppState } from '../types/fileSystem';

const mockLocalStorage = () => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
  };
};

describe('serializeState', () => {
  it('serializes state to JSON string', () => {
    const state: AppState = {
      tree: [{ id: '1', name: 'src', type: 'folder' }],
      tabs: { openTabs: ['1'], previewTab: null, activeTab: '1' },
      editor: { contents: { '1': 'hello' }, dirtyFiles: new Set(['1']) },
      ui: { expandedIds: ['1'], selectedId: '1' },
    };

    const result = serializeState(state);
    const parsed = JSON.parse(result);

    expect(parsed.tree).toEqual([{ id: '1', name: 'src', type: 'folder' }]);
    expect(parsed.tabs).toEqual({ openTabs: ['1'], previewTab: null, activeTab: '1' });
    expect(parsed.editor.contents).toEqual({ '1': 'hello' });
    expect(parsed.editor.dirtyFiles).toEqual(['1']);
    expect(parsed.ui).toEqual({ expandedIds: ['1'], selectedId: '1' });
  });
});

describe('deserializeState', () => {
  it('deserializes valid JSON string', () => {
    const json = JSON.stringify({
      tree: [{ id: '1', name: 'src', type: 'folder' }],
      tabs: { openTabs: ['1'], previewTab: null, activeTab: '1' },
      editor: { contents: { '1': 'hello' }, dirtyFiles: ['1'] },
      ui: { expandedIds: ['1'], selectedId: '1' },
    });

    const result = deserializeState(json);

    expect(result).not.toBeNull();
    expect(result?.tree).toHaveLength(1);
    expect(result?.tabs.openTabs).toEqual(['1']);
    expect(result?.editor.contents['1']).toBe('hello');
    expect(result?.editor.dirtyFiles).toBeInstanceOf(Set);
    expect(result?.editor.dirtyFiles.has('1')).toBe(true);
  });

  it('returns null for invalid JSON', () => {
    const result = deserializeState('not-json');
    expect(result).toBeNull();
  });

  it('returns null for null input', () => {
    const result = deserializeState(null);
    expect(result).toBeNull();
  });

  it('returns null for malformed state object', () => {
    const result = deserializeState(JSON.stringify({ foo: 'bar' }));
    expect(result).toBeNull();
  });
});

describe('saveState', () => {
  it('saves state to localStorage', () => {
    const storage = mockLocalStorage();
    vi.stubGlobal('localStorage', storage);

    const state: AppState = {
      tree: [{ id: '1', name: 'src', type: 'folder' }],
      tabs: { openTabs: [], previewTab: null, activeTab: null },
      editor: { contents: {}, dirtyFiles: new Set() },
      ui: { expandedIds: [], selectedId: null },
    };

    saveState(state);

    expect(storage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      expect.any(String)
    );

    vi.unstubAllGlobals();
  });
});

describe('loadState', () => {
  it('loads valid state from localStorage', () => {
    const storage = mockLocalStorage();
    const state: AppState = {
      tree: [{ id: '1', name: 'src', type: 'folder' }],
      tabs: { openTabs: ['1'], previewTab: null, activeTab: '1' },
      editor: { contents: { '1': 'hello' }, dirtyFiles: new Set() },
      ui: { expandedIds: ['1'], selectedId: '1' },
    };
    storage.setItem(STORAGE_KEY, serializeState(state));
    vi.stubGlobal('localStorage', storage);

    const result = loadState();

    expect(result).not.toBeNull();
    expect(result?.tree[0].name).toBe('src');

    vi.unstubAllGlobals();
  });

  it('returns null when localStorage is empty', () => {
    const storage = mockLocalStorage();
    vi.stubGlobal('localStorage', storage);

    const result = loadState();

    expect(result).toBeNull();

    vi.unstubAllGlobals();
  });

  it('returns null when localStorage has invalid JSON', () => {
    const storage = mockLocalStorage();
    storage.setItem(STORAGE_KEY, 'invalid-json');
    vi.stubGlobal('localStorage', storage);

    const result = loadState();

    expect(result).toBeNull();

    vi.unstubAllGlobals();
  });
});
