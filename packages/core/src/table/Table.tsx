import { cn } from "@punctul/shared/style";
import type { ComponentProps, CSSProperties, RefObject } from "react";
import type { TableDensity } from "./table-types";

export interface TableProps extends ComponentProps<"table"> {
  /** Visual row density scale (default: "default") */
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
  density = "default",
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

export interface TableHeadProps extends ComponentProps<"th"> {
  /** Sticky position pinning */
  sticky?: "start" | "end" | undefined;
}

export function TableHead({ className, sticky, scope = "col", ...props }: TableHeadProps) {
  return (
    <th
      scope={scope}
      className={cn("shin-table-head", className)}
      data-sticky={sticky}
      {...props}
    />
  );
}

export interface TableCellProps extends ComponentProps<"td"> {
  /** Sticky position pinning */
  sticky?: "start" | "end" | undefined;
  /**
   * Text tone for cell content. Use "muted" for secondary columns and
   * "subtle" for timestamps/metadata. Defaults to "default".
   */
  tone?: TableCellTone | undefined;
}

export type TableCellTone = "default" | "muted" | "subtle";

export function TableCell({ className, sticky, tone = "default", ...props }: TableCellProps) {
  return (
    <td
      className={cn("shin-table-cell", className)}
      data-sticky={sticky}
      data-tone={tone}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return <caption className={cn("shin-table-caption", className)} {...props} />;
}
