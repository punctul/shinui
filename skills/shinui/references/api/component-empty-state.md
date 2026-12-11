<!-- AUTO-GENERATED from apps/docs/content/components/empty-state/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# EmptyState

> React Server Component (RSC) · [Live documentation](/docs/components/empty-state)

Clean, professional zero-state placeholder for empty lists, search queries, and zero-record data tables.

## Installation

Eject the source into your project:

```bash
npx shinui add empty-state
```

Or import the published package:

```tsx
import { EmptyState } from "@punctul/core/empty-state";
```

## Props

### EmptyState

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'dashed' \| 'minimal' | 'default' | Border and container presentation variant |

### EmptyStateIcon

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Large illustrated or SVG icon slot |

### EmptyStateTitle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Primary empty state headline |
| as | 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'h3' | Heading level so the title fits the surrounding document outline |

### EmptyStateDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Helpful explanatory text guiding user on next action |

### EmptyStateActions

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | CTA button or action slot |

### EmptyStateRoot

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'div'> | — | Underlying root element, also exposed as EmptyState.Root |

## Source

/docs/components/empty-state
