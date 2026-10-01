"use client";

import { Button } from "@punctul/core/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@punctul/core/tooltip";
import { definePlayground } from "@/components/playground/define-playground";

type Placement =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end";

interface TooltipPlaygroundProps {
  placement: Placement;
  strategy: "absolute" | "fixed";
  delayDuration: number;
  sideOffset: number;
  showArrow: boolean;
  content: string;
  triggerVariant: "solid" | "soft" | "outline";
}

export const Playground = definePlayground<TooltipPlaygroundProps>({
  component: "Tooltip",
  controls: {
    placement: {
      options: [
        "top",
        "top-start",
        "top-end",
        "bottom",
        "bottom-start",
        "bottom-end",
        "left",
        "right",
      ],
      default: "top",
      description: "Anchor placement around trigger element",
    },
    content: {
      default: "Tooltip anchored to trigger",
      description: "Text displayed within tooltip overlay",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy for the tooltip",
    },
    showArrow: {
      default: false,
      description: "Render a small arrow pointing at the trigger",
    },
    delayDuration: {
      min: 0,
      max: 1000,
      step: 50,
      default: 150,
      description: "Delay in ms before tooltip reveals",
    },
    sideOffset: {
      min: 0,
      max: 24,
      step: 2,
      default: 6,
      description: "Distance in px between trigger and tooltip",
    },
    triggerVariant: {
      options: ["outline", "solid", "soft"],
      default: "outline",
      description: "Visual style of trigger button",
    },
  },
  snippet: (
    values,
  ) => `<Tooltip placement="${values.placement}" strategy="${values.strategy}" delayDuration={${values.delayDuration}}>
  <TooltipTrigger render={<Button variant="${values.triggerVariant}">Hover me</Button>} />
  <TooltipContent sideOffset={${values.sideOffset}}${values.showArrow ? " showArrow" : ""}>
    ${values.content}
  </TooltipContent>
</Tooltip>`,
  render: (values) => (
    <Tooltip
      placement={values.placement}
      strategy={values.strategy}
      delayDuration={values.delayDuration}
    >
      <TooltipTrigger render={<Button variant={values.triggerVariant}>Hover me</Button>} />
      <TooltipContent sideOffset={values.sideOffset} showArrow={values.showArrow}>
        {values.content}
      </TooltipContent>
    </Tooltip>
  ),
});
