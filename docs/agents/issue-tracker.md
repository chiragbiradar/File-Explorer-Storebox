# Issue Tracker

This project uses a **local markdown** issue tracker.

## Where issues live

Issues are stored as markdown files under:

```
docs/issues/
```

Each issue is a single markdown file named `<issue-number>-<short-title>.md`.

## Creating issues

When the `to-issues` or `to-prd` skill needs to create an issue, it writes a markdown file to `docs/issues/`.

## Reading issues

When the `triage` skill needs to read issues, it reads markdown files from `docs/issues/`.

## Issue format

Issues follow this structure:

```markdown
# [Title]

## Status
[triage label]

## Description
[description]

## Acceptance Criteria
- [criteria]

## Notes
[notes]
```
