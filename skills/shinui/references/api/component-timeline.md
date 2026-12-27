<!-- AUTO-GENERATED from apps/docs/content/components/timeline/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Timeline

> React Server Component (RSC) · [Live documentation](/docs/components/timeline)

Vertical activity feed with status-colored markers, timestamps, and a pure-CSS connector rail.

## Installation

Eject the source into your project:

```bash
npx shinui add timeline
```

Or import the published package:

```tsx
import { Timeline, TimelineItem } from "@punctul/core/timeline";
```

## Props

### Timeline

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| density | 'compact' \| 'default' \| 'ultra' | 'compact' | Padding and font size density |

### TimelineItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| title | ReactNode | — | Primary activity label rendered in the item header |
| time | ReactNode | — | Timestamp or relative time rendered opposite the title |
| status | 'default' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'pending' | 'default' | Status token that colors the marker dot or icon border |
| icon | ReactNode | — | Replaces the default dot marker; inherits the status color |
| headerSlot | ReactNode | — | Replaces the default title/time header row |

## Source

/docs/components/timeline
