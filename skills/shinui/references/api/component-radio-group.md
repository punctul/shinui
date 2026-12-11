<!-- AUTO-GENERATED from apps/docs/content/components/radio-group/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# RadioGroup

> Client component · [Live documentation](/docs/components/radio-group)

A native radio group for mutually exclusive choices, with pill and bordered segmented variants for compact single selection.

## Installation

Eject the source into your project:

```bash
npx shinui add radio-group
```

Or import the published package:

```tsx
import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";
```

## Props

### RadioGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string | — | Controlled selected value of the group |
| defaultValue | string | — | Initial uncontrolled selected value |
| onValueChange | (value: string) => void | — | Callback fired when selected radio item changes |
| name | string | — | Native form field name attribute for radio inputs |
| orientation | 'horizontal' \| 'vertical' | 'vertical' | Layout alignment and arrow navigation axis |
| variant | 'default' \| 'pill' \| 'bordered' | 'default' | Visual presentation; pill and bordered default to horizontal and preserve native radio semantics. Pill uses a sliding active indicator; bordered uses a filled active segment |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Item spacing and scale |
| disabled | boolean | false | Disables all radio items in group |
| required | boolean | false | Marks the radio group as required for HTML5 constraint validation and FormField parity |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or custom CSS color cascaded to all options (0 KB inline styles for tokens) |

### RadioGroupItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Unique value for this radio option |
| label | ReactNode | — | Label text for this option |
| description | ReactNode | — | Sub-description for this option |
| disabled | boolean | false | Disables this individual radio option |
| color | ShinColorProp | — | Optional override color for this individual radio option |

## Source

/docs/components/radio-group
