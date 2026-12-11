<!-- AUTO-GENERATED from apps/docs/content/components/alert/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Alert

> React Server Component (RSC) · [Live documentation](/docs/components/alert)

Accessible callout notification banner with intent variants and icon alignment.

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
| color | ShinColorProp | 'accent' | Semantic intent token (success, warning, danger, primary, secondary, accent) or custom CSS color (0 KB inline styles for tokens, WCAG AA contrast in dark mode) |
| live | boolean | false | Announce the alert as a live region. Enable for alerts inserted after page load; leave off for static callouts so they do not announce on mount. |
| animate | boolean | false | Play opt-in slide-in entrance animation (useful for runtime alerts) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and typography density scale |
| leftSlot | ReactNode | — | Leading slot rendered before the alert content (used instead of a dedicated icon prop) |
| rightSlot | ReactNode | — | Trailing slot rendered after the alert content |

### AlertTitle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Primary alert summary title |
| as | 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'h5' | Heading level so the title fits the surrounding document outline |

### AlertDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Detailed explanatory text for the alert |

## Source

/docs/components/alert
