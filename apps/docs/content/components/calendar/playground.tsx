"use client";

import {
  Calendar,
  type CalendarCaptionLayout,
  type CalendarDensity,
  type DateRange,
} from "@punctul/core/calendar";
import { Text } from "@punctul/core/typography";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface CalendarPlaygroundProps {
  mode: "single" | "range";
  density: CalendarDensity;
  firstDayOfWeek: "0" | "1" | "6";
  locale: "en-US" | "vi-VN" | "fr-FR" | "ja-JP" | "th-TH" | "fa-IR";
  calendar: string;
  dateBounds: "none" | "past30" | "next30";
  disableWeekends: boolean;
  captionLayout: CalendarCaptionLayout;
  showTodayButton: boolean;
  reverseYears: boolean;
  previousLabel: string;
  nextLabel: string;
}

function CalendarPreview({
  mode,
  density,
  firstDayOfWeek,
  locale,
  calendar,
  dateBounds,
  disableWeekends,
  captionLayout,
  showTodayButton,
  reverseYears,
  previousLabel,
  nextLabel,
}: CalendarPlaygroundProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(undefined);

  const fdw = Number(firstDayOfWeek) as 0 | 1 | 6;
  const now = Date.now();
  const bounds =
    dateBounds === "past30"
      ? { minDate: new Date(now - 30 * 24 * 60 * 60 * 1000) }
      : dateBounds === "next30"
        ? { maxDate: new Date(now + 30 * 24 * 60 * 60 * 1000) }
        : {};
  const disabled = disableWeekends
    ? (date: Date) => date.getDay() === 0 || date.getDay() === 6
    : undefined;
  const common = {
    density,
    firstDayOfWeek: fdw,
    locale,
    calendar,
    captionLayout,
    showTodayButton,
    reverseYears,
    previousLabel: previousLabel || undefined,
    nextLabel: nextLabel || undefined,
    ...bounds,
    ...(disabled ? { disabled } : {}),
  };

  if (mode === "range") {
    return (
      <>
        <Calendar mode="range" selected={selectedRange} onSelect={setSelectedRange} {...common} />
        {selectedRange?.from && (
          <Text variant="muted">
            Range: <strong>{selectedRange.from.toLocaleDateString(locale)}</strong>
            {selectedRange.to
              ? ` – ${selectedRange.to.toLocaleDateString(locale)}`
              : " (choose end date)"}
          </Text>
        )}
      </>
    );
  }

  return (
    <>
      <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} {...common} />
      {selectedDate && (
        <Text variant="muted">
          Selected: <strong>{selectedDate.toLocaleDateString(locale)}</strong>
        </Text>
      )}
    </>
  );
}

export const Playground = definePlayground<CalendarPlaygroundProps>({
  component: "Calendar",
  controls: {
    mode: {
      options: ["single", "range"],
      default: "single",
      description: "Selection mode: single date or date range",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
      description: "Calendar cell padding and font scale",
    },
    firstDayOfWeek: {
      demo: true,
      options: ["0", "1", "6"],
      default: "0",
      description: "0 Sunday, 1 Monday, 6 Saturday",
    },
    locale: {
      demo: true,
      options: ["en-US", "vi-VN", "fr-FR", "ja-JP", "th-TH", "fa-IR"],
      default: "en-US",
      description: "Locale used for month, weekday and calendar labels",
    },
    calendar: {
      options: [
        "gregory",
        "buddhist",
        "japanese",
        "roc",
        "persian",
        "islamic-umalqura",
        "hebrew",
        "auto",
      ],
      default: "gregory",
      description: "Active calendar system; non-solar calendars need temporal support",
    },
    dateBounds: {
      options: ["none", "past30", "next30"],
      default: "none",
      description: "Selectable range preset",
    },
    disableWeekends: {
      default: false,
      description: "Disable Saturday and Sunday selection",
    },
    captionLayout: {
      demo: true,
      options: ["label", "dropdown", "dropdown-months", "dropdown-years", "level"],
      default: "level",
      description: "Header layout: label, native selects, or month/year level grids",
    },
    showTodayButton: {
      demo: true,
      default: true,
      description: "Show a Today shortcut below the grid",
    },
    reverseYears: {
      default: false,
      description: "Newest year first in the year list",
    },
    previousLabel: {
      demo: true,
      default: "",
      description: "Override previous navigation aria-label",
    },
    nextLabel: {
      demo: true,
      default: "",
      description: "Override next navigation aria-label",
    },
  },
  snippet: (values) => `<Calendar
  mode="${values.mode}"
  density="${values.density}"
  firstDayOfWeek={${values.firstDayOfWeek}}
  locale="${values.locale}"
  calendar="${values.calendar}"
  captionLayout="${values.captionLayout}"
  showTodayButton={${values.showTodayButton}}${values.reverseYears ? "\n  reverseYears" : ""}${values.previousLabel.length > 0 ? `\n  previousLabel="${values.previousLabel}"` : ""}${values.nextLabel.length > 0 ? `\n  nextLabel="${values.nextLabel}"` : ""}${values.dateBounds === "past30" ? "\n  minDate={thirtyDaysAgo}" : ""}${values.dateBounds === "next30" ? "\n  maxDate={thirtyDaysFromNow}" : ""}${values.disableWeekends ? "\n  disabled={(date) => date.getDay() === 0 || date.getDay() === 6}" : ""}
  selected={${values.mode === "range" ? "selectedRange" : "selectedDate"}}
  onSelect={${values.mode === "range" ? "setSelectedRange" : "setSelectedDate"}}
/>`,
  render: (values) => (
    <CalendarPreview
      mode={values.mode}
      density={values.density}
      firstDayOfWeek={values.firstDayOfWeek}
      locale={values.locale}
      calendar={values.calendar}
      dateBounds={values.dateBounds}
      disableWeekends={values.disableWeekends}
      captionLayout={values.captionLayout}
      showTodayButton={values.showTodayButton}
      reverseYears={values.reverseYears}
      previousLabel={values.previousLabel}
      nextLabel={values.nextLabel}
    />
  ),
});
