import { describe, it, expect } from 'vitest';
import {
  generateId,
  findNodeById,
  findParentById,
  addNodeToParent,
  updateNodeById,
  deleteNodeById,
  sortNodes,
  resolveCreateTarget,
  getUniqueName,
  getVisibleNodeIds,
} from './fileSystem';
import type { FileSystemNode } from '../types/fileSystem';

const sampleTree: FileSystemNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: '2',
        name: 'components',
        type: 'folder',
        children: [
          { id: '3', name: 'Button.tsx', type: 'file' },
        ],
      },
      { id: '4', name: 'App.tsx', type: 'file' },
    ],
  },
  { id: '5', name: 'package.json', type: 'file' },
];

describe('generateId', () => {
  it('generates unique IDs', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
    expect(id1).toContain('-');
  });
});

describe('findNodeById', () => {
  it('finds a node at the root level', () => {
    const node = findNodeById(sampleTree, '5');
    expect(node).not.toBeNull();
    expect(node?.name).toBe('package.json');
  });

  it('finds a nested node', () => {
    const node = findNodeById(sampleTree, '3');
    expect(node).not.toBeNull();
    expect(node?.name).toBe('Button.tsx');
  });

  it('returns null for non-existent ID', () => {
    const node = findNodeById(sampleTree, '999');
    expect(node).toBeNull();
  });
});

describe('findParentById', () => {
  it('finds parent of a nested node', () => {
    const parent = findParentById(sampleTree, '3');
    expect(parent).not.toBeNull();
    expect(parent?.name).toBe('components');
  });

  it('finds parent of a root-level child', () => {
    const parent = findParentById(sampleTree, '4');
    expect(parent).not.toBeNull();
    expect(parent?.name).toBe('src');
  });

  it('returns null for root-level nodes', () => {
    const parent = findParentById(sampleTree, '1');
    expect(parent).toBeNull();
  });
});

describe('addNodeToParent', () => {
  it('adds node to root when parentId is null', () => {
    const newNode: FileSystemNode = { id: '6', name: 'README.md', type: 'file' };
    const result = addNodeToParent(sampleTree, null, newNode);
    expect(result).toHaveLength(3);
    expect(result[2].name).toBe('README.md');
  });

  it('adds node inside a folder', () => {
    const newNode: FileSystemNode = { id: '6', name: 'utils', type: 'folder' };
    const result = addNodeToParent(sampleTree, '1', newNode);
    const srcFolder = findNodeById(result, '1');
    expect(srcFolder?.children).toHaveLength(3);
    expect(srcFolder?.children?.[2].name).toBe('utils');
  });

  it('does not add node to a file (returns unchanged tree)', () => {
    const newNode: FileSystemNode = { id: '6', name: 'test.ts', type: 'file' };
    const result = addNodeToParent(sampleTree, '4', newNode);
    const srcFolder = findNodeById(result, '1');
    expect(srcFolder?.children).toHaveLength(2);
  });
});

describe('updateNodeById', () => {
  it('updates a node name', () => {
    const result = updateNodeById(sampleTree, '3', { name: 'Button.test.tsx' });
    const node = findNodeById(result, '3');
    expect(node?.name).toBe('Button.test.tsx');
  });

  it('does not modify other nodes', () => {
    const result = updateNodeById(sampleTree, '3', { name: 'Button.test.tsx' });
    const node = findNodeById(result, '4');
    expect(node?.name).toBe('App.tsx');
  });
});

describe('deleteNodeById', () => {
  it('deletes a root-level node', () => {
    const result = deleteNodeById(sampleTree, '5');
    expect(result).toHaveLength(1);
  });

  it('deletes a nested node', () => {
    const result = deleteNodeById(sampleTree, '3');
    const components = findNodeById(result, '2');
    expect(components?.children).toHaveLength(0);
  });

  it('does not modify tree for non-existent ID', () => {
    const result = deleteNodeById(sampleTree, '999');
    expect(result).toHaveLength(2);
  });
});

