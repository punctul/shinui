"use client";

import type { CalendarCaptionLayout } from "@punctul/core/calendar";
import { DatePicker } from "@punctul/core/date-picker";
import { definePlayground } from "@/components/playground/define-playground";

interface DatePickerPlaygroundProps {
  mode: "single" | "range";
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  disabled: boolean;
  placeholder: string;
  locale: "en-US" | "vi-VN" | "fr-FR" | "ja-JP" | "th-TH" | "fa-IR";
  calendar: string;
  captionLayout: CalendarCaptionLayout;
  showTodayButton: boolean;
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  strategy: "absolute" | "fixed";
  closeOnSelect: boolean;
  dateBounds: "none" | "past30" | "next30";
  label: string;
  description: string;
  hasError: boolean;
  editable: boolean;
}

export const Playground = definePlayground<DatePickerPlaygroundProps>({
  component: "DatePicker",
  controls: {
    mode: {
      options: ["single", "range"],
      default: "single",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    placeholder: {
      demo: true,
      default: "Select meeting date...",
    },
    locale: {
      demo: true,
      options: ["en-US", "vi-VN", "fr-FR", "ja-JP", "th-TH", "fa-IR"],
      default: "en-US",
      description: "Locale used to format dates and weekday labels",
    },
    calendar: {
      options: ["gregory", "buddhist", "japanese", "persian", "islamic-umalqura", "auto"],
      default: "gregory",
      description: "Active calendar system; non-solar calendars need temporal support",
    },
    captionLayout: {
      demo: true,
      options: ["label", "dropdown", "dropdown-months", "dropdown-years", "level"],
      default: "level",
      description: "Calendar header layout",
    },
    showTodayButton: {
      demo: true,
      default: true,
      description: "Show a Today shortcut inside the calendar",
    },
    placement: {
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
      description: "Calendar popup placement",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy",
    },
    closeOnSelect: {
      default: true,
      description: "Close the calendar after a date is selected",
    },
    dateBounds: {
      options: ["none", "past30", "next30"],
      default: "none",
      description: "Selectable range preset",
    },
    label: {
      default: "",
      description: "Visible field label rendered above the trigger",
    },
    description: {
      default: "Choose the date for your meeting.",
      description: "Helper text shown below the trigger when there is no error",
    },
    hasError: {
      default: false,
      description: "Show an error message and invalid styling",
    },
    editable: {
      default: false,
      description: "Single mode only: type dates directly into a text input",
    },
  },
  snippet: (values) => `<DatePicker
  mode="${values.mode}"
  density="${values.density}"
  variant="${values.variant}"
  locale="${values.locale}"
  calendar="${values.calendar}"
  captionLayout="${values.captionLayout}"
  showTodayButton={${values.showTodayButton}}
  placement="${values.placement}"
  strategy="${values.strategy}"
  closeOnSelect={${values.closeOnSelect}}${values.mode === "single" && values.editable ? "\n  editable" : ""}
  placeholder="${values.placeholder}"${values.label ? `\n  label="${values.label}"` : ""}${values.description ? `\n  description="${values.description}"` : ""}${values.hasError ? '\n  error="Please choose a valid date."' : ""}${values.dateBounds === "past30" ? "\n  minDate={thirtyDaysAgo}" : ""}${values.dateBounds === "next30" ? "\n  maxDate={thirtyDaysFromNow}" : ""}${values.disabled ? "\n  disabled" : ""}${values.label ? "" : '\n  aria-label="Target date picker"'}
/>`,
  render: (values) => {
    const now = Date.now();
    const bounds =
      values.dateBounds === "past30"
        ? { minDate: new Date(now - 30 * 24 * 60 * 60 * 1000) }
        : values.dateBounds === "next30"
          ? { maxDate: new Date(now + 30 * 24 * 60 * 60 * 1000) }
          : {};
    const sharedProps = {
      density: values.density,
      variant: values.variant,
      disabled: values.disabled,
      placeholder: values.placeholder,
      locale: values.locale,
      calendar: values.calendar,
      captionLayout: values.captionLayout,
      showTodayButton: values.showTodayButton,
      placement: values.placement,
      strategy: values.strategy,
      ...bounds,
      label: values.label || undefined,
      description: values.description || undefined,
      error: values.hasError ? "Please choose a valid date." : undefined,
      "aria-label": values.label ? undefined : "Target date picker",
    };

    return values.mode === "single" ? (
      <DatePicker
        mode="single"
        editable={values.editable}
        closeOnSelect={values.closeOnSelect}
        {...sharedProps}
      />
    ) : (
      <DatePicker mode="range" {...sharedProps} />
    );
  },
});
