import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import type { FileSystemNode, AppState } from '../types/fileSystem';
import { initialFileSystem, initialContents } from '../data/initialData';
import {
  generateId,
  addNodeToParent,
  updateNodeById,
  deleteNodeById,
  findNodeById,
  findParentById,
  sortNodes,
  resolveCreateTarget,
  getUniqueName,
  getVisibleNodeIds,
} from '../utils/fileSystem';
import { saveState, loadState } from '../utils/persistence';

interface FileTreeContextType {
  // Tree
  nodes: FileSystemNode[];
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  createNode: (type: 'file' | 'folder') => void;
  renameNode: (id: string, newName: string) => void;
  deleteNode: (id: string) => void;
  toggleExpand: (id: string) => void;
  startEditing: (id: string) => void;
  stopEditing: (id: string, newName?: string) => void;

  // Tabs
  openTabs: string[];
  previewTab: string | null;
  activeTab: string | null;
  openFile: (id: string) => void;
  keepFile: (id: string) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;

  // Editor
  getContent: (id: string) => string;
  setContent: (id: string, content: string) => void;
  isDirty: (id: string) => boolean;

  // Keyboard nav
  visibleNodeIds: string[];
}

const FileTreeContext = createContext<FileTreeContextType | undefined>(undefined);

export const FileTreeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load initial state
  const loaded = loadState();

  const [nodes, setNodes] = useState<FileSystemNode[]>(
    loaded?.tree ? sortNodes(loaded.tree) : sortNodes(initialFileSystem)
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    loaded?.ui?.selectedId ?? null
  );
  const [openTabs, setOpenTabs] = useState<string[]>(loaded?.tabs?.openTabs ?? []);
  const [previewTab, setPreviewTab] = useState<string | null>(loaded?.tabs?.previewTab ?? null);
  const [activeTab, setActiveTab] = useState<string | null>(loaded?.tabs?.activeTab ?? null);
  const [contents, setContents] = useState<Record<string, string>>(
    loaded?.editor?.contents ?? initialContents
  );
  const [dirtyFiles, setDirtyFiles] = useState<Set<string>>(
    loaded?.editor?.dirtyFiles ?? new Set()
  );

  // Derived state
  const visibleNodeIds = useMemo(() => getVisibleNodeIds(nodes), [nodes]);

  // Persistence
  const persist = useCallback(() => {
    const state: AppState = {
      tree: nodes,
      tabs: { openTabs, previewTab, activeTab },
      editor: { contents, dirtyFiles },
      ui: {
        expandedIds: nodes.flatMap((n) => {
          const ids: string[] = [];
          const collect = (node: FileSystemNode) => {
            if (node.isExpanded) ids.push(node.id);
            node.children?.forEach(collect);
          };
          collect(n);
          return ids;
        }),
        selectedId: selectedNodeId,
      },
    };
    saveState(state);
  }, [nodes, openTabs, previewTab, activeTab, contents, dirtyFiles, selectedNodeId]);

  useEffect(() => {
    persist();
  }, [persist]);

  // Tab operations (defined before tree operations to avoid circular deps)
  const closeTab = useCallback(
    (id: string) => {
      // Auto-save on close
      if (dirtyFiles.has(id)) {
        setDirtyFiles((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }

      const newTabs = openTabs.filter((t) => t !== id);
      setOpenTabs(newTabs);

      if (previewTab === id) {
        setPreviewTab(null);
      }

      if (activeTab === id) {
        setActiveTab(newTabs.length > 0 ? newTabs[newTabs.length - 1] : null);
      }
    },
    [openTabs, previewTab, activeTab, dirtyFiles]
  );

  // Tree operations
  const createNode = useCallback(
    (type: 'file' | 'folder') => {
      const parentId = resolveCreateTarget(nodes, selectedNodeId);
      const parent = parentId ? findNodeById(nodes, parentId) : null;
      const siblings = parent?.children ?? nodes;
      const baseName = type === 'file' ? 'New File' : 'New Folder';
      const uniqueName = getUniqueName(siblings, baseName);

      const newNode: FileSystemNode = {
        id: generateId(),
        name: uniqueName,
        type,
        isEditing: true,
        isExpanded: type === 'folder' ? false : undefined,
        children: type === 'folder' ? [] : undefined,
      };

      setNodes((prev) => sortNodes(addNodeToParent(prev, parentId, newNode)));
      setSelectedNodeId(newNode.id);
    },
    [nodes, selectedNodeId]
  );

  const renameNode = useCallback(
    (id: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;

      const parent = findParentById(nodes, id);
      const siblings = parent?.children ?? nodes;
      const siblingNames = siblings
        .filter((n: FileSystemNode) => n.id !== id)
        .map((n: FileSystemNode) => n.name.toLowerCase());

      let finalName = trimmed;
      if (siblingNames.includes(trimmed.toLowerCase())) {
        finalName = getUniqueName(
          siblings.filter((n: FileSystemNode) => n.id !== id),
          trimmed
        );
      }

      setNodes((prev) => sortNodes(updateNodeById(prev, id, { name: finalName })));
    },
    [nodes]
  );

  const deleteNode = useCallback(
    (id: string) => {
      setNodes((prev) => sortNodes(deleteNodeById(prev, id)));
      if (selectedNodeId === id) {
        setSelectedNodeId(null);
      }
      // Close tab if open
      if (openTabs.includes(id) || previewTab === id) {
        closeTab(id);
      }
    },
    [selectedNodeId, openTabs, previewTab, closeTab]
  );

  const toggleExpand = useCallback((id: string) => {
    setNodes((prev) => {
      const target = findNodeById(prev, id);
      if (!target) return prev;
      return updateNodeById(prev, id, { isExpanded: !target.isExpanded });
    });
  }, []);

  const startEditing = useCallback((id: string) => {
    setNodes((prev) => updateNodeById(prev, id, { isEditing: true }));
  }, []);

  const stopEditing = useCallback(
    (id: string, newName?: string) => {
      if (newName !== undefined) {
        renameNode(id, newName);
      }
      setNodes((prev) => updateNodeById(prev, id, { isEditing: false }));
    },
    [renameNode]
  );

  const openFile = useCallback(
    (id: string) => {
      setSelectedNodeId(id);
      if (openTabs.includes(id)) {
        setActiveTab(id);
        if (previewTab === id) {
          setPreviewTab(null);
        }
        return;
      }

      // Replace preview tab
      const newTabs = previewTab
        ? openTabs.filter((t) => t !== previewTab)
        : [...openTabs];

      setOpenTabs([...newTabs, id]);
      setPreviewTab(id);
      setActiveTab(id);
    },
    [openTabs, previewTab]
  );

  const keepFile = useCallback(
    (id: string) => {
      if (previewTab === id) {
        setPreviewTab(null);
      }
      if (!openTabs.includes(id)) {
        setOpenTabs((prev) => [...prev, id]);
      }
      setActiveTab(id);
    },
    [previewTab, openTabs]
  );

  // Editor operations
  const getContent = useCallback(
    (id: string) => {
      return contents[id] ?? '';
    },
    [contents]
  );

  const setContent = useCallback((id: string, content: string) => {
    setContents((prev) => ({ ...prev, [id]: content }));
    setDirtyFiles((prev) => new Set(prev).add(id));
  }, []);

  const isDirty = useCallback(
    (id: string) => {
      return dirtyFiles.has(id);
    },
    [dirtyFiles]
  );

  return (
    <FileTreeContext.Provider
      value={{
        nodes,
        selectedNodeId,
        setSelectedNodeId,
        createNode,
        renameNode,
        deleteNode,
        toggleExpand,
        startEditing,
        stopEditing,
        openTabs,
        previewTab,
        activeTab,
        openFile,
        keepFile,
        closeTab,
        setActiveTab,
        getContent,
        setContent,
        isDirty,
        visibleNodeIds,
      }}
    >
      {children}
    </FileTreeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useFileTree = (): FileTreeContextType => {
  const context = useContext(FileTreeContext);
  if (!context) {
    throw new Error('useFileTree must be used within a FileTreeProvider');
  }
  return context;
};
