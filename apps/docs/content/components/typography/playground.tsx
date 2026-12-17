"use client";

import {
  Blockquote,
  Heading,
  type HeadingVisualSize,
  InlineCode,
  Text,
  type TextSize,
  type TextTone,
  type TextVariant,
  type TextWeight,
} from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface TypographyPlaygroundProps {
  headingSize: HeadingVisualSize;
  color: string;
  gradient: boolean;
  anchor: boolean;
  textVariant: TextVariant;
  textSize: "inherit" | TextSize;
  textTone: "inherit" | TextTone;
  textWeight: "inherit" | TextWeight;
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
    textSize: {
      options: ["inherit", "sm", "base", "md", "lg", "2xl"],
      default: "inherit",
      description: "Orthogonal font size + line-height override",
    },
    textTone: {
      options: ["inherit", "default", "muted", "subtle"],
      default: "inherit",
      description: "Orthogonal tone override",
    },
    textWeight: {
      options: ["inherit", "regular", "medium", "semibold", "bold", "extrabold"],
      default: "inherit",
      description: "Orthogonal font weight override",
    },
    content: {
      default: "Ultra-Lightweight React 19 UI",
      description: "Heading text content",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    const anchorAttr = values.anchor ? ' id="playground-heading" anchor' : "";
    const sizeAttr = values.textSize !== "inherit" ? ` size="${values.textSize}"` : "";
    const toneAttr = values.textTone !== "inherit" ? ` tone="${values.textTone}"` : "";
    const weightAttr = values.textWeight !== "inherit" ? ` weight="${values.textWeight}"` : "";
    return `<Heading size="${values.headingSize}"${values.gradient ? " gradient" : ""}${colorAttr}${anchorAttr}>
  ${values.content}
</Heading>
<Text variant="${values.textVariant}"${sizeAttr}${toneAttr}${weightAttr}>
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
      <Text
        variant={values.textVariant}
        size={values.textSize === "inherit" ? undefined : values.textSize}
        tone={values.textTone === "inherit" ? undefined : values.textTone}
        weight={values.textWeight === "inherit" ? undefined : values.textWeight}
      >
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
