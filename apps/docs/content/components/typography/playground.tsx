"use client";

import {
  Blockquote,
  Heading,
  type HeadingVisualSize,
  InlineCode,
  Text,
  type TextVariant,
} from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface TypographyPlaygroundProps {
  headingSize: HeadingVisualSize;
  color: string;
  gradient: boolean;
  anchor: boolean;
  textVariant: TextVariant;
  content: string;
}

export const Playground = definePlayground<TypographyPlaygroundProps>({
  component: "Typography",
  controls: {
    headingSize: {
      options: ["display", "h1", "h2", "h3", "h4"],
      default: "h1",
      description: "Visual scale token of heading element",
    },
    color: {
      kind: "color",
      default: "default",
      options: [
        "default",
        "primary",
        "secondary",
        "accent",
        "success",
        "warning",
        "danger",
        "muted",
        "subtle",
      ],
      description: "Typographic text and heading color token",
    },
    gradient: {
      default: false,
      description: "Apply accent gradient text clipping",
    },
    anchor: {
      default: false,
      description: "Reveal an in-page anchor link on hover/focus (requires an id)",
    },
    textVariant: {
      options: ["body", "lead", "muted", "caption", "semibold"],
      default: "lead",
      description: "Body typographic role and weight",
    },
    content: {
      default: "Ultra-Lightweight React 19 UI",
      description: "Heading text content",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    const anchorAttr = values.anchor ? ' id="playground-heading" anchor' : "";
    return `<Heading size="${values.headingSize}"${values.gradient ? " gradient" : ""}${colorAttr}${anchorAttr}>
  ${values.content}
</Heading>
<Text variant="${values.textVariant}">
  Zero bloatware architecture with 100% native Web APIs.
</Text>
<Blockquote author="ShinUI Architecture Lead">
  Server-first design with 0 KB client JavaScript overhead.
</Blockquote>`;
  },
  render: (values) => (
    <div className="flex flex-col gap-md">
      <Heading
        id={values.anchor ? "playground-heading" : undefined}
        size={values.headingSize}
        gradient={values.gradient}
        anchor={values.anchor}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
      >
        {values.content}
      </Heading>
      <Text variant={values.textVariant}>
        Zero bloatware architecture featuring inline code like{" "}
        <InlineCode
          color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        >
          bun add @punctul/core
        </InlineCode>{" "}
        and balanced line wrapping.
      </Text>
      <Blockquote author="ShinUI Architecture Lead">
        Server-first architecture with 0 KB client JavaScript overhead, harnessing the full
        potential of the modern web platform.
      </Blockquote>
    </div>
  ),
});
