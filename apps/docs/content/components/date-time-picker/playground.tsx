"use client";

import type { CalendarCaptionLayout } from "@punctul/core/calendar";
import { DateTimePicker } from "@punctul/core/date-time-picker";
import { definePlayground } from "@/components/playground/define-playground";

interface DateTimePickerPlaygroundProps {
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  locale: "en-US" | "vi-VN" | "fr-FR" | "ja-JP" | "th-TH" | "fa-IR";
  calendar: string;
  captionLayout: CalendarCaptionLayout;
  showTodayButton: boolean;
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  strategy: "absolute" | "fixed";
  step: "60" | "300" | "900" | "1";
  defaultTime: "now" | "09:00" | "17:30";
  dateBounds: "none" | "past30" | "next30";
  closeOnSelect: boolean;
  disabled: boolean;
  label: string;
  description: string;
  hasError: boolean;
}

const DEFAULT_TIMES = {
  "09:00": { hours: 9, minutes: 0 },
  "17:30": { hours: 17, minutes: 30 },
} as const;

export const Playground = definePlayground<DateTimePickerPlaygroundProps>({
  component: "DateTimePicker",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    locale: {
      demo: true,
      options: ["en-US", "vi-VN", "fr-FR", "ja-JP", "th-TH", "fa-IR"],
      default: "en-US",
      description: "Locale used to format dates, weekdays, and time",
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
    step: {
      options: ["60", "300", "900", "1"],
      default: "60",
      description: "Seconds precision; 1 shows seconds",
    },
    defaultTime: {
      demo: true,
      options: ["now", "09:00", "17:30"],
      default: "now",
      description: "Initial time applied to the first date pick",
    },
    dateBounds: {
      options: ["none", "past30", "next30"],
      default: "none",
      description: "Selectable range preset",
    },
    closeOnSelect: {
      default: false,
      description: "Close after a day is clicked instead of waiting for Done",
    },
    disabled: {
      default: false,
    },
    label: {
      default: "",
      description: "Visible field label rendered above the trigger",
    },
    description: {
      default: "Choose the date and time.",
      description: "Helper text shown below the trigger when there is no error",
    },
    hasError: {
      default: false,
      description: "Show an error message and invalid styling",
    },
  },
  snippet: (values) => `<DateTimePicker
  density="${values.density}"
  variant="${values.variant}"
  locale="${values.locale}"
  calendar="${values.calendar}"
  captionLayout="${values.captionLayout}"
  showTodayButton={${values.showTodayButton}}
  placement="${values.placement}"
  strategy="${values.strategy}"
  step={${values.step}}${
    values.defaultTime === "now"
      ? ""
      : `\n  defaultTime={{ hours: ${DEFAULT_TIMES[values.defaultTime].hours}, minutes: ${DEFAULT_TIMES[values.defaultTime].minutes} }}`
  }
  closeOnSelect={${values.closeOnSelect}}${values.label ? `\n  label="${values.label}"` : ""}${values.description ? `\n  description="${values.description}"` : ""}${values.hasError ? '\n  error="Please choose a date and time."' : ""}${values.dateBounds === "past30" ? "\n  minDate={thirtyDaysAgo}" : ""}${values.dateBounds === "next30" ? "\n  maxDate={thirtyDaysFromNow}" : ""}${values.disabled ? "\n  disabled" : ""}${values.label ? "" : '\n  aria-label="Event date and time"'}
/>`,
  render: (values) => {
    const now = Date.now();
    const bounds =
      values.dateBounds === "past30"
        ? { minDate: new Date(now - 30 * 24 * 60 * 60 * 1000) }
        : values.dateBounds === "next30"
          ? { maxDate: new Date(now + 30 * 24 * 60 * 60 * 1000) }
          : {};

    return (
      <DateTimePicker
        density={values.density}
        variant={values.variant}
        locale={values.locale}
        calendar={values.calendar}
        captionLayout={values.captionLayout}
        showTodayButton={values.showTodayButton}
        placement={values.placement}
        strategy={values.strategy}
        step={Number(values.step)}
        defaultTime={values.defaultTime === "now" ? undefined : DEFAULT_TIMES[values.defaultTime]}
        closeOnSelect={values.closeOnSelect}
        disabled={values.disabled}
        {...bounds}
        label={values.label || undefined}
        description={values.description || undefined}
        error={values.hasError ? "Please choose a date and time." : undefined}
        aria-label={values.label ? undefined : "Event date and time"}
      />
    );
  },
});
