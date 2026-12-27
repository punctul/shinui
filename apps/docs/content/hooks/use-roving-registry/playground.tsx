"use client";

import { Badge } from "@punctul/core/badge";
import { InlineCode } from "@punctul/core/typography";
import {
  type RovingOrientation,
  type RovingRegistry,
  useRegisterRovingItem,
  useRovingRegistry,
} from "@punctul/primitives/a11y";
import { mergeRefs } from "@punctul/shared/dom";
import { useMemo, useRef } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

const FRAMEWORKS = [
  "Astro",
  "Bun",
  "Deno",
  "Next.js",
  "Preact",
  "React",
  "Remix",
  "Solid",
  "Svelte",
  "Vite",
  "Vue",
] as const;

interface UseRovingRegistryPlaygroundProps {
  orientation: RovingOrientation;
  loop: boolean;
  typeahead: boolean;
  columns: number;
}

function RovingOption({
  registry,
  id,
  label,
}: {
  registry: RovingRegistry;
  id: string;
  label: string;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);
  useRegisterRovingItem(registry, id, nodeRef, false, label);

  const itemProps = registry.getItemProps(id);
  // itemProps.ref only exists once the item has registered, so memoize on it
  // (a stable merged ref would miss the late-attached roving ref).
  const ref = useMemo(() => mergeRefs<HTMLDivElement>(nodeRef, itemProps?.ref), [itemProps?.ref]);
  const isFocused = registry.getItemIndex(id) === registry.focusedIndex;

  return (
    <div
      role="option"
      aria-selected={isFocused}
      ref={ref}
      tabIndex={itemProps?.tabIndex ?? -1}
      onKeyDown={itemProps?.onKeyDown}
      onFocus={itemProps?.onFocus}
      data-focused={isFocused ? "true" : undefined}
      className="px-sm py-xs rounded-sm text-shin-md cursor-default outline-none data-[focused=true]:bg-primary/15 data-[focused=true]:text-primary focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
    </div>
  );
}

function RovingRegistryDemo({
  orientation,
  loop,
  typeahead,
  columns,
}: UseRovingRegistryPlaygroundProps) {
  const registry = useRovingRegistry(orientation, loop, {
    typeahead,
    ...(orientation === "grid" ? { columns } : {}),
  });

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Roving Focus + Typeahead</Eyebrow>
        <div className="flex items-center gap-xs">
          <Badge variant="outline">orientation: {orientation}</Badge>
          <Badge variant="outline">loop: {String(loop)}</Badge>
          {orientation === "grid" && <Badge variant="outline">columns: {columns}</Badge>}
          <Badge variant={typeahead ? "solid" : "soft"}>
            typeahead: {typeahead ? "on" : "off"}
          </Badge>
        </div>
      </div>

      <div
        role="listbox"
        aria-label="Frameworks"
        className={`w-full rounded-lg border border-border bg-surface p-2xs gap-3xs ${
          orientation === "grid" ? "grid" : "flex flex-col"
        }`}
        style={
          orientation === "grid" ? { gridTemplateColumns: `repeat(${columns}, 1fr)` } : undefined
        }
      >
        {FRAMEWORKS.map((framework) => (
          <RovingOption key={framework} registry={registry} id={framework} label={framework} />
        ))}
      </div>

      <DemoCaption>
        Focus the list and use <InlineCode>ArrowUp</InlineCode>/<InlineCode>ArrowDown</InlineCode>{" "}
        (or <InlineCode>ArrowLeft</InlineCode>/<InlineCode>ArrowRight</InlineCode>),{" "}
        <InlineCode>Home</InlineCode>/<InlineCode>End</InlineCode>. With typeahead enabled, typing a
        letter jumps to the first matching option.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseRovingRegistryPlaygroundProps>({
  component: "useRovingRegistry",
  inspectorTitle: "Hook Parameters",
  controls: {
    orientation: {
      options: ["vertical", "horizontal", "both", "grid"],
      default: "vertical",
      description: "Keyboard navigation direction",
    },
    loop: {
      default: true,
      description: "Wrap around at the first/last item",
    },
    typeahead: {
      demo: true,
      default: true,
      description: "Jump to the next item whose label starts with the typed prefix",
    },
    columns: {
      min: 2,
      max: 4,
      step: 1,
      default: 3,
      description: "Columns per row when orientation is grid",
    },
  },
  snippet: (values) =>
    `import { useRegisterRovingItem, useRovingRegistry } from "@punctul/primitives/a11y";\nimport { mergeRefs } from "@punctul/shared/dom";\nimport { useMemo, useRef } from "react";\n\nconst registry = useRovingRegistry("${values.orientation}", ${values.loop}, {\n  typeahead: ${values.typeahead},\n  columns: ${values.columns},\n});\n\nfunction Option({ id, label }: { id: string; label: string }) {\n  const nodeRef = useRef<HTMLDivElement>(null);\n  useRegisterRovingItem(registry, id, nodeRef, false, label);\n\n  const itemProps = registry.getItemProps(id);\n  const ref = useMemo(\n    () => mergeRefs<HTMLDivElement>(nodeRef, itemProps?.ref),\n    [itemProps?.ref],\n  );\n\n  return (\n    <div\n      role="option"\n      ref={ref}\n      tabIndex={itemProps?.tabIndex ?? -1}\n      onKeyDown={itemProps?.onKeyDown}\n      onFocus={itemProps?.onFocus}\n    >\n      {label}\n    </div>\n  );\n}\n\n// registry also exposes: focusItem(id), focusIndex(index), setFocusedIndex(index), itemCount`,
  render: (values) => (
    <RovingRegistryDemo
      key={`${values.orientation}-${values.loop}-${values.typeahead}-${values.columns}`}
      {...values}
    />
  ),
});
