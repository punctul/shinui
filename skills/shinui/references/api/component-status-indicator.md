<!-- AUTO-GENERATED from apps/docs/content/components/status-indicator/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# StatusIndicator

> React Server Component (RSC) · [Live documentation](/docs/components/status-indicator)

Live connection and server operational health indicator dot with animated radar pulse halo.

## Installation

Eject the source into your project:

```bash
npx shinui add status-indicator
```

Or import the published package:

```tsx
import { StatusIndicator } from "@punctul/core/status-indicator";
```

## Props

### StatusIndicator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| status | 'online' \| 'offline' \| 'busy' \| 'away' \| 'syncing' \| 'danger' \| 'warning' | 'online' | Status state determining the color indicator |
| color | ShinColorProp | — | Semantic intent token (primary, accent, success, etc.) or custom CSS color override (takes precedence over status, 0 KB inline styles for tokens) |
| size | 'sm' \| 'md' \| 'lg' | 'md' | Dot diameter dimension scale |
| ping | boolean | false | Animates an expanding radar ripple effect around dot |
| label | string | — | Optional accompanying status text label |
| live | boolean | false | Expose the indicator as a polite live region when status changes at runtime. Static dots render as role=img instead of announcing on page load. |

## Source

/docs/components/status-indicator
