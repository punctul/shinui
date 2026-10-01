import type { ComponentProps, ReactNode } from "react";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorProps extends ComponentProps<"div"> {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
  label?: ReactNode;
}
