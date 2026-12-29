import type { DocItem } from "../../types";

export const doc = {
  slug: "diff-viewer",
  title: "DiffViewer",
  description:
    "Server-rendered line diff with unified or split view, word-level highlights, and collapsible unchanged lines.",
  rsc: true,
  npmImport: 'import { DiffViewer } from "@punctul/core/diff-viewer";',
  notes: [
    "A Server Component: collapsing uses native <details>, so it ships no client JavaScript.",
    "Every line is rendered; it is meant for files up to a few thousand lines.",
    "Very large changed blocks are shown as a whole removal and addition instead of a line-by-line match.",
  ],
  props: [
    {
      component: "DiffViewer",
      name: "before / after",
      type: "string",
      required: true,
      description: "The two texts to compare",
    },
    {
      component: "DiffViewer",
      name: "view",
      type: "'unified' | 'split'",
      defaultValue: "'unified'",
      description: "One column, or old and new side by side",
    },
    {
      component: "DiffViewer",
      name: "context",
      type: "number",
      defaultValue: "3",
      description: "Unchanged lines kept around each change",
    },
    {
      component: "DiffViewer",
      name: "title",
      type: "ReactNode",
      description: "Header content, such as the file name",
    },
    {
      component: "DiffViewer",
      name: "actions",
      type: "ReactNode",
      description: "Extra header controls",
    },
    {
      component: "DiffViewer",
      name: "labels",
      type: "DiffViewerLabels",
      description:
        "region, added, removed, unchangedLines(count), noChanges, noNewline, summary(added, removed)",
    },
  ],
} satisfies DocItem;
