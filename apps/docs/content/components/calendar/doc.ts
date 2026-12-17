import type { DocItem } from "../../types";

export const doc = {
  slug: "calendar",
  title: "Calendar",
  description:
    "Ultra-lightweight, zero-dependency calendar engine with Gregorian, solar and Temporal-backed calendar systems, single/multiple/range selection, and modern month/year navigation.",
  rsc: false,
  npmImport: 'import { Calendar } from "@punctul/core/calendar";',
  props: [
    {
      component: "Calendar",
      name: "mode",
      type: "'single' | 'multiple' | 'range'",
      defaultValue: "'single'",
      description: "Selection mode: single date or date range [start, end]",
    },
    {
      component: "Calendar",
      name: "selected",
      type: "Date | Date[] | DateRange | undefined",
      description: "Controlled selected date or date range object",
    },
    {
      component: "Calendar",
      name: "onSelect",
      type: "(date: Date | Date[] | DateRange | undefined) => void",
      description: "Callback fired when user clicks or selects a date",
    },
    {
      component: "Calendar",
      name: "locale",
      type: "string",
      defaultValue: "'default'",
      description: "BCP 47 language tag for month and day name localization",
    },
    {
      component: "Calendar",
      name: "captionLayout",
      type: "'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years' | 'level'",
      defaultValue: "'label'",
      description:
        "Header layout: text label, native selects (both or one), or drill-up month/year level grids",
    },
    {
      component: "Calendar",
      name: "calendar",
      type: "string",
      defaultValue: "'gregory'",
      description:
        "Calendar system identifier, e.g. buddhist, japanese, roc, persian, islamic-umalqura, hebrew. 'auto' follows the locale; non-solar calendars require native Temporal support",
    },
    {
      component: "Calendar",
      name: "yearRange",
      type: "readonly [number, number]",
      description:
        "Bounds for the year list in the active calendar's year numbering (default: today −100/+10)",
    },
    {
      component: "Calendar",
      name: "reverseYears",
      type: "boolean",
      defaultValue: "false",
      description: "Reverse the year list, newest first",
    },
    {
      component: "Calendar",
      name: "monthFormat / yearFormat",
      type: "'numeric' | '2-digit' | 'short' | 'long' | 'narrow' / 'numeric' | '2-digit'",
      description: "Formatting for month and year labels in dropdowns and level grids",
    },
    {
      component: "Calendar",
      name: "showTodayButton / todayLabel",
      type: "boolean / string",
      defaultValue: "false / 'Today'",
      description:
        "Show a Today shortcut and customize its label; the button is disabled when today is outside bounds or disabled",
    },
    {
      component: "Calendar",
      name: "previousLabel / nextLabel",
      type: "string",
      defaultValue: "view-aware English labels",
      description: "Accessible labels for the previous and next navigation buttons",
    },
    {
      component: "Calendar",
      name: "monthLabel",
      type: "string",
      defaultValue: "'Select month'",
      description: "Accessible label for the month dropdown",
    },
    {
      component: "Calendar",
      name: "yearLabel",
      type: "string",
      defaultValue: "'Select year'",
      description: "Accessible label for the year dropdown",
    },
    {
      component: "Calendar",
      name: "label",
      type: "string",
      defaultValue: "'Calendar'",
      description: "Accessible name for the calendar group",
    },
    {
      component: "Calendar",
      name: "firstDayOfWeek",
      type: "0 | 1 | 2 | 3 | 4 | 5 | 6",
      defaultValue: "locale",
      description:
        "First day of the calendar grid (0 = Sunday … 6 = Saturday). Defaults to the locale's first day via Intl.Locale",
    },
    {
      component: "Calendar",
      name: "minDate",
      type: "Date",
      description: "Earliest selectable calendar date",
    },
    {
      component: "Calendar",
      name: "maxDate",
      type: "Date",
      description: "Latest selectable calendar date",
    },
    {
      component: "Calendar",
      name: "disabled",
      type: "(date: Date) => boolean",
      description: "Function to selectively disable specific calendar dates (e.g. weekends)",
    },
    {
      component: "Calendar",
      name: "defaultSelected",
      type: "Date | Date[] | DateRange",
      description: "Initial uncontrolled selection (single, multiple or range depending on mode)",
    },
    {
      component: "Calendar",
      name: "month",
      type: "Date",
      description: "Controlled visible month",
    },
    {
      component: "Calendar",
      name: "defaultMonth",
      type: "Date",
      description: "Initial visible month (falls back to the selected date's month, else today)",
    },
    {
      component: "Calendar",
      name: "onMonthChange",
      type: "(month: Date) => void",
      description: "Callback fired when the visible month changes",
    },
    {
      component: "Calendar",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and font size density",
    },
    {
      component: "Calendar",
      name: "today",
      type: "Date",
      description:
        "Explicit current date for deterministic SSR and tests (omitting it defers to the client clock)",
    },
    {
      component: "useCalendar",
      name: "mode / selected / onSelect / month / minDate / maxDate / disabled / locale / firstDayOfWeek",
      type: "UseCalendarOptions",
      description:
        "Headless calendar state engine: returns { currentMonth, prevMonth, nextMonth, gridDays, selectDate, isSelected, isDayDisabled, handleGridKeyDown, toDateKey, … } for building a custom calendar UI",
    },
    {
      component: "toDateKey",
      name: "date",
      type: "(date: Date) => string",
      description: "Stable `YYYY-M-D` day key used for selection and roving-focus lookups",
    },
  ],
} satisfies DocItem;
