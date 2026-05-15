import { FileTreeProvider } from './context/FileTreeContext';
import { Toolbar } from './components/Toolbar';
import { FileTree } from './components/FileTree';
import { TabBar } from './components/TabBar';
import { Editor } from './components/Editor';
import { useFileTree } from './context/FileTreeContext';
import styles from './App.module.css';

const FileExplorer: React.FC = () => {
  const { nodes } = useFileTree();

  return (
    <div className={styles.fileExplorer}>
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>EXPLORER</span>
        </div>
        <Toolbar />
        <FileTree nodes={nodes} />
      </div>
      <div className={styles.mainContent}>
        <TabBar />
        <Editor />
      </div>
    </div>
  );
};

function App() {
  return (
    <FileTreeProvider>
      <FileExplorer />
    </FileTreeProvider>
  );
}

export default App;
