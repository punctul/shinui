<!-- AUTO-GENERATED from apps/docs/content/components/progress/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Progress

> React Server Component (RSC) · [Live documentation](/docs/components/progress)

Accessible progress bar with determinate values, indeterminate buffers, and intent colors.

## Installation

Eject the source into your project:

```bash
npx shinui add progress
```

Or import the published package:

```tsx
import { Progress } from "@punctul/core/progress";
```

## Props

### Progress

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | number | 0 | Current completion value |
| max | number | 100 | Maximum scale limit (defaults to 100) |
| indeterminate | boolean | false | Renders infinite looping animation for undetermined wait times |
| variant | 'primary' \| 'success' \| 'warning' \| 'danger' | 'primary' | Deprecated — use color. Preset alias of the matching intent color; color wins when both are provided |
| color | ShinColorProp | — | Semantic intent token (primary, accent, success, warning, danger) or custom CSS color (0 KB inline styles for tokens, takes precedence over variant) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Bar height and label density scale |
| showValue | boolean | false | Renders the formatted value beside the label (hidden when indeterminate) |
| label | ReactNode | — | Accessible text label rendered above the bar |
| formatValue | (value: number, max: number) => string | — | Custom value formatter; defaults to the rounded percentage (e.g. '75%') |
| indeterminateLabel | string | 'Loading...' | Accessible value text announced while indeterminate |

## Source

/docs/components/progress
