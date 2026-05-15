import React from 'react';
import { useFileTree } from '../context/FileTreeContext';
import styles from './Editor.module.css';

export const Editor: React.FC = () => {
  const { activeTab, getContent, setContent, nodes } = useFileTree();

  const getNodeName = (id: string) => {
    const findName = (items: typeof nodes): string | null => {
      for (const node of items) {
        if (node.id === id) return node.name;
        if (node.children) {
          const found = findName(node.children);
          if (found) return found;
        }
      }
      return null;
    };
    return findName(nodes) ?? id;
  };

  if (!activeTab) {
    return (
      <div className={styles.editorEmpty}>
        <div className={styles.welcomeScreen}>
          <h1>Storebox File Explorer</h1>
          <p>Select a file or folder to get started</p>
          <p>Use the buttons in the sidebar to create new files and folders</p>
        </div>
      </div>
    );
  }

  const content = getContent(activeTab);
  const name = getNodeName(activeTab);

  return (
    <div className={styles.editor}>
      <div className={styles.editorHeader}>
        <span className={styles.editorFilename}>{name}</span>
      </div>
      <textarea
        className={styles.editorTextarea}
        value={content}
        onChange={(e) => setContent(activeTab, e.target.value)}
        spellCheck={false}
      />
    </div>
  );
};
