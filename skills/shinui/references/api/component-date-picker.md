<!-- AUTO-GENERATED from apps/docs/content/components/date-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# DatePicker

> Client component · [Live documentation](/docs/components/date-picker)

Anchored popover date picker with formatted input display, clear button, single/range date selection, and built-in label, description, and error field props.

## Installation

Eject the source into your project:

```bash
npx shinui add date-picker
```

Or import the published package:

```tsx
import { DatePicker, RangeDatePicker } from "@punctul/core/date-picker";
```

## Props

### DatePicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode | 'single' | 'single' | Single date selection mode |
| value | Date \| undefined | — | Controlled selected date |
| defaultValue | Date \| undefined | — | Initial uncontrolled selected date |
| onValueChange | (date: Date \| undefined) => void | — | Callback fired when date is picked |
| label | ReactNode | — | Visible field label rendered above the trigger and wired via aria-labelledby; shows a required indicator when required |
| description | ReactNode | — | Canonical helper text shown below the trigger when there is no error |
| error | ReactNode | — | Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid |
| placeholder | string | 'Select date...' | Trigger button placeholder text |
| clearLabel | string | 'Clear date' | Accessible label for the clear button |
| dialogLabel | string | 'Choose date' | Accessible label for the calendar popup |
| formatDate | (date: Date, locale?: string, calendar?: string) => string | — | Custom date formatting function |
| editable | boolean | false | Single mode only: render a text input instead of the trigger button so a date can be typed. Enter/blur commit valid dates, invalid text marks the field invalid while keeping the draft, Escape reverts, and empty text clears the selection. Custom render/children trigger overrides are ignored while editable |
| formatInput | (date: Date) => string | — | Formats the editable input value (defaults to local YYYY-MM-DD) |
| parseInput | (text: string) => Date \| null | — | Parses typed editable input; return null for invalid text (defaults to strict local YYYY-MM-DD with calendar round-trip validation) |
| openCalendarLabel | string | 'Open calendar' | Accessible label for the calendar toggle button in editable mode |
| minDate | Date | — | Earliest selectable date |
| maxDate | Date | — | Latest selectable date |
| locale | string | 'default' | Localization locale tag |
| calendar | string | 'gregory' | Calendar system identifier; 'auto' follows the locale |
| captionLayout | 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years' \| 'level' | 'label' | Calendar header layout |
| showTodayButton | boolean | false | Show a Today shortcut inside the calendar popup |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Button and popover density |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the trigger surface (single and range modes) |
| placement | Placement | 'bottom-start' | Floating position alignment |
| closeOnSelect | boolean | true | Automatically closes calendar popover immediately after date click |
| open | boolean | — | Controlled popover open state |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger element — an empty rendered element receives display text + icon (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged |
| children | ReactNode | — | Custom trigger content when using render (replaces the default display text + icon; the clear button stays a sibling) |
| defaultOpen | boolean | false | Initial popover open state (also available on RangeDatePicker) |
| onOpenChange | (open: boolean) => void | — | Callback fired when the popover opens or closes (also on RangeDatePicker) |
| disabled | boolean \| ((date: Date) => boolean) | false | Disables the trigger (boolean) or individual calendar dates (predicate) (also on RangeDatePicker) |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl. With `name`, an empty value also blocks `Form` / `useForm` submission |
| name | string | — | Form field name. Single mode renders a hidden ISO date input; range mode renders `name` (from) and a `name-end` (to) hidden input. |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy for the floating popover (also on RangeDatePicker) |

### RangeDatePicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode | 'range' | — | Range mode returning { from, to }. Optional on the dedicated RangeDatePicker export, which always uses range; required on DatePicker. |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the trigger surface |
| value | DateRange \| undefined | — | Controlled selected range |
| onValueChange | (range: DateRange \| undefined) => void | — | Callback fired when range selection changes |
| label | ReactNode | — | Visible field label rendered above the trigger and wired via aria-labelledby; shows a required indicator when required |
| description | ReactNode | — | Canonical helper text shown below the trigger when there is no error |
| error | ReactNode | — | Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid |
| formatRange | (range: DateRange, locale?: string, calendar?: string) => string | — | Custom range text formatting function |
| defaultValue | DateRange | — | Initial uncontrolled selected range |
| placeholder | string | 'Select date range...' | Trigger button placeholder text for range mode |
| clearLabel | string | 'Clear date range' | Accessible label for the clear button |
| dialogLabel | string | 'Choose date range' | Accessible label for the calendar popup |
| minDate | Date | — | Earliest selectable date |
| maxDate | Date | — | Latest selectable date |
| disabled | boolean \| ((date: Date) => boolean) | false | Disables the trigger (boolean) or individual calendar dates (predicate) |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl. With `name`, an empty value also blocks `Form` / `useForm` submission |
| locale | string | 'default' | BCP 47 locale for month and weekday labels |
| calendar | string | 'gregory' | Calendar system identifier; 'auto' follows the locale |
| captionLayout | 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years' \| 'level' | 'label' | Calendar header layout |
| showTodayButton | boolean | false | Show a Today shortcut inside the calendar popup |
| density | CalendarDensity | 'default' | Calendar cell density scale |
| name | string | — | Form field name; renders hidden ISO inputs as `name` (from) and `name-end` (to) |
| placement | Placement | 'bottom-start' | Preferred floating calendar placement with viewport collision fallbacks |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy for the floating calendar |
| open | boolean | — | Controlled popover open state (pair with `onOpenChange`) |
| defaultOpen | boolean | false | Initial popover open state for uncontrolled usage |
| onOpenChange | (open: boolean) => void | — | Fired when the calendar opens or closes |
| render | TriggerRender<DatePickerTriggerRenderProps> | — | Replaces the default trigger `<button>` — accepts an element or a render function; custom elements own their styling and keep behavior, ARIA, ref and className merged |

## Source

/docs/components/date-picker
