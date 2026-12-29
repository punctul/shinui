import type { ShinDensity } from "@punctul/tokens";
import type { ReactNode } from "react";

export interface TransferItem {
  value: string;
  label: ReactNode;
  disabled?: boolean | undefined;
}

export type TransferSide = "available" | "selected";

export type TransferTitleElement = "h2" | "h3" | "h4" | "h5" | "h6";

export interface TransferItemRenderState {
  checked: boolean;
  side: TransferSide;
  disabled: boolean;
  density: ShinDensity | undefined;
  onCheckedChange: (checked: boolean) => void;
}

export interface TransferProps {
  data: readonly TransferItem[];
  /** Replaces the default Checkbox row content for each item. */
  renderItem?: ((item: TransferItem, state: TransferItemRenderState) => ReactNode) | undefined;
  /** Heading element used for the panel titles (default: "h3"). */
  titleAs?: TransferTitleElement | undefined;
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  titles?: readonly [ReactNode, ReactNode] | undefined;
  /** Form field name for native `<form>` submission (array of selected values). */
  name?: string | undefined;
  /** Render a search filter input above each panel (default: false). */
  searchable?: boolean | undefined;
  /** Placeholder text for panel search inputs. */
  searchPlaceholder?: string | undefined;
  /** Marks the transfer control invalid for form validation. */
  "aria-invalid"?: boolean | "true" | "false" | undefined;
  disabled?: boolean | undefined;
  density?: ShinDensity;
  className?: string | undefined;
  ariaLabel?: string | undefined;
  /** Accessible label for the move-right button (default: "Move selected right"). */
  moveRightLabel?: string | undefined;
  /** Accessible label for the move-left button (default: "Move selected left"). */
  moveLeftLabel?: string | undefined;
  /** Accessible label for each panel's select-all checkbox (default: "Select all {title}"). */
  selectAllLabel?: ((title: string) => string) | undefined;
  /** Accessible label for each panel's filter input (default: "Filter {title}"). */
  filterLabel?: ((title: string) => string) | undefined;
  /** Empty-state text for the source panel (default: "No items available"). */
  emptyLeftLabel?: string | undefined;
  /** Empty-state text for the selected panel (default: "No items selected"). */
  emptyRightLabel?: string | undefined;
}
