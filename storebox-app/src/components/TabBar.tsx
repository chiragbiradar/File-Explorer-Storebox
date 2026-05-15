import React from 'react';
import { X } from 'lucide-react';
import { useFileTree } from '../context/FileTreeContext';
import styles from './TabBar.module.css';

export const TabBar: React.FC = () => {
  const { openTabs, previewTab, activeTab, setActiveTab, closeTab, nodes } = useFileTree();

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

  if (openTabs.length === 0) return null;

  return (
    <div className={styles.tabBar}>
      {openTabs.map((id) => {
        const isPreview = previewTab === id;
        const isActive = activeTab === id;
        const name = getNodeName(id);

        return (
          <div
            key={id}
            className={`${styles.tab} ${isActive ? styles.active : ''} ${isPreview ? styles.tabPreview : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <span className={styles.tabName}>{name}</span>
            {isPreview && <span className={styles.tabPreviewIndicator} />}
            <button
              className={styles.tabClose}
              onClick={(e) => {
                e.stopPropagation();
                closeTab(id);
              }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
