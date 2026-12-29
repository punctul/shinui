<!-- AUTO-GENERATED from apps/docs/content/components/diff-viewer/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# DiffViewer

> React Server Component (RSC) · [Live documentation](/docs/components/diff-viewer)

Server-rendered line diff with unified or split view, word-level highlights, and collapsible unchanged lines.

## Installation

Eject the source into your project:

```bash
npx shinui add diff-viewer
```

Or import the published package:

```tsx
import { DiffViewer } from "@punctul/core/diff-viewer";
```

## Props

### DiffViewer

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| before / after * | string | — | The two texts to compare |
| view | 'unified' \| 'split' | 'unified' | One column, or old and new side by side |
| context | number | 3 | Unchanged lines kept around each change |
| title | ReactNode | — | Header content, such as the file name |
| actions | ReactNode | — | Extra header controls |
| labels | DiffViewerLabels | — | region, added, removed, unchangedLines(count), noChanges, noNewline, summary(added, removed) |

## Usage notes

- A Server Component: collapsing uses native <details>, so it ships no client JavaScript.
- Every line is rendered; it is meant for files up to a few thousand lines.
- Very large changed blocks are shown as a whole removal and addition instead of a line-by-line match.

## Source

/docs/components/diff-viewer
