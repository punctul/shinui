import { cn } from "@punctul/shared/style";
import { NativeSelect } from "../select/NativeSelect";
import type { TreeSelectOption, TreeSelectProps } from "./types";

interface FlattenedOption {
  option: TreeSelectOption;
  depth: number;
}

function flattenOptions(options: readonly TreeSelectOption[], depth = 0): FlattenedOption[] {
  return options.flatMap((option) => [
    { option, depth },
    ...(option.children ? flattenOptions(option.children, depth + 1) : []),
  ]);
}

/**
 * ShinUI TreeSelect (Pure Server Component - 0 KB JS client).
 * Flattens a hierarchical option tree into a native single-select. Indentation
 * is label-only because native `<option>` cannot render nested markup.
 */
export function TreeSelect({
  data,
  indent = "\u00A0\u00A0",
  className,
  ...props
}: TreeSelectProps) {
  // shortcut: native single-select flattening, upgrade to a popover tree when search/multi-select is required.
  return (
    <NativeSelect className={cn("shin-tree-select", className)} {...props}>
      {flattenOptions(data).map(({ option, depth }) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {indent.repeat(depth) + option.label}
        </option>
      ))}
    </NativeSelect>
  );
}
