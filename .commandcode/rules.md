# Storebox File Explorer - Project Rules

## Project Overview
Building a VS Code-style file explorer using React + TypeScript + Vite.
No ready-made file-tree libraries allowed (react-arborist, rc-tree, etc.).

## Chat History Maintenance Rules

### Mandatory Chat Logging
Every interaction with Command Code MUST be logged to `storebox-app/chat-history.md`.

### Log Format
```markdown
## Session: [YYYY-MM-DD HH:MM]

### User Request
[Exact user prompt]

### Agent Response Summary
[What the agent did - files created/modified, decisions made]

### Files Changed
- `path/to/file` - [change description]

### Key Decisions
- [Decision and rationale]

---
```

### What to Log
- All user requests and agent responses
- File creations, modifications, deletions
- Architectural decisions and rationale
- Bug fixes and their causes
- Dependency additions
- Any deviations from initial plan

### What NOT to Log
- Routine file reads that don't result in changes
- Repeated identical operations without new information

### End of Session
At the end of each session, add:
```markdown
## Session End: [YYYY-MM-DD HH:MM]
Total interactions: [count]
Key accomplishments: [summary]
```

## Code Quality Rules
- Use TypeScript strictly - no `any` types
- Use functional components with hooks
- Maintain immutable state updates
- Use CSS modules or styled-components for styling
- Keep components small and focused
- Use context for global state only when necessary

## Architecture Rules
- `src/types/` - TypeScript interfaces and types
- `src/components/` - React components
- `src/hooks/` - Custom React hooks
- `src/context/` - React context providers
- `src/utils/` - Pure utility functions
- `src/data/` - Initial data and constants

## Assignment Constraints
- NO ready-made file-tree libraries
- NO copying public repos
- Must support: create, edit, delete files and folders
- Must support nested folders
- Must have two buttons on home screen: Create File, Create Folder
