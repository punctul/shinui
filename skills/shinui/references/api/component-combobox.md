<!-- AUTO-GENERATED from apps/docs/content/components/combobox/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Combobox

> Client component · [Live documentation](/docs/components/combobox)

Searchable single and multi-select combobox with grouped options, anchored floating collision detection, keyboard navigation, and zero runtime dependencies. The trigger has no built-in label/error/helper props — compose it with FormField + FormControl (or pass aria-label).

## Installation

Eject the source into your project:

```bash
npx shinui add combobox
```

Or import the published package:

```tsx
import { Combobox, ComboboxTrigger, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxSeparator } from "@punctul/core/combobox";
```

## Props

### Combobox

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string \| string[] | — | Controlled selected value or array of values |
| defaultValue | string \| string[] | — | Initial uncontrolled selected value |
| onValueChange | (value: string \| string[] \| undefined) => void | — | Callback fired when selection changes |
| multiple | boolean | false | Enables multi-selection tag mode |
| open | boolean | — | Controlled dropdown open state |
| defaultOpen | boolean | false | Initial open state |
| onOpenChange | (open: boolean) => void | — | Callback fired on dropdown toggle |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and font size density |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the trigger surface |
| disabled | boolean | false | Disables combobox trigger and input |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl |
| name | string | — | Form field name; renders hidden input(s) so single or multiple selections participate in FormData |
| placement | Placement | 'bottom-start' | Floating placement alignment |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy |
| filter | (label: string, search: string) => boolean | — | Custom filter predicate function |
| getOptionLabel | (value: string) => string \| undefined | — | Resolves a value to its display label before any ComboboxItem has mounted (pre-selected values); takes precedence over registered item labels |
| resetSearchOnClose | boolean | true | Clears the search query when the popup closes so re-opening never restores a stale filter |

### ComboboxTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placeholder | string | 'Select an option...' | Placeholder text shown when no item is selected |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger element — an empty rendered element receives the display content and arrow (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged |

### ComboboxInput

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placeholder | string | 'Search options...' | Search filter input placeholder |
| onValueChange | (val: string) => void | — | Callback fired when the search query text changes |

### ComboboxItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Item value key |
| label | string | — | Text label used for searching and the trigger display; required when children are not plain text (icons, rich JSX) |
| disabled | boolean | false | Disables this option |

### ComboboxEmpty

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Placeholder view displayed when search yields no matches |

### ComboboxGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Groups related options under a ComboboxLabel; groups whose items are all filtered out collapse automatically |

### ComboboxLabel

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Visible group caption and accessible name for the surrounding option group |

### ComboboxSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'hr'> | — | Visual divider between option groups; non-interactive and skipped by keyboard navigation |

### useCombobox

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value / defaultValue / multiple / open / filter / disabled | UseComboboxOptions | — | Headless combobox state engine (selection, filtering, active option, open state) for building a custom UI; also exports defaultComboboxFilter(label, search) |

### defaultComboboxFilter

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| label / search | (label: string, search: string) => boolean | — | Case-insensitive substring predicate used when no custom filter is provided |

## Source

/docs/components/combobox
