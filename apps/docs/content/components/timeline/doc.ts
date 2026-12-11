import { densityProp } from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "timeline",
  title: "Timeline",
  description:
    "Vertical activity feed with status-colored markers, timestamps, and a pure-CSS connector rail.",
  rsc: true,
  npmImport: 'import { Timeline, TimelineItem } from "@punctul/core/timeline";',
  props: [
    densityProp({ component: "Timeline" }),
    {
      component: "TimelineItem",
      name: "title",
      type: "ReactNode",
      description: "Primary activity label rendered in the item header",
    },
    {
      component: "TimelineItem",
      name: "time",
      type: "ReactNode",
      description: "Timestamp or relative time rendered opposite the title",
    },
    {
      component: "TimelineItem",
      name: "status",
      type: "'default' | 'success' | 'warning' | 'danger' | 'info' | 'pending'",
      defaultValue: "'default'",
      description: "Status token that colors the marker dot or icon border",
    },
    {
      component: "TimelineItem",
      name: "icon",
      type: "ReactNode",
      description: "Replaces the default dot marker; inherits the status color",
    },
  ],
} satisfies DocItem;
