<!-- AUTO-GENERATED from apps/docs/content/components/log-viewer/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# LogViewer

> Client component · [Live documentation](/docs/components/log-viewer)

Virtualized log console with ANSI colors, level filter, search, copy, and follow-the-tail scrolling.

## Installation

Eject the source into your project:

```bash
npx shinui add log-viewer
```

Or import the published package:

```tsx
import { LogViewer } from "@punctul/core/log-viewer";
```

## Props

### LogViewer

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| lines * | readonly LogLine[] | — | { id, message, level?, time? }; message may contain ANSI sequences |
| height | number \| string | 360 | Height of the scroll area |
| followTail | boolean | true | Keep the newest line in view until the user scrolls up |
| actions | ReactNode | — | Extra toolbar controls |
| emptyContent | ReactNode | 'No log lines' | Shown when nothing matches or there are no lines |
| labels | LogViewerLabels | — | region, search, levelFilter, allLevels, levels, copy, copied, jumpToLatest, lineCount(shown, total) |

## Usage notes

- Each line needs a unique, stable id; a running counter works.
- The output area uses the dark theme in both page themes so ANSI colors stay readable.
- Copy takes the filtered lines; select text to copy a smaller range.

## Source

/docs/components/log-viewer
