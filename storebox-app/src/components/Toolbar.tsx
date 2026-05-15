import React from 'react';
import { FilePlus, FolderPlus } from 'lucide-react';
import { useFileTree } from '../context/FileTreeContext';
import styles from './Toolbar.module.css';

export const Toolbar: React.FC = () => {
  const { createNode } = useFileTree();

  const handleCreateFile = () => {
    createNode('file');
  };

  const handleCreateFolder = () => {
    createNode('folder');
  };

  return (
    <div className={styles.toolbar}>
      <button className={styles.toolbarBtn} onClick={handleCreateFile}>
        <FilePlus size={14} />
        <span>New File</span>
      </button>
      <button className={styles.toolbarBtn} onClick={handleCreateFolder}>
        <FolderPlus size={14} />
        <span>New Folder</span>
      </button>
    </div>
  );
};
