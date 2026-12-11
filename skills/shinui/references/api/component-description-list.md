<!-- AUTO-GENERATED from apps/docs/content/components/description-list/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# DescriptionList

> React Server Component (RSC) · [Live documentation](/docs/components/description-list)

Semantic key/value metadata list backed by native <dl>/<dt>/<dd> markup, with horizontal or stacked rows, density scales, and optional dividers. Pure React Server Component.

## Installation

Eject the source into your project:

```bash
npx shinui add description-list
```

Or import the published package:

```tsx
import { DescriptionList } from "@punctul/core/description-list";
```

## Props

### DescriptionList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| orientation | 'vertical' \| 'horizontal' | 'vertical' | Stack term above description or place them on one row; horizontal rows collapse to stacked below 40rem |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Row padding and term/description gap scale |
| divided | boolean | false | Draw a separator between adjacent rows |

### DescriptionListItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | One DescriptionListTerm and DescriptionListDescription pair; renders a grouping <div> inside the <dl> |

### DescriptionListTerm

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Native <dt> label for the value |

### DescriptionListDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Native <dd> value for the term |

## Source

/docs/components/description-list
