import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FileTreeProvider, useFileTree } from './FileTreeContext';

const TestComponent = () => {
  const {
    nodes,
    selectedNodeId,
    createNode,
    deleteNode,
    openFile,
    keepFile,
    closeTab,
    openTabs,
    previewTab,
    activeTab,
    getContent,
    setContent,
    isDirty,
    visibleNodeIds,
  } = useFileTree();

  return (
    <div>
      <div data-testid="node-count">{nodes.length}</div>
      <div data-testid="selected">{selectedNodeId ?? 'none'}</div>
      <div data-testid="tabs">{openTabs.join(',')}</div>
      <div data-testid="preview">{previewTab ?? 'none'}</div>
      <div data-testid="active">{activeTab ?? 'none'}</div>
      <div data-testid="visible">{visibleNodeIds.join(',')}</div>
      <button onClick={() => createNode('file')}>Create File</button>
      <button onClick={() => createNode('folder')}>Create Folder</button>
      <button onClick={() => deleteNode('5')}>Delete Package</button>
      <button onClick={() => openFile('4')}>Open App</button>
      <button onClick={() => keepFile('4')}>Keep App</button>
      <button onClick={() => closeTab('4')}>Close App</button>
      <button onClick={() => setContent('4', 'new content')}>Edit App</button>
      <div data-testid="content">{getContent('4')}</div>
      <div data-testid="dirty">{isDirty('4') ? 'yes' : 'no'}</div>
    </div>
  );
};

const renderWithProvider = () => {
  return render(
    <FileTreeProvider>
      <TestComponent />
    </FileTreeProvider>
  );
};

describe('FileTreeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders initial tree', () => {
    renderWithProvider();
    expect(screen.getByTestId('node-count').textContent).toBe('2');
  });

  it('creates a file at root when nothing selected', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Create File'));
    expect(screen.getByTestId('node-count').textContent).toBe('3');
  });

  it('creates a folder at root when nothing selected', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Create Folder'));
    expect(screen.getByTestId('node-count').textContent).toBe('3');
  });

  it('deletes a node', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Delete Package'));
    expect(screen.getByTestId('node-count').textContent).toBe('1');
  });

  it('opens a file as preview tab', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Open App'));
    expect(screen.getByTestId('tabs').textContent).toBe('4');
    expect(screen.getByTestId('preview').textContent).toBe('4');
    expect(screen.getByTestId('active').textContent).toBe('4');
  });

  it('keeps a file as kept tab', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Keep App'));
    expect(screen.getByTestId('tabs').textContent).toBe('4');
    expect(screen.getByTestId('preview').textContent).toBe('none');
    expect(screen.getByTestId('active').textContent).toBe('4');
  });

  it('closes a tab', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Open App'));
    fireEvent.click(screen.getByText('Close App'));
    expect(screen.getByTestId('tabs').textContent).toBe('');
    expect(screen.getByTestId('preview').textContent).toBe('none');
  });

  it('shows file content', () => {
    renderWithProvider();
    expect(screen.getByTestId('content').textContent).toContain('import');
  });

  it('marks file as dirty after edit', () => {
    renderWithProvider();
    fireEvent.click(screen.getByText('Edit App'));
    expect(screen.getByTestId('dirty').textContent).toBe('yes');
    expect(screen.getByTestId('content').textContent).toBe('new content');
  });

  it('computes visible node ids', () => {
    renderWithProvider();
    // src (expanded) + components (collapsed) + App.tsx + package.json
    expect(screen.getByTestId('visible').textContent).toBe('1,2,4,5');
  });
});
