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
}
