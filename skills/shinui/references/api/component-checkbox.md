<!-- AUTO-GENERATED from apps/docs/content/components/checkbox/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Checkbox

> Client component · [Live documentation](/docs/components/checkbox)

Accessible native checkbox supporting intermediate/indeterminate state, density scales, and custom SVG icons.

## Installation

Eject the source into your project:

```bash
npx shinui add checkbox
```

Or import the published package:

```tsx
import { Checkbox } from "@punctul/core/checkbox";
```

## Props

### Checkbox

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| checked | boolean | — | Controlled checked state |
| defaultChecked | boolean | false | Initial uncontrolled checked state |
| indeterminate | boolean | false | Partially-selected dash state for nested groups |
| onCheckedChange | (checked: boolean) => void | — | Callback invoked when state changes |
| disabled | boolean | false | Disables interaction and dims control |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Box size and padding scale |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or custom CSS color for checked/indeterminate state (0 KB inline styles for tokens) |
| label | ReactNode | — | Accessible text label for the checkbox |
| description | ReactNode | — | Sub-label guidance information |
| error | ReactNode | — | Invalid validation state or error message |

## Source

/docs/components/checkbox
