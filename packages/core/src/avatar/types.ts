import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type AvatarSize = "sm" | "md" | "lg" | "xl";
export type AvatarStatus = "online" | "offline" | "busy" | "away";

export interface AvatarProps extends ComponentProps<"div"> {
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  size?: AvatarSize;
  status?: AvatarStatus;
  color?: ShinColorProp | undefined;
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  max?: number;
  spacing?: "tight" | "normal";
  /** Group-wide avatar size inherited by children unless overridden on `<Avatar>`. */
  size?: AvatarSize;
  children?: ReactNode;
}
