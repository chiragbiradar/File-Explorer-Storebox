# ADR 0003: Plain Textarea Editor Styled Like VS Code

## Status
Accepted

## Context
The assignment requires a VS Code-style file explorer with file content editing. We need to choose an editor implementation for the main content area.

## Decision

Use a plain HTML `<textarea>` element styled to visually resemble the VS Code editor:
- Dark background matching the theme (`#1e1e1e`)
- Monospace font (Consolas, 'Courier New', monospace)
- No border, no outline on focus
- Full width and height of the editor pane
- No line numbers
- No syntax highlighting

Explicitly exclude Monaco Editor, CodeMirror, and any other heavy editor dependencies.

## Consequences

### Positive
- Zero additional dependencies — keeps bundle size minimal.
- Fast load time and no external asset fetching.
- Fully functional for text editing; satisfies assignment requirements.
- Easy to style and customize.
- No licensing concerns.

### Negative
- No syntax highlighting (colors, token types).
- No advanced editor features: auto-indent, bracket matching, code folding, minimap, multi-cursor, find/replace UI.
- Plain textarea does not support mixed font styles within a single document (e.g., bold headings in Markdown).
- Line numbers would need to be manually implemented if desired later.

## Alternatives Considered

1. **Monaco Editor** — Full VS Code editor experience. Rejected: ~1MB+ bundle size, overkill for a take-home assignment, complex integration.
2. **CodeMirror 6** — Lightweight but still ~200KB+. Rejected: adds complexity for marginal gain when assignment doesn't require syntax highlighting.
3. **Prism + contentEditable div** — Syntax highlighting possible but fragile and accessibility-unfriendly. Rejected: too much implementation risk.
4. **react-simple-code-editor** — Lightweight wrapper around textarea with basic highlighting. Rejected: still adds a dependency; plain textarea is sufficient.
