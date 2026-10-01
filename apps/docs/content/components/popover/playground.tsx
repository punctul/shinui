"use client";

import { Button } from "@punctul/core/button";
import { Popover, PopoverContent, PopoverTrigger } from "@punctul/core/popover";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

interface PopoverPlaygroundProps {
  placement: "top" | "bottom" | "left" | "right" | "bottom-start" | "bottom-end";
  strategy: "absolute" | "fixed";
  offsetValue: number;
  forceMount: boolean;
  triggerText: string;
  title: string;
  description: string;
}

export const Playground = definePlayground<PopoverPlaygroundProps>({
  component: "Popover",
  controls: {
    placement: {
      options: ["bottom", "top", "left", "right", "bottom-start", "bottom-end"],
      default: "bottom",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy for the floating panel",
    },
    offsetValue: {
      min: 0,
      max: 32,
      step: 2,
      default: 8,
      description: "Distance between trigger and panel in px",
    },
    forceMount: {
      default: false,
      description: "Keep the panel mounted while closed",
    },
    triggerText: {
      default: "Open Popover Info",
    },
    title: {
      default: "Anchored Floating",
    },
    description: {
      default: "Automatically computes screen coordinates with collision detection.",
    },
  },
  snippet: (values) =>
    `<Popover placement="${values.placement}" strategy="${values.strategy}">\n  <PopoverTrigger render={<Button variant="outline">${values.triggerText}</Button>} />\n  <PopoverContent offsetValue={${values.offsetValue}}${values.forceMount ? " forceMount" : ""}>\n    <div style={{ padding: "var(--shin-space-sm)" }}>\n      <Heading level={4} size="h5">${values.title}</Heading>\n      <Text variant="muted">${values.description}</Text>\n    </div>\n  </PopoverContent>\n</Popover>`,
  render: (values) => {
    return (
      <Popover placement={values.placement} strategy={values.strategy}>
        <PopoverTrigger render={<Button variant="outline">{values.triggerText}</Button>} />
        <PopoverContent
          offsetValue={values.offsetValue}
          forceMount={values.forceMount}
          aria-label={values.title}
        >
          <div className="p-sm">
            <Heading level={4} size="h5" className="mb-2xs">
              {values.title}
            </Heading>
            <Text variant="muted">{values.description}</Text>
          </div>
        </PopoverContent>
      </Popover>
    );
  },
});
