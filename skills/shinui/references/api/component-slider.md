<!-- AUTO-GENERATED from apps/docs/content/components/slider/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Slider

> Client component · [Live documentation](/docs/components/slider)

Accessible numeric range slider primitive supporting min, max, step, custom density, and real-time progress track styling. Invalid state follows aria-invalid; compose FormField + FormMessage for description/error text.

## Installation

Eject the source into your project:

```bash
npx shinui add slider
```

Or import the published package:

```tsx
import { Slider } from "@punctul/core/slider";
```

## Props

### Slider

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | number | — | Controlled slider value |
| defaultValue | number | 0 | Initial uncontrolled slider value |
| onValueChange | (value: number) => void | — | Callback fired when slider value is dragged or changed via keyboard |
| min | number | 0 | Minimum lower bound value |
| max | number | 100 | Maximum upper bound value |
| step | number | 1 | Granular increment/decrement step step-size |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Track thickness and thumb size scale |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or custom CSS color for track progress fill and thumb (0 KB inline styles for tokens) |
| label | ReactNode | — | Field label text |
| showValue | boolean | false | Renders live numeric value indicator |
| showValueTooltip | boolean | false | Shows a floating value badge above the thumb while dragging or focused |
| formatValue | (val: number) => string | — | Custom formatter function for displayed value |

## Source

/docs/components/slider
