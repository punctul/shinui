<!-- AUTO-GENERATED from apps/docs/content/components/stat/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Stat & Metric

> React Server Component (RSC) · [Live documentation](/docs/components/stat)

KPI metric card with tabular numeric values, trend indicators (up/down/neutral), and optional sparkline integration.

## Installation

Eject the source into your project:

```bash
npx shinui add stat
```

Or import the published package:

```tsx
import { Stat } from "@punctul/core/stat";
```

## Props

### Stat

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Card padding and typography density scale |
| color | ShinColorProp | — | Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the card theme. |

### StatLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Metric label title (e.g. 'Monthly Revenue') |

### StatValue

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| unit | string | — | Unit suffix or prefix (e.g. '$', '%', 'ms') |
| color | ShinColorProp | — | Semantic intent token or custom CSS color for highlighted metric text |
| animate | boolean | false | Play opt-in slide-in update feedback when the value changes |

### StatTrend

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| trend * | 'up' \| 'down' \| 'neutral' | — | Trend direction icon and color indicator |
| value * | string \| number | — | Percentage or delta change amount (e.g. '+14.2%') |
| color | ShinColorProp | — | Semantic intent token or custom CSS color override for trend pill indicator |
| animate | boolean | false | Play opt-in slide-in update feedback when the trend value changes |
| icon | ReactNode | — | Replaces the default up/down arrow icon entirely |
| trendLabel | string | — | Overrides the screen-reader direction label (e.g. 'Increased', 'Decreased') |

### StatHelpText

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Comparison context sub-text (e.g. 'vs last month') |

### StatChart

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Sparkline or micro-chart slot (Stat.Chart) — a plain container with no extra props |

### StatRoot

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'div'> | — | Underlying root element, also exposed as Stat.Root |

## Source

/docs/components/stat
