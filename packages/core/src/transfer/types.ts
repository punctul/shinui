import type { ShinDensity } from "@punctul/tokens";
import type { ReactNode } from "react";

export interface TransferItem {
  value: string;
  label: ReactNode;
  disabled?: boolean | undefined;
}

export interface TransferProps {
  data: readonly TransferItem[];
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  titles?: readonly [ReactNode, ReactNode] | undefined;
  disabled?: boolean | undefined;
  density?: ShinDensity;
  className?: string | undefined;
  ariaLabel?: string | undefined;
  /** Accessible label for the move-right button (default: "Move selected right"). */
  moveRightLabel?: string | undefined;
  /** Accessible label for the move-left button (default: "Move selected left"). */
  moveLeftLabel?: string | undefined;
  /** Empty-state text for the source panel (default: "No items available"). */
  emptyLeftLabel?: string | undefined;
  /** Empty-state text for the selected panel (default: "No items selected"). */
  emptyRightLabel?: string | undefined;
}
