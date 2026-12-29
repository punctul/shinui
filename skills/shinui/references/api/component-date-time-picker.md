<!-- AUTO-GENERATED from apps/docs/content/components/date-time-picker/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# DateTimePicker

> Client component · [Live documentation](/docs/components/date-time-picker)

Anchored calendar and native time field with a Done confirmation; commits a local Date in controlled and uncontrolled modes. Supports built-in label, description, and error field props.

## Installation

Eject the source into your project:

```bash
npx shinui add date-time-picker
```

Or import the published package:

```tsx
import { DateTimePicker } from "@punctul/core/date-time-picker";
```

## Props

### DateTimePicker

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| aria-label | string | — | Accessible name for the default trigger when no visible label is present |
| value | Date \| undefined | — | Controlled selected local date and time |
| defaultValue | Date \| undefined | — | Initial uncontrolled selected local date and time |
| onValueChange | (date: Date \| undefined) => void | — | Callback fired when the selected date or time changes |
| label | ReactNode | — | Visible field label rendered above the trigger and wired via aria-labelledby; shows a required indicator when required |
| description | ReactNode | — | Canonical helper text shown below the trigger when there is no error |
| error | ReactNode | — | Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid |
| placeholder | string | 'Select date and time...' | Trigger placeholder text |
| clearLabel | string | 'Clear date and time' | Accessible label for the clear button |
| dialogLabel | string | 'Choose date and time' | Accessible label for the calendar popup |
| formatDateTime | (date: Date, locale?: string, calendar?: string) => string | — | Custom trigger formatting function |
| minDate | Date | — | Earliest selectable date and time. The time portion constrains the boundary day. |
| maxDate | Date | — | Latest selectable date and time. The time portion constrains the boundary day. |
| disabled | boolean \| ((date: Date) => boolean) | false | Disables the trigger or individual calendar dates |
| required | boolean | false | Forwards aria-required to the trigger button. With `name`, an empty value also blocks `Form` / `useForm` submission |
| locale | string | 'default' | BCP 47 locale for trigger, calendar, and time labels |
| calendar | string | 'gregory' | Calendar system identifier; 'auto' follows the locale |
| captionLayout | 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years' \| 'level' | 'label' | Calendar header layout |
| showTodayButton | boolean | false | Show a Today shortcut inside the calendar |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Trigger, calendar, and time field density |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual skin of the trigger and popup time field |
| name | string | — | Form field name. Renders a hidden local datetime input (`YYYY-MM-DDTHH:mm[:ss]`). |
| step | number | 60 | Time precision in seconds; values below 60 display seconds |
| defaultTime | TimeParts | — | Time applied when a date is chosen before any time exists (default: now rounded to step) |
| timeLabel | string | 'Time' | Accessible label for the time field |
| doneLabel | string | 'Done' | Text for the popup confirmation button |
| closeOnSelect | boolean | false | Close the popup immediately after a day is selected |
| placement | Placement | 'bottom-start' | Floating position alignment |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy for the floating popover |
| open | boolean | — | Controlled popover open state |
| defaultOpen | boolean | false | Initial popover open state |
| onOpenChange | (open: boolean) => void | — | Callback fired when the popover opens or closes |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger element — an empty rendered element receives display text + icon (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged |
| children | ReactNode | — | Custom trigger content when using render (replaces the default display text + icon; the clear button stays a sibling) |

## Source

/docs/components/date-time-picker
