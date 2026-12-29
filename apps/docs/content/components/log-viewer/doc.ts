import type { DocItem } from "../../types";

export const doc = {
  slug: "log-viewer",
  title: "LogViewer",
  description:
    "Virtualized log console with ANSI colors, level filter, search, copy, and follow-the-tail scrolling.",
  rsc: false,
  npmImport: 'import { LogViewer } from "@punctul/core/log-viewer";',
  notes: [
    "Each line needs a unique, stable id; a running counter works.",
    "The output area uses the dark theme in both page themes so ANSI colors stay readable.",
    "Copy takes the filtered lines; select text to copy a smaller range.",
  ],
  props: [
    {
      component: "LogViewer",
      name: "lines",
      type: "readonly LogLine[]",
      required: true,
      description: "{ id, message, level?, time? }; message may contain ANSI sequences",
    },
    {
      component: "LogViewer",
      name: "height",
      type: "number | string",
      defaultValue: "360",
      description: "Height of the scroll area",
    },
    {
      component: "LogViewer",
      name: "followTail",
      type: "boolean",
      defaultValue: "true",
      description: "Keep the newest line in view until the user scrolls up",
    },
    {
      component: "LogViewer",
      name: "actions",
      type: "ReactNode",
      description: "Extra toolbar controls",
    },
    {
      component: "LogViewer",
      name: "emptyContent",
      type: "ReactNode",
      defaultValue: "'No log lines'",
      description: "Shown when nothing matches or there are no lines",
    },
    {
      component: "LogViewer",
      name: "labels",
      type: "LogViewerLabels",
      description:
        "region, search, levelFilter, allLevels, levels, copy, copied, jumpToLatest, lineCount(shown, total)",
    },
  ],
} satisfies DocItem;