describe('sortNodes', () => {
  it('sorts folders before files', () => {
    const tree: FileSystemNode[] = [
      { id: '1', name: 'z-file.txt', type: 'file' },
      { id: '2', name: 'a-folder', type: 'folder' },
    ];
    const result = sortNodes(tree);
    expect(result[0].type).toBe('folder');
    expect(result[1].type).toBe('file');
  });

  it('sorts alphabetically within each type', () => {
    const tree: FileSystemNode[] = [
      { id: '1', name: 'C.tsx', type: 'file' },
      { id: '2', name: 'A.tsx', type: 'file' },
      { id: '3', name: 'B.tsx', type: 'file' },
    ];
    const result = sortNodes(tree);
    expect(result[0].name).toBe('A.tsx');
    expect(result[1].name).toBe('B.tsx');
    expect(result[2].name).toBe('C.tsx');
  });

  it('sorts nested children recursively', () => {
    const tree: FileSystemNode[] = [
      {
        id: '1',
        name: 'src',
        type: 'folder',
        children: [
          { id: '2', name: 'App.tsx', type: 'file' },
          { id: '3', name: 'components', type: 'folder' },
        ],
      },
    ];
    const result = sortNodes(tree);
    const src = result[0];
    expect(src.children?.[0].type).toBe('folder');
    expect(src.children?.[0].name).toBe('components');
    expect(src.children?.[1].type).toBe('file');
    expect(src.children?.[1].name).toBe('App.tsx');
  });
});

describe('resolveCreateTarget', () => {
  it('returns null when no node is selected', () => {
    const result = resolveCreateTarget(sampleTree, null);
    expect(result).toBeNull();
  });

  it('returns folder ID when a folder is selected', () => {
    const result = resolveCreateTarget(sampleTree, '1');
    expect(result).toBe('1');
  });

  it('returns parent ID when a file is selected', () => {
    const result = resolveCreateTarget(sampleTree, '4');
    expect(result).toBe('1');
  });

  it('returns parent ID for deeply nested file', () => {
    const result = resolveCreateTarget(sampleTree, '3');
    expect(result).toBe('2');
  });

  it('returns null for root-level file', () => {
    const result = resolveCreateTarget(sampleTree, '5');
    expect(result).toBeNull();
  });
});

describe('getUniqueName', () => {
  it('returns original name when no conflict exists', () => {
    const siblings: FileSystemNode[] = [
      { id: '1', name: 'App.tsx', type: 'file' },
    ];
    const result = getUniqueName(siblings, 'Button.tsx');
    expect(result).toBe('Button.tsx');
  });

  it('appends (1) when name conflicts', () => {
    const siblings: FileSystemNode[] = [
      { id: '1', name: 'App.tsx', type: 'file' },
    ];
    const result = getUniqueName(siblings, 'App.tsx');
    expect(result).toBe('App.tsx (1)');
  });

  it('appends (2) when (1) also conflicts', () => {
    const siblings: FileSystemNode[] = [
      { id: '1', name: 'App.tsx', type: 'file' },
      { id: '2', name: 'App.tsx (1)', type: 'file' },
    ];
    const result = getUniqueName(siblings, 'App.tsx');
    expect(result).toBe('App.tsx (2)');
  });

  it('is case-insensitive', () => {
    const siblings: FileSystemNode[] = [
      { id: '1', name: 'App.tsx', type: 'file' },
    ];
    const result = getUniqueName(siblings, 'app.tsx');
    expect(result).toBe('app.tsx (1)');
  });
});

describe('getVisibleNodeIds', () => {
  it('returns all root nodes when nothing is expanded', () => {
    const tree: FileSystemNode[] = [
      { id: '1', name: 'src', type: 'folder', isExpanded: false },
      { id: '2', name: 'package.json', type: 'file' },
    ];
    const result = getVisibleNodeIds(tree);
    expect(result).toEqual(['1', '2']);
  });

  it('includes children of expanded folders', () => {
    const tree: FileSystemNode[] = [
      {
        id: '1',
        name: 'src',
        type: 'folder',
        isExpanded: true,
        children: [
          { id: '2', name: 'App.tsx', type: 'file' },
        ],
      },
      { id: '3', name: 'package.json', type: 'file' },
    ];
    const result = getVisibleNodeIds(tree);
    expect(result).toEqual(['1', '2', '3']);
  });

  it('handles nested expanded folders', () => {
    const tree: FileSystemNode[] = [
      {
        id: '1',
        name: 'src',
        type: 'folder',
        isExpanded: true,
        children: [
          {
            id: '2',
            name: 'components',
            type: 'folder',
            isExpanded: true,
            children: [
              { id: '3', name: 'Button.tsx', type: 'file' },
            ],
          },
        ],
      },
    ];
    const result = getVisibleNodeIds(tree);
    expect(result).toEqual(['1', '2', '3']);
  });

  it('skips children of collapsed folders', () => {
    const tree: FileSystemNode[] = [
      {
        id: '1',
        name: 'src',
        type: 'folder',
        isExpanded: false,
        children: [
          { id: '2', name: 'App.tsx', type: 'file' },
        ],
      },
    ];
    const result = getVisibleNodeIds(tree);
    expect(result).toEqual(['1']);
  });
});
