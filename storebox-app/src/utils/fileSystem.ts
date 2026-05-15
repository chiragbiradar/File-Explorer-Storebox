import type { FileSystemNode } from '../types/fileSystem';

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const sortNodes = (nodes: FileSystemNode[]): FileSystemNode[] => {
  const sorted = [...nodes].sort((a, b) => {
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  return sorted.map((node) => {
    if (node.children) {
      return { ...node, children: sortNodes(node.children) };
    }
    return node;
  });
};

export const findNodeById = (
  nodes: FileSystemNode[],
  id: string
): FileSystemNode | null => {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
};

export const findParentById = (
  nodes: FileSystemNode[],
  id: string,
  parent: FileSystemNode | null = null
): FileSystemNode | null => {
  for (const node of nodes) {
    if (node.id === id) return parent;
    if (node.children) {
      const found = findParentById(node.children, id, node);
      if (found) return found;
    }
  }
  return null;
};

export const addNodeToParent = (
  nodes: FileSystemNode[],
  parentId: string | null,
  newNode: FileSystemNode
): FileSystemNode[] => {
  if (parentId === null) {
    return [...nodes, newNode];
  }

  return nodes.map((node) => {
    if (node.id === parentId && node.type === 'folder') {
      return {
        ...node,
        children: [...(node.children || []), newNode],
        isExpanded: true,
      };
    }
    if (node.children) {
      return {
        ...node,
        children: addNodeToParent(node.children, parentId, newNode),
      };
    }
    return node;
  });
};

export const updateNodeById = (
  nodes: FileSystemNode[],
  id: string,
  updates: Partial<FileSystemNode>
): FileSystemNode[] => {
  return nodes.map((node) => {
    if (node.id === id) {
      return { ...node, ...updates };
    }
    if (node.children) {
      return {
        ...node,
        children: updateNodeById(node.children, id, updates),
      };
    }
    return node;
  });
};

export const deleteNodeById = (
  nodes: FileSystemNode[],
  id: string
): FileSystemNode[] => {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) => {
      if (node.children) {
        return {
          ...node,
          children: deleteNodeById(node.children, id),
        };
      }
      return node;
    });
};

export const resolveCreateTarget = (
  nodes: FileSystemNode[],
  selectedId: string | null
): string | null => {
  if (!selectedId) return null;

  const selected = findNodeById(nodes, selectedId);
  if (!selected) return null;

  if (selected.type === 'folder') {
    return selected.id;
  }

  const parent = findParentById(nodes, selectedId);
  return parent ? parent.id : null;
};

export const getUniqueName = (
  siblings: FileSystemNode[],
  desiredName: string
): string => {
  const baseName = desiredName.trim();
  if (!baseName) return 'New File';

  const existingNames = new Set(
    siblings.map((n) => n.name.toLowerCase())
  );

  if (!existingNames.has(baseName.toLowerCase())) {
    return baseName;
  }

  let counter = 1;
  let candidate = `${baseName} (${counter})`;
  while (existingNames.has(candidate.toLowerCase())) {
    counter++;
    candidate = `${baseName} (${counter})`;
  }
  return candidate;
};

export const getVisibleNodeIds = (nodes: FileSystemNode[]): string[] => {
  const ids: string[] = [];

  const traverse = (items: FileSystemNode[]) => {
    for (const node of items) {
      ids.push(node.id);
      if (node.type === 'folder' && node.isExpanded && node.children) {
        traverse(node.children);
      }
    }
  };

  traverse(nodes);
  return ids;
};
