<!-- AUTO-GENERATED from apps/docs/content/components/date-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# DatePicker

> Client component · [Live documentation](/docs/components/date-picker)

Anchored popover date picker with formatted input display, clear button, and single/range date selection.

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
| placeholder | string | 'Select date...' | Trigger button placeholder text |
| formatDate | (date: Date, locale?: string, calendar?: string) => string | — | Custom date formatting function |
| minDate | Date | — | Earliest selectable date |
| maxDate | Date | — | Latest selectable date |
| locale | string | 'default' | Localization locale tag |
| calendar | string | 'gregory' | Calendar system identifier; 'auto' follows the locale |
| captionLayout | 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years' \| 'level' | 'label' | Calendar header layout |
| showTodayButton | boolean | false | Show a Today shortcut inside the calendar popup |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Button and popover density |
| placement | Placement | 'bottom-start' | Floating position alignment |
| closeOnSelect | boolean | true | Automatically closes calendar popover immediately after date click |
| open | boolean | — | Controlled popover open state |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger element — display text and clear control (or children) are forwarded into it |
| children | ReactNode | — | Custom trigger content when using render (replaces the default display text + clear control) |
| defaultOpen | boolean | false | Initial popover open state (also available on RangeDatePicker) |
| onOpenChange | (open: boolean) => void | — | Callback fired when the popover opens or closes (also on RangeDatePicker) |
| disabled | boolean \| ((date: Date) => boolean) | false | Disables the trigger (boolean) or individual calendar dates (predicate) (also on RangeDatePicker) |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl |
| name | string | — | Form field name. Single mode renders a hidden ISO date input; range mode renders `name` (from) and a `name-end` (to) hidden input. |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy for the floating popover (also on RangeDatePicker) |

### RangeDatePicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode | 'range' | — | Range mode returning { from, to }. Optional on the dedicated RangeDatePicker export, which always uses range; required on DatePicker. |
| value | DateRange \| undefined | — | Controlled selected range |
| onValueChange | (range: DateRange \| undefined) => void | — | Callback fired when range selection changes |
| formatRange | (range: DateRange, locale?: string, calendar?: string) => string | — | Custom range text formatting function |
| defaultValue | DateRange | — | Initial uncontrolled selected range |
| placeholder | string | 'Select date range...' | Trigger button placeholder text for range mode |
| minDate | Date | — | Earliest selectable date |
| maxDate | Date | — | Latest selectable date |
| disabled | boolean \| ((date: Date) => boolean) | false | Disables the trigger (boolean) or individual calendar dates (predicate) |
| required | boolean | false | Forwards aria-required to the trigger button when used standalone or inside FormControl |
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
| render | TriggerRender<DatePickerTriggerRenderProps> | — | Replaces the default trigger `<button>`; accepts an element or a render function |

## Source

/docs/components/date-picker
