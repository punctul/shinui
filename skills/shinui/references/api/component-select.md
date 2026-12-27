<!-- AUTO-GENERATED from apps/docs/content/components/select/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Select & NativeSelect

> React Server Component (RSC) · [Live documentation](/docs/components/select)

Accessible floating select powered by @floating-ui/dom with roving keyboard focus; NativeSelect provides a native HTML <select> option. Both support built-in label, description, error, and async/empty states.

## Installation

Eject the source into your project:

```bash
npx shinui add select
```

Or import the published package:

```tsx
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@punctul/core/select";
import { NativeSelect } from "@punctul/core/select/native";
```

## Props

### Select

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string | — | Controlled selected value |
| defaultValue | string | — | Initial uncontrolled selected value |
| onValueChange | (value: string) => void | — | Callback fired when a value is selected |
| open | boolean | — | Controlled dropdown open state |
| defaultOpen | boolean | false | Initial uncontrolled open state |
| onOpenChange | (open: boolean) => void | — | Callback fired when menu toggles |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and height density scale |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the trigger surface |
| disabled | boolean | false | Disables interaction with select trigger |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl and shows a required indicator on the label |
| label | ReactNode | — | Visible field label rendered above the trigger and wired via aria-labelledby |
| description | ReactNode | — | Canonical helper text shown below the trigger when there is no error |
| error | ReactNode | — | Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |
| clearable | boolean | false | Shows an accessible clear button next to the trigger when a value is selected |
| clearLabel | string | 'Clear selection' | Accessible label for the clear button |
| loading | boolean | false | Replaces dropdown items with a loading status row (role='status') and marks the trigger aria-busy |
| loadingContent | ReactNode | 'Loading…' | Content rendered in the loading state |
| errorContent | ReactNode | — | Content rendered in the dropdown as an error status (role='alert') instead of items when not loading |
| emptyContent | ReactNode | — | Content rendered as an empty status row when the dropdown has no children/items and is not loading or in error |
| name | string | — | Form field name; renders a hidden input so the value participates in FormData |
| placement | Placement | 'bottom-start' | Floating position alignment |
| strategy | 'absolute' \| 'fixed' | 'absolute' | Floating UI positioning strategy for the dropdown panel |
| getOptionLabel | (value: string) => string \| undefined | — | Resolves a value to its display label before any SelectItem has mounted (pre-selected values, wrapper-rendered options); takes precedence over registered labels |

### SelectTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger element — an empty rendered element receives SelectValue + chevron (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged |
| children | ReactNode | — | Custom label used in place of SelectValue; the chevron is still appended |

### SelectValue

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placeholder | string | 'Select an option...' | Text shown when no option is selected |

### SelectContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| sideOffset | number | 4 | Pixel offset distance from trigger |

### SelectItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Value represented by this option |
| label | string | — | Display label for the trigger; required when children are not plain text (icons, rich JSX) |
| disabled | boolean | false | Disables option from keyboard and mouse selection |
| startSlot | ReactNode | — | Logical inline-start icon or avatar; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end icon or meta content slot; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |

### SelectGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Options grouped under role='group' |

### SelectLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Group heading label |

### NativeSelect

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the native <select> surface |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Height and padding density |
| label | ReactNode | — | Accessible top label |
| description | ReactNode | — | Canonical helper text shown below the select when there is no error; rendered with aria-describedby |
| error | ReactNode | — | Validation error rendered with role='alert'; takes precedence over description and sets aria-invalid |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |
| placeholder | string | — | Renders a disabled hidden placeholder <option> when no value is selected |
| hideChevron | boolean | false | Hides the custom SVG chevron |

### SelectSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'hr'> | — | Non-interactive divider between groups/items |

## Source

/docs/components/select
