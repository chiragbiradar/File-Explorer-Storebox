import React, { useState, useRef, useEffect } from 'react';
import {
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  FileJson,
  FileType,
  Trash2,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import type { FileSystemNode } from '../types/fileSystem';
import { useFileTree } from '../context/FileTreeContext';
import styles from './FileTree.module.css';

interface FileTreeItemProps {
  node: FileSystemNode;
  depth: number;
}

const getFileIcon = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'tsx':
    case 'ts':
    case 'jsx':
    case 'js':
      return <FileCode size={16} />;
    case 'json':
      return <FileJson size={16} />;
    case 'css':
    case 'scss':
    case 'less':
      return <FileType size={16} />;
    default:
      return <FileText size={16} />;
  }
};

export const FileTreeItem: React.FC<FileTreeItemProps> = ({ node, depth }) => {
  const {
    selectedNodeId,
    setSelectedNodeId,
    toggleExpand,
    deleteNode,
    startEditing,
    stopEditing,
    openFile,
    keepFile,
  } = useFileTree();

  const [editValue, setEditValue] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelected = selectedNodeId === node.id;

  useEffect(() => {
    if (node.isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [node.isEditing]);

  const handleSelect = () => {
    setSelectedNodeId(node.id);
    if (node.type === 'file') {
      openFile(node.id);
    }
  };

  const handleDoubleClick = () => {
    if (node.type === 'file') {
      keepFile(node.id);
    } else {
      startEditing(node.id);
      setEditValue(node.name);
    }
  };

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleExpand(node.id);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      stopEditing(node.id, editValue);
    } else if (e.key === 'Escape') {
      setEditValue(node.name);
      stopEditing(node.id);
    }
  };

  const handleBlur = () => {
    stopEditing(node.id, editValue);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${node.name}"?`)) {
      deleteNode(node.id);
    }
  };

  const getIcon = () => {
    if (node.type === 'folder') {
      return node.isExpanded ? (
        <FolderOpen size={16} />
      ) : (
        <Folder size={16} />
      );
    }
    return getFileIcon(node.name);
  };

  return (
    <div className={styles.fileTreeItem} role="treeitem" aria-selected={isSelected}>
      <div
        className={`${styles.fileTreeRow} ${isSelected ? styles.selected : ''}`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
        onClick={handleSelect}
        onDoubleClick={handleDoubleClick}
      >
        {node.type === 'folder' && (
          <span
            className={styles.chevron}
            onClick={handleToggleExpand}
            aria-expanded={node.isExpanded}
          >
            {node.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        )}
        {node.type === 'file' && <span className={styles.chevronPlaceholder} />}
        <span className={styles.fileIcon}>{getIcon()}</span>
        {node.isEditing ? (
          <input
            ref={inputRef}
            className={styles.fileTreeInput}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className={styles.fileName}>{node.name}</span>
        )}
        {isSelected && !node.isEditing && (
          <button
            className={styles.deleteBtn}
            onClick={handleDelete}
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
};
