"use client";

import { List, ListItem } from "@punctul/core/list";
import { InlineCode } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

interface ListPlaygroundProps {
  as: "ul" | "ol";
  marker: "none" | "disc" | "decimal";
  orientation: "vertical" | "horizontal";
  density: "compact" | "default" | "ultra";
  tone: "default" | "muted";
  size: "sm" | "md" | "lg";
}

const LIST_ITEMS = [
  "RSC-safe by default.",
  "Markers and spacing come from tokens.",
  "Nested lists inherit the same rhythm.",
  "Use VirtualList for 100k-row datasets.",
] as const;

export const Playground = definePlayground<ListPlaygroundProps>({
  component: "List",
  imports: [
    'import { List, ListItem } from "@punctul/core/list";',
    'import { InlineCode } from "@punctul/core/typography";',
  ],
  controls: {
    as: {
      options: ["ul", "ol"],
      default: "ul",
    },
    marker: {
      options: ["none", "disc", "decimal"],
      default: "disc",
    },
    orientation: {
      options: ["vertical", "horizontal"],
      default: "vertical",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    tone: {
      options: ["default", "muted"],
      default: "default",
    },
    size: {
      options: ["sm", "md", "lg"],
      default: "md",
    },
  },
  snippet: (values) =>
    `<List as="${values.as}" marker="${values.marker}" density="${values.density}" tone="${values.tone}" size="${values.size}">\n  <ListItem>RSC-safe by default.</ListItem>\n  <ListItem>\n    Markers use <InlineCode>var(--shin-*)</InlineCode> tokens.\n  </ListItem>\n</List>`,
  render: (values) => (
    <List
      as={values.as}
      marker={values.marker}
      orientation={values.orientation}
      density={values.density}
      tone={values.tone}
      size={values.size}
    >
      {LIST_ITEMS.map((item, index) => (
        <ListItem key={item}>
          {index === 1 ? (
            <>
              Markers and spacing come from <InlineCode>var(--shin-*)</InlineCode> tokens.
            </>
          ) : (
            item
          )}
        </ListItem>
      ))}
    </List>
  ),
});
