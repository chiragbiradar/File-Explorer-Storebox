import React, { useEffect, useRef } from 'react';
import type { FileSystemNode } from '../types/fileSystem';
import { FileTreeItem } from './FileTreeItem';
import { useFileTree } from '../context/FileTreeContext';
import { findNodeById, findParentById } from '../utils/fileSystem';
import styles from './FileTree.module.css';

interface FileTreeProps {
  nodes: FileSystemNode[];
  depth?: number;
}

export const FileTree: React.FC<FileTreeProps> = ({ nodes, depth = 0 }) => {
  const {
    selectedNodeId,
    setSelectedNodeId,
    toggleExpand,
    startEditing,
    deleteNode,
    visibleNodeIds,
  } = useFileTree();

  const treeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedNodeId) return;

      const currentIndex = visibleNodeIds.indexOf(selectedNodeId);
      if (currentIndex === -1) return;

      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault();
          const prevIndex = Math.max(0, currentIndex - 1);
          setSelectedNodeId(visibleNodeIds[prevIndex]);
          break;
        }
        case 'ArrowDown': {
          e.preventDefault();
          const nextIndex = Math.min(visibleNodeIds.length - 1, currentIndex + 1);
          setSelectedNodeId(visibleNodeIds[nextIndex]);
          break;
        }
        case 'ArrowRight': {
          e.preventDefault();
          const node = findNodeById(nodes, selectedNodeId);
          if (node?.type === 'folder' && !node.isExpanded) {
            toggleExpand(selectedNodeId);
          } else if (node?.type === 'folder' && node.isExpanded && node.children?.length) {
            const childId = node.children[0].id;
            if (visibleNodeIds.includes(childId)) {
              setSelectedNodeId(childId);
            }
          }
          break;
        }
        case 'ArrowLeft': {
          e.preventDefault();
          const node = findNodeById(nodes, selectedNodeId);
          if (node?.type === 'folder' && node.isExpanded) {
            toggleExpand(selectedNodeId);
          } else {
            const parent = findParentById(nodes, selectedNodeId);
            if (parent) {
              setSelectedNodeId(parent.id);
            }
          }
          break;
        }
        case 'F2': {
          e.preventDefault();
          startEditing(selectedNodeId);
          break;
        }
        case 'Delete': {
          e.preventDefault();
          const node = findNodeById(nodes, selectedNodeId);
          if (node && window.confirm(`Delete "${node.name}"?`)) {
            deleteNode(selectedNodeId);
          }
          break;
        }
      }
    };

    const tree = treeRef.current;
    if (tree) {
      tree.addEventListener('keydown', handleKeyDown);
      return () => tree.removeEventListener('keydown', handleKeyDown);
    }
  }, [selectedNodeId, visibleNodeIds, nodes, toggleExpand, setSelectedNodeId, startEditing, deleteNode]);

  return (
    <div ref={treeRef} className={styles.fileTreeContainer}>
      <div className={styles.fileTree} role="tree" tabIndex={0}>
        {nodes.map((node) => (
          <div key={node.id}>
            <FileTreeItem node={node} depth={depth} />
            {node.type === 'folder' && node.isExpanded && node.children && (
              <FileTree nodes={node.children} depth={depth + 1} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
