import type { DocItem } from "../../types";

export const doc = {
  slug: "date-time-picker",
  title: "DateTimePicker",
  description:
    "Anchored calendar and native time field with a Done confirmation; commits a local Date in controlled and uncontrolled modes. Supports built-in label, description, and error field props.",
  rsc: false,
  npmImport: 'import { DateTimePicker } from "@punctul/core/date-time-picker";',
  props: [
    {
      component: "DateTimePicker",
      name: "aria-label",
      type: "string",
      description: "Accessible name for the default trigger when no visible label is present",
    },
    {
      component: "DateTimePicker",
      name: "value",
      type: "Date | undefined",
      description: "Controlled selected local date and time",
    },
    {
      component: "DateTimePicker",
      name: "defaultValue",
      type: "Date | undefined",
      description: "Initial uncontrolled selected local date and time",
    },
    {
      component: "DateTimePicker",
      name: "onValueChange",
      type: "(date: Date | undefined) => void",
      description: "Callback fired when the selected date or time changes",
    },
    {
      component: "DateTimePicker",
      name: "label",
      type: "ReactNode",
      description:
        "Visible field label rendered above the trigger and wired via aria-labelledby; shows a required indicator when required",
    },
    {
      component: "DateTimePicker",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text shown below the trigger when there is no error",
    },
    {
      component: "DateTimePicker",
      name: "error",
      type: "ReactNode",
      description:
        "Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid",
    },
    {
      component: "DateTimePicker",
      name: "placeholder",
      type: "string",
      defaultValue: "'Select date and time...'",
      description: "Trigger placeholder text",
    },
    {
      component: "DateTimePicker",
      name: "clearLabel",
      type: "string",
      defaultValue: "'Clear date and time'",
      description: "Accessible label for the clear button",
    },
    {
      component: "DateTimePicker",
      name: "dialogLabel",
      type: "string",
      defaultValue: "'Choose date and time'",
      description: "Accessible label for the calendar popup",
    },
    {
      component: "DateTimePicker",
      name: "formatDateTime",
      type: "(date: Date, locale?: string, calendar?: string) => string",
      description: "Custom trigger formatting function",
    },
    {
      component: "DateTimePicker",
      name: "minDate",
      type: "Date",
      description:
        "Earliest selectable date and time. The time portion constrains the boundary day.",
    },
    {
      component: "DateTimePicker",
      name: "maxDate",
      type: "Date",
      description: "Latest selectable date and time. The time portion constrains the boundary day.",
    },
    {
      component: "DateTimePicker",
      name: "disabled",
      type: "boolean | ((date: Date) => boolean)",
      defaultValue: "false",
      description: "Disables the trigger or individual calendar dates",
    },
    {
      component: "DateTimePicker",
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description:
        "Forwards aria-required to the trigger button. With `name`, an empty value also blocks `Form` / `useForm` submission",
    },
    {
      component: "DateTimePicker",
      name: "locale",
      type: "string",
      defaultValue: "'default'",
      description: "BCP 47 locale for trigger, calendar, and time labels",
    },
    {
      component: "DateTimePicker",
      name: "calendar",
      type: "string",
      defaultValue: "'gregory'",
      description: "Calendar system identifier; 'auto' follows the locale",
    },
    {
      component: "DateTimePicker",
      name: "captionLayout",
      type: "'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years' | 'level'",
      defaultValue: "'label'",
      description: "Calendar header layout",
    },
    {
      component: "DateTimePicker",
      name: "showTodayButton",
      type: "boolean",
      defaultValue: "false",
      description: "Show a Today shortcut inside the calendar",
    },
    {
      component: "DateTimePicker",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Trigger, calendar, and time field density",
    },
    {
      component: "DateTimePicker",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the trigger and popup time field",
    },
    {
      component: "DateTimePicker",
      name: "name",
      type: "string",
      description:
        "Form field name. Renders a hidden local datetime input (`YYYY-MM-DDTHH:mm[:ss]`).",
    },
    {
      component: "DateTimePicker",
      name: "step",
      type: "number",
      defaultValue: "60",
      description: "Time precision in seconds; values below 60 display seconds",
    },
    {
      component: "DateTimePicker",
      name: "defaultTime",
      type: "TimeParts",
      description:
        "Time applied when a date is chosen before any time exists (default: now rounded to step)",
    },
    {
      component: "DateTimePicker",
      name: "timeLabel",
      type: "string",
      defaultValue: "'Time'",
      description: "Accessible label for the time field",
    },
    {
      component: "DateTimePicker",
      name: "doneLabel",
      type: "string",
      defaultValue: "'Done'",
      description: "Text for the popup confirmation button",
    },
    {
      component: "DateTimePicker",
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "false",
      description: "Close the popup immediately after a day is selected",
    },
    {
      component: "DateTimePicker",
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom-start'",
      description: "Floating position alignment",
    },
    {
      component: "DateTimePicker",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "CSS positioning strategy for the floating popover",
    },
    {
      component: "DateTimePicker",
      name: "open",
      type: "boolean",
      description: "Controlled popover open state",
    },
    {
      component: "DateTimePicker",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial popover open state",
    },
    {
      component: "DateTimePicker",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired when the popover opens or closes",
    },
    {
      component: "DateTimePicker",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default trigger element — an empty rendered element receives display text + icon (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged",
    },
    {
      component: "DateTimePicker",
      name: "children",
      type: "ReactNode",
      description:
        "Custom trigger content when using render (replaces the default display text + icon; the clear button stays a sibling)",
    },
  ],
} satisfies DocItem;
