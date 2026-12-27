<!-- AUTO-GENERATED from apps/docs/content/components/radio-group/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# RadioGroup

> Client component · [Live documentation](/docs/components/radio-group)

A native radio group for mutually exclusive choices, with soft and outline segmented variants for compact single selection. The group variant selects a segmented skin (not ShinFieldVariant). Built-in `label`, `description`, and `error` props wire `aria-labelledby`, `aria-describedby`, and `aria-invalid` on the radiogroup.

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
| variant | 'default' \| 'soft' \| 'outline' | 'default' | Visual presentation; soft and outline default to horizontal and preserve native radio semantics. Soft uses a sliding active indicator; outline uses a filled active segment |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Item spacing and scale |
| disabled | boolean | false | Disables all radio items in group |
| required | boolean | false | Marks the radio options required for HTML5 constraint validation and appends an asterisk to the group label |
| label | ReactNode | — | Group label rendered above the radios and wired via `aria-labelledby` |
| description | ReactNode | — | Canonical helper text rendered below the group when there is no error |
| error | ReactNode | — | Validation message rendered below the group with `role='alert'`; sets `aria-invalid` and invalid styling |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or a custom CSS color cascaded to all options. |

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
