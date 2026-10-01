import type { ShinColorProp } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export type PaginationDensity = "compact" | "default" | "ultra";

export interface PaginationProps extends ComponentProps<"nav"> {
  density?: PaginationDensity | undefined;
  color?: ShinColorProp | undefined;
}

export interface PaginationContentProps extends ComponentProps<"ul"> {}

export type PaginationItemBaseProps = {
  isActive?: boolean | undefined;
  className?: string | undefined;
  color?: ShinColorProp | undefined;
  children?: ReactNode;
};

/**
 * Pagination items render an `<a>` when `href` is present and a `<button>`
 * otherwise; the discriminated union keeps element-specific props honest.
 */
export type PaginationItemProps =
  | (PaginationItemBaseProps & { href: string } & Omit<
        ComponentProps<"a">,
        "href" | "className" | "children"
      >)
  | (PaginationItemBaseProps & { href?: undefined } & Omit<
        ComponentProps<"button">,
        "className" | "children"
      >);

type PaginationControlLabels = {
  label?: string | undefined;
  /** Accessible name for the control (defaults to the English label). */
  ariaLabel?: string | undefined;
};

export type PaginationPrevProps =
  | (PaginationItemBaseProps & { href: string } & Omit<
        ComponentProps<"a">,
        "href" | "className" | "children"
      > &
      PaginationControlLabels)
  | (PaginationItemBaseProps & { href?: undefined } & Omit<
        ComponentProps<"button">,
        "className" | "children"
      > &
      PaginationControlLabels);

export type PaginationNextProps = PaginationPrevProps;

export interface PaginationEllipsisProps extends ComponentProps<"span"> {
  /** Screen-reader text describing the skipped range (default: "More pages"). */
  label?: string | undefined;
}
