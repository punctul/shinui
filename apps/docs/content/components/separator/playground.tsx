"use client";

import { Separator } from "@punctul/core/separator";
import { definePlayground } from "@/components/playground/define-playground";

interface SeparatorPlaygroundProps {
  orientation: "horizontal" | "vertical";
  label: string;
  decorative: boolean;
}

export const Playground = definePlayground<SeparatorPlaygroundProps>({
  component: "Separator",
  module: "@punctul/core/separator",
  controls: {
    orientation: {
      options: ["horizontal", "vertical"],
      default: "horizontal",
    },
    label: {
      default: "OR CONTINUE WITH",
    },
    decorative: {
      default: true,
    },
  },
  render: (values) => {
    if (values.orientation === "vertical") {
      return (
        <div className="flex items-center h-3xl gap-md text-shin-md">
          <span>Components</span>
          <Separator orientation="vertical" decorative={values.decorative} />
          <span>Primitives</span>
          <Separator orientation="vertical" decorative={values.decorative} />
          <span>Tokens</span>
        </div>
      );
    }

    return (
      <Separator
        orientation="horizontal"
        label={values.label.length > 0 ? values.label : undefined}
        decorative={values.decorative}
      />
    );
  },
});
