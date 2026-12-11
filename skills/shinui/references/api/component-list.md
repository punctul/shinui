<!-- AUTO-GENERATED from apps/docs/content/components/list/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# List

> React Server Component (RSC) · [Live documentation](/docs/components/list)

Semantic unordered and ordered content lists with token-driven markers, density, tone, and horizontal wrapping. React Server Component — for 100k-row virtualization use VirtualList from @punctul/core/virtual-list.

## Installation

Eject the source into your project:

```bash
npx shinui add list
```

Or import the published package:

```tsx
import { List, ListItem } from "@punctul/core/list";
```

## Props

### List

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| as | 'ul' \| 'ol' | 'ul' | Semantic root element; use ol when order matters |
| marker | 'none' \| 'disc' \| 'decimal' | — | Marker treatment. Defaults to disc for ul and decimal for ol; none removes the marker while preserving role=list |
| orientation | 'vertical' \| 'horizontal' | 'vertical' | Vertical stack or wrapping horizontal flow for inline items |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Gap between list items |
| tone | 'default' \| 'muted' | 'default' | Text tone for items and markers |
| size | 'sm' \| 'md' \| 'lg' | 'md' | Typographic scale for list content |

### ListItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Item content; nested List elements are supported |

## Source

/docs/components/list
