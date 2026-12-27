<!-- AUTO-GENERATED from apps/docs/content/components/alert/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Alert

> React Server Component (RSC) · [Live documentation](/docs/components/alert)

Accessible callout banner with intent variants, title, description, and optional icon slots.

## Installation

Eject the source into your project:

```bash
npx shinui add alert
```

Or import the published package:

```tsx
import { Alert, AlertTitle, AlertDescription } from "@punctul/core/alert";
```

## Props

### Alert

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'soft' \| 'solid' \| 'outline' | 'soft' | Visual container style (soft tint pastel, solid vibrant, or clean outline) |
| color | ShinColorProp | 'info' | Semantic intent token (info, success, warning, danger, primary, secondary, accent) or a custom CSS color. |
| live | boolean | false | Announce the alert as a live region. Enable for alerts inserted after page load; leave off for static callouts so they do not announce on mount. |
| animate | boolean | false | Play opt-in slide-in entrance animation (useful for runtime alerts) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and typography density scale |
| startSlot | ReactNode | — | Logical inline-start slot rendered before the alert content; preferred over the deprecated `leftSlot` alias (used instead of a dedicated icon prop) |
| endSlot | ReactNode | — | Logical inline-end slot rendered after the alert content; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |

### AlertTitle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Primary alert summary title |
| as | 'div' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'div' | Element tag for the alert title; defaults to div so callouts do not break document heading order |

### AlertDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Detailed explanatory text for the alert |

## Source

/docs/components/alert
