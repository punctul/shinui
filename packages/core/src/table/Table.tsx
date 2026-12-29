import { cn } from "@punctul/shared/style";
import type { ComponentProps, CSSProperties, RefObject } from "react";
import type { TableDensity } from "./table-types";
import { resolveTableAlign, type TableAlign } from "./utils/table-constants";

export interface TableProps extends ComponentProps<"table"> {
  /** Visual row density scale (default: "compact") */
  density?: TableDensity | undefined;
  /** Fix header to top on vertical scroll (default: false) */
  stickyHeader?: boolean | undefined;
  /** Enforce fixed table-layout algorithm */
  fixed?: boolean | undefined;
  /** Wrapper container class */
  containerClassName?: string | undefined;
  /** Ref to the scrollable wrapper div container */
  containerRef?: RefObject<HTMLDivElement | null> | undefined;
  /** Inline styles for the scrollable wrapper div container */
  containerStyle?: CSSProperties | undefined;
  /** Extra props forwarded to the scrollable wrapper div (e.g. tabIndex, aria-label) */
  containerProps?: ComponentProps<"div"> | undefined;
}

export function Table({
  className,
  containerClassName,
  containerRef,
  containerStyle,
  containerProps,
  density = "compact",
  stickyHeader = false,
  fixed = false,
  children,
  ...props
}: TableProps) {
  return (
    <div
      ref={containerRef}
      {...containerProps}
      style={containerStyle}
      className={cn("shin-table-container", containerClassName)}
      data-density={density}
      data-sticky-header={stickyHeader ? "true" : undefined}
    >
      <table
        className={cn("shin-table", className)}
        data-fixed={fixed ? "true" : undefined}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("shin-table-header", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody className={cn("shin-table-body", className)} {...props} />;
}

export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return <tfoot className={cn("shin-table-footer", className)} {...props} />;
}

export interface TableRowProps extends ComponentProps<"tr"> {
  /** Highlights row as actively selected */
  selected?: boolean;
}

export function TableRow({ className, selected = false, ...props }: TableRowProps) {
  return (
    <tr
      className={cn("shin-table-row", className)}
      data-selected={selected ? "true" : undefined}
      {...props}
    />
  );
}

export interface TableHeadProps extends Omit<ComponentProps<"th">, "align"> {
  /** Sticky position pinning */
  sticky?: "start" | "end" | undefined;
  /** Logical text alignment (mirrors in RTL); left/right are legacy aliases */
  align?: TableAlign | "left" | "right" | undefined;
  /** Use tabular figures for numeric columns */
  numeric?: boolean | undefined;
}

export function TableHead({
  className,
  sticky,
  align,
  numeric = false,
  scope = "col",
  ...props
}: TableHeadProps) {
  return (
    <th
      scope={scope}
      className={cn("shin-table-head", className)}
      data-sticky={sticky}
      data-align={resolveTableAlign(align)}
      data-numeric={numeric ? "true" : undefined}
      {...props}
    />
  );
}

export interface TableCellProps extends Omit<ComponentProps<"td">, "align"> {
  /** Sticky position pinning */
  sticky?: "start" | "end" | undefined;
  /**
   * Text tone for cell content. Use "muted" for secondary columns and
   * "subtle" for timestamps/metadata. Defaults to "default".
   */
  tone?: TableCellTone | undefined;
  /** Logical text alignment (mirrors in RTL); left/right are legacy aliases */
  align?: TableAlign | "left" | "right" | undefined;
  /** Use tabular figures for numeric columns */
  numeric?: boolean | undefined;
}

export type TableCellTone = "default" | "muted" | "subtle";

export function TableCell({
  className,
  sticky,
  tone = "default",
  align,
  numeric = false,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cn("shin-table-cell", className)}
      data-sticky={sticky}
      data-tone={tone}
      data-align={resolveTableAlign(align)}
      data-numeric={numeric ? "true" : undefined}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return <caption className={cn("shin-table-caption", className)} {...props} />;
}
