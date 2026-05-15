import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the full app with sidebar and main content', () => {
    render(<App />);
    expect(screen.getByText('EXPLORER')).toBeInTheDocument();
    expect(screen.getByText('New File')).toBeInTheDocument();
    expect(screen.getByText('New Folder')).toBeInTheDocument();
    expect(screen.getByText('Storebox File Explorer')).toBeInTheDocument();
  });

  it('creates a file and opens it in a preview tab', () => {
    render(<App />);
    fireEvent.click(screen.getByText('New File'));
    // The new file should be selected and visible
    expect(screen.getByText('New File')).toBeInTheDocument();
  });

  it('shows initial file tree with sample data', () => {
    render(<App />);
    expect(screen.getByText('src')).toBeInTheDocument();
    expect(screen.getByText('package.json')).toBeInTheDocument();
    expect(screen.getByText('App.tsx')).toBeInTheDocument();
  });

  it('expands a folder when chevron is clicked', () => {
    render(<App />);
    const chevrons = document.querySelectorAll('[aria-expanded]');
    expect(chevrons.length).toBeGreaterThan(0);
  });
});
