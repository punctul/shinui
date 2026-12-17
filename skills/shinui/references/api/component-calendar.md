<!-- AUTO-GENERATED from apps/docs/content/components/calendar/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Calendar

> Client component · [Live documentation](/docs/components/calendar)

Ultra-lightweight, zero-dependency calendar engine with Gregorian, solar and Temporal-backed calendar systems, single/multiple/range selection, and modern month/year navigation.

## Installation

Eject the source into your project:

```bash
npx shinui add calendar
```

Or import the published package:

```tsx
import { Calendar } from "@punctul/core/calendar";
```

## Props

### Calendar

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode | 'single' \| 'multiple' \| 'range' | 'single' | Selection mode: single date or date range [start, end] |
| selected | Date \| Date[] \| DateRange \| undefined | — | Controlled selected date or date range object |
| onSelect | (date: Date \| Date[] \| DateRange \| undefined) => void | — | Callback fired when user clicks or selects a date |
| locale | string | 'default' | BCP 47 language tag for month and day name localization |
| captionLayout | 'label' \| 'dropdown' \| 'dropdown-months' \| 'dropdown-years' \| 'level' | 'label' | Header layout: text label, native selects (both or one), or drill-up month/year level grids |
| calendar | string | 'gregory' | Calendar system identifier, e.g. buddhist, japanese, roc, persian, islamic-umalqura, hebrew. 'auto' follows the locale; non-solar calendars require native Temporal support |
| yearRange | readonly [number, number] | — | Bounds for the year list in the active calendar's year numbering (default: today −100/+10) |
| reverseYears | boolean | false | Reverse the year list, newest first |
| monthFormat / yearFormat | 'numeric' \| '2-digit' \| 'short' \| 'long' \| 'narrow' / 'numeric' \| '2-digit' | — | Formatting for month and year labels in dropdowns and level grids |
| showTodayButton / todayLabel | boolean / string | false / 'Today' | Show a Today shortcut and customize its label; the button is disabled when today is outside bounds or disabled |
| previousLabel / nextLabel | string | view-aware English labels | Accessible labels for the previous and next navigation buttons |
| monthLabel | string | 'Select month' | Accessible label for the month dropdown |
| yearLabel | string | 'Select year' | Accessible label for the year dropdown |
| label | string | 'Calendar' | Accessible name for the calendar group |
| firstDayOfWeek | 0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6 | locale | First day of the calendar grid (0 = Sunday … 6 = Saturday). Defaults to the locale's first day via Intl.Locale |
| minDate | Date | — | Earliest selectable calendar date |
| maxDate | Date | — | Latest selectable calendar date |
| disabled | (date: Date) => boolean | — | Function to selectively disable specific calendar dates (e.g. weekends) |
| defaultSelected | Date \| Date[] \| DateRange | — | Initial uncontrolled selection (single, multiple or range depending on mode) |
| month | Date | — | Controlled visible month |
| defaultMonth | Date | — | Initial visible month (falls back to the selected date's month, else today) |
| onMonthChange | (month: Date) => void | — | Callback fired when the visible month changes |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and font size density |
| today | Date | — | Explicit current date for deterministic SSR and tests (omitting it defers to the client clock) |

### useCalendar

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| mode / selected / onSelect / month / minDate / maxDate / disabled / locale / firstDayOfWeek | UseCalendarOptions | — | Headless calendar state engine: returns { currentMonth, prevMonth, nextMonth, gridDays, selectDate, isSelected, isDayDisabled, handleGridKeyDown, toDateKey, … } for building a custom calendar UI |

### toDateKey

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| date | (date: Date) => string | — | Stable `YYYY-M-D` day key used for selection and roving-focus lookups |

## Source

/docs/components/calendar
