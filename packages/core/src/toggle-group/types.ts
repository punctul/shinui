import type { ShinColorProp, ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type ToggleGroupType = "single" | "multiple";
export type ToggleGroupOrientation = "horizontal" | "vertical";
/**
 * Track chrome: `"soft"` fills the track, `"outline"` draws a single track
 * border, `"ghost"` drops the track entirely (toolbar embedding).
 */
export type ToggleGroupVariant = "soft" | "outline" | "ghost";
/** Active-item highlight: `"none"` keeps the static solid fill; `"sliding"` animates one overlay (single type only). */
export type ToggleGroupIndicator = "none" | "sliding";
interface ToggleGroupBaseProps
  extends Omit<ComponentProps<"div">, "onChange" | "children" | "defaultValue" | "color"> {
  orientation?: ToggleGroupOrientation;
  variant?: ToggleGroupVariant;
  /** Opt-in sliding active indicator (default: "none"). Applies to `type="single"`. */
  indicator?: ToggleGroupIndicator | undefined;
  /** Density scale applied to the group items (default: "default"). */
  density?: ShinDensity | undefined;
  /** Intent Channel color token or custom CSS color. */
  color?: ShinColorProp | undefined;
  /** Disable every toggle item in the group. */
  disabled?: boolean | undefined;
  /** Accessible name for the group (recommended). */
  "aria-label"?: string;
  children: ReactNode;
}

export interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  /** One value at a time (default). */
  type?: "single";
  /** Selected value. */
  value?: string;
  /** Unselected state for uncontrolled usage. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  /** An independent set of selected values. */
  type: "multiple";
  /** Selected values. */
  value?: readonly string[];
  /** Initial selected values for uncontrolled usage. */
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export interface ToggleGroupItemProps extends Omit<ComponentProps<"button">, "value"> {
  /** Value this item toggles. */
  value: string;
  children: ReactNode;
}
