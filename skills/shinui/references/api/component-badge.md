<!-- AUTO-GENERATED from apps/docs/content/components/badge/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Badge

> React Server Component (RSC) · [Live documentation](/docs/components/badge)

Status indicator pill and numeric counter with dot status and overflow clamping.

## Installation

Eject the source into your project:

```bash
npx shinui add badge
```

Or import the published package:

```tsx
import { Badge } from "@punctul/core/badge";
```

## Props

### Badge

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'solid' \| 'soft' \| 'outline' \| 'ghost' | 'solid' | Visual surface style (solid background, soft-tint pastel, clean outline, or ghost transparent text-only) |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, secondary, accent, success, warning, danger, neutral) or a custom CSS color. |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and font size density |
| dot | boolean | false | Renders a leading status dot next to the content |
| count | number | — | Numeric counter value; renders on its own without children, or as a (n) addon when children are present |
| overflowCount | number | 99 | Upper limit before displaying '+' suffix (e.g. 99+) |
| startSlot | ReactNode | — | Logical inline-start status icon or indicator; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end icon or close button; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |

## Source

/docs/components/badge
