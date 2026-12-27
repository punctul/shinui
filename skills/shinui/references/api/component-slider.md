<!-- AUTO-GENERATED from apps/docs/content/components/slider/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Slider

> Client component · [Live documentation](/docs/components/slider)

Accessible numeric range slider primitive supporting min, max, step, custom density, and real-time progress track styling. Built-in `description` and `error` props wire `aria-describedby`, `aria-invalid`, and `role='alert'` errors.

## Installation

Eject the source into your project:

```bash
npx shinui add slider
```

Or import the published package:

```tsx
import { Slider, RangeSlider } from "@punctul/core/slider";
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
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the progress fill and thumb. |
| label | ReactNode | — | Field label text |
| description | ReactNode | — | Canonical helper text rendered below the slider when there is no error |
| error | ReactNode | — | Validation message rendered below the slider with `role='alert'`; sets `aria-invalid` and invalid styling |
| showValue | boolean | false | Renders live numeric value indicator |
| showValueTooltip | boolean | false | Shows a floating value badge above the thumb while dragging or focused |
| formatValue | (val: number) => string | — | Custom formatter function for displayed value |

### RangeSlider

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value / defaultValue | [number, number] / [number, number] | — | Controlled and uncontrolled [low, high] pair |
| onValueChange | (value: [number, number]) => void | — | Called whenever either thumb moves |
| minGap | number | 0 | Minimum distance kept between the two thumbs |
| min | number | 0 | Minimum lower bound value |
| max | number | 100 | Maximum upper bound value |
| step | number | 1 | Granular increment/decrement step size |
| label | ReactNode | — | Field label associated with the lower thumb |
| description | ReactNode | — | Canonical helper text rendered below the range and wired to both inputs via `aria-describedby` |
| error | ReactNode | — | Validation message rendered below the range with `role='alert'`; sets `aria-invalid` on both inputs |
| showValue | boolean | false | Renders the formatted low – high readout |
| showValueTooltip | boolean | false | Floating formatted value badges above each thumb while hovered or focused |
| formatValue | (val: number) => string | — | Custom formatter for displayed and aria-valuetext values |
| color | ShinColorProp | — | Intent color token or custom CSS color for the fill and thumbs |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Track thickness and thumb size scale |
| minLabel / maxLabel | string | "Minimum value" / "Maximum value" | Accessible labels for the two range inputs |
| disabled | boolean | false | Disables both range inputs |
| id | string | — | Explicit id for the lower-thumb input (upper thumb appends -max) |

## Usage notes

- RangeSlider extends the slider subpath with two native range inputs, minGap enforcement, track-click positioning, and RTL-aware fill. Pass name to submit both thumbs.

## Source

/docs/components/slider
