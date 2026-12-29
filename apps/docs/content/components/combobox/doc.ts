import type { DocItem } from "../../types";

export const doc = {
  slug: "combobox",
  title: "Combobox",
  description:
    "Searchable single- and multi-select combobox with grouped options, anchored collision detection, and keyboard navigation. Supports built-in label, description, error, clearable, and async loading/error states.",
  rsc: false,
  npmImport:
    'import { Combobox, ComboboxTrigger, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxEmpty, ComboboxGroup, ComboboxLabel, ComboboxSeparator } from "@punctul/core/combobox";',
  props: [
    {
      component: "Combobox",
      name: "value",
      type: "string | string[]",
      description: "Controlled selected value or array of values",
    },
    {
      component: "Combobox",
      name: "defaultValue",
      type: "string | string[]",
      description: "Initial uncontrolled selected value",
    },
    {
      component: "Combobox",
      name: "onValueChange",
      type: "(value: string | string[] | undefined) => void",
      description: "Callback fired when selection changes",
    },
    {
      component: "Combobox",
      name: "multiple",
      type: "boolean",
      defaultValue: "false",
      description:
        "Enables multi-selection tag mode; when tags exist, a visually hidden hint describes the Backspace/Delete removal shortcut via aria-describedby",
    },
    {
      component: "Combobox",
      name: "open",
      type: "boolean",
      description: "Controlled dropdown open state",
    },
    {
      component: "Combobox",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial open state",
    },
    {
      component: "Combobox",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired on dropdown toggle",
    },
    {
      component: "Combobox",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and font size density",
    },
    {
      component: "Combobox",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the trigger surface",
    },
    {
      component: "Combobox",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables combobox trigger and input",
    },
    {
      component: "Combobox",
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description:
        "Forwards aria-required to the trigger/input and shows a required indicator on the label. With `name`, an empty value also blocks `Form` / `useForm` submission",
    },
    {
      component: "Combobox",
      name: "label",
      type: "ReactNode",
      description:
        "Visible field label rendered above the trigger and wired via aria-labelledby to the trigger and search input",
    },
    {
      component: "Combobox",
      name: "description",
      type: "ReactNode",
      description: "Canonical helper text shown below the trigger when there is no error",
    },
    {
      component: "Combobox",
      name: "error",
      type: "ReactNode",
      description:
        "Validation error rendered with role='alert' and wired via aria-describedby; takes precedence over description and sets aria-invalid",
    },
    {
      component: "Combobox",
      name: "clearable",
      type: "boolean",
      defaultValue: "false",
      description: "Shows an accessible clear button next to the trigger when a selection exists",
    },
    {
      component: "Combobox",
      name: "clearLabel",
      type: "string",
      defaultValue: "'Clear selection'",
      description: "Accessible label for the clear button",
    },
    {
      component: "Combobox",
      name: "removeHint",
      type: "string",
      defaultValue: "'Press Backspace or Delete to remove the last selected value.'",
      description: "Screen-reader hint for removing tags in multiple mode",
    },
    {
      component: "Combobox",
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description:
        "Replaces option list contents with a loading status row (role='status') and marks the trigger, input, and content aria-busy",
    },
    {
      component: "Combobox",
      name: "loadingContent",
      type: "ReactNode",
      defaultValue: "'Loading…'",
      description: "Content rendered in the loading state",
    },
    {
      component: "Combobox",
      name: "errorContent",
      type: "ReactNode",
      description:
        "Content rendered in the list as an error status (role='alert') instead of options when not loading",
    },
    {
      component: "Combobox",
      name: "name",
      type: "string",
      description:
        "Form field name; renders hidden input(s) so single or multiple selections participate in FormData",
    },
    {
      component: "Combobox",
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom-start'",
      description: "Floating placement alignment",
    },
    {
      component: "Combobox",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "CSS positioning strategy",
    },
    {
      component: "Combobox",
      name: "filter",
      type: "(label: string, search: string) => boolean",
      description: "Custom filter predicate; the default ignores case and Latin diacritics",
    },
    {
      component: "Combobox",
      name: "getOptionLabel",
      type: "(value: string) => string | undefined",
      description:
        "Resolves a value to its display label before any ComboboxItem has mounted (pre-selected values); takes precedence over registered item labels",
    },
    {
      component: "Combobox",
      name: "resetSearchOnClose",
      type: "boolean",
      defaultValue: "true",
      description:
        "Clears the search query when the popup closes so re-opening never restores a stale filter",
    },
    {
      component: "ComboboxTrigger",
      name: "placeholder",
      type: "string",
      defaultValue: "'Select an option...'",
      description: "Placeholder text shown when no item is selected",
    },
    {
      component: "ComboboxTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default trigger element — an empty rendered element receives the display content and arrow (or children); an element with its own children keeps them unless children is set. Custom elements own their styling; behavior, ARIA, ref and your className are merged",
    },
    {
      component: "ComboboxInput",
      name: "placeholder",
      type: "string",
      defaultValue: "'Search options...'",
      description: "Search filter input placeholder",
    },
    {
      component: "ComboboxInput",
      name: "onValueChange",
      type: "(val: string) => void",
      description: "Callback fired when the search query text changes",
    },
    {
      component: "ComboboxItem",
      name: "value",
      type: "string",
      required: true,
      description: "Item value key",
    },
    {
      component: "ComboboxItem",
      name: "label",
      type: "string",
      description:
        "Text label used for searching and the trigger display; required when children are not plain text (icons, rich JSX)",
    },
    {
      component: "ComboboxItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables this option",
    },
    {
      component: "ComboboxEmpty",
      name: "children",
      type: "ReactNode",
      description: "Placeholder view displayed when search yields no matches",
    },
    {
      component: "ComboboxGroup",
      name: "children",
      type: "ReactNode",
      description:
        "Groups related options under a ComboboxLabel; groups whose items are all filtered out collapse automatically",
    },
    {
      component: "ComboboxLabel",
      name: "children",
      type: "ReactNode",
      description: "Visible group caption and accessible name for the surrounding option group",
    },
    {
      component: "ComboboxSeparator",
      name: "…native props",
      type: "ComponentProps<'hr'>",
      description:
        "Visual divider between option groups; non-interactive and skipped by keyboard navigation",
    },
    {
      component: "useCombobox",
      name: "value / defaultValue / multiple / open / filter / disabled",
      type: "UseComboboxOptions",
      description:
        "Headless combobox state engine (selection, filtering, active option, open state) for building a custom UI; also exports defaultComboboxFilter(label, search)",
    },
    {
      component: "defaultComboboxFilter",
      name: "label / search",
      type: "(label: string, search: string) => boolean",
      description: "Case-insensitive substring predicate used when no custom filter is provided",
    },
  ],
} satisfies DocItem;
