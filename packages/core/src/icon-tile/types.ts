import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type IconTileSize = "sm" | "md" | "lg" | "xl";

export type IconTileVariant = "neutral" | "soft" | "solid" | "outline";

export interface IconTileProps extends ComponentProps<"span"> {
  /** Intent color channel for the icon (primary, accent, success, …). */
  color?: ShinColorProp | undefined;
  /** Square dimension scale. */
  size?: IconTileSize;
  /** Surface treatment behind the icon. */
  variant?: IconTileVariant;
  children?: ReactNode;
}
