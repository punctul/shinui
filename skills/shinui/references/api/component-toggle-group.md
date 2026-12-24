<!-- AUTO-GENERATED from apps/docs/content/components/toggle-group/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# ToggleGroup

> Client component · [Live documentation](/docs/components/toggle-group)

Segmented buttons for non-form choices (views, filters, toolbars) with arrow-key roving focus. Semantic form choices belong in RadioGroup; on/off options in Switch.

## Installation

Eject the source into your project:

```bash
npx shinui add toggle-group
```

Or import the published package:

```tsx
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
```

## Props

### ToggleGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| type | 'single' \| 'multiple' | 'single' | One value at a time, or an independent set |
| value / defaultValue / onValueChange | string \| readonly string[] | — | Controlled and uncontrolled selection |
| orientation | 'horizontal' \| 'vertical' | 'horizontal' | Layout and arrow-key navigation direction |
| variant | 'soft' \| 'outline' \| 'ghost' | 'soft' | Track chrome: filled soft surface, single outline border, or borderless ghost track for toolbars |
| indicator | 'none' \| 'sliding' | 'none' | Opt-in sliding active indicator (single type only; ignored for multiple). Honors reduced motion. |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Three-tier density scale for the group items |
| color | ShinColorProp | — | Intent Channel color token or custom CSS color for the selected item |
| disabled | boolean | false | Disables every toggle item in the group |

### ToggleGroupItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Value this item toggles |

## Source

/docs/components/toggle-group
