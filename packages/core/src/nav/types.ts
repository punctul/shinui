import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../internal/render/render";

export type NavOrientation = "horizontal" | "vertical";
export type NavVariant = "ghost" | "pill";
export type NavSize = "sm" | "md";

export interface NavProps extends ComponentProps<"nav"> {
  /** Visual flow of the links (default: "vertical"). */
  orientation?: NavOrientation;
  /**
   * Link treatment. `"ghost"` keeps the minimal text/color styling;
   * `"pill"` adds token padding, a rounded hover surface, and an active tint
   * (default: "ghost").
   */
  variant?: NavVariant;
  /** Text and row sizing for links (default: "md"). */
  size?: NavSize;
}

export interface NavSectionProps extends ComponentProps<"div"> {
  /**
   * Accessible name for the link group. Applied as `aria-label` together with
   * `role="group"` so assistive technology can navigate sections, while
   * `NavLabel` stays the visual caption.
   */
  label?: string | undefined;
}

export interface NavLabelProps extends ComponentProps<"div"> {}

export type NavLinkCurrent = NonNullable<ComponentProps<"a">["aria-current"]>;

/** Props passed through `renderTrigger` for `NavLink` (adds active-state data attribute). */
export interface NavLinkRenderProps extends ComponentPropsWithRef<"a"> {
  "data-active"?: "true" | undefined;
}

export interface NavLinkProps extends Omit<ComponentProps<"a">, "children"> {
  /** Marks the link as the current page/location (adds `data-active` + `aria-current`). */
  isActive?: boolean;
  /**
   * `aria-current` value applied while active (default: `"page"`). Use
   * `"location"` for in-page anchors such as a table of contents.
   */
  currentWhenActive?: NavLinkCurrent;
  /** Href of the link. Optional when `render` supplies its own anchor. */
  href?: string;
  /**
   * Replaces the default `<a>`. Accepts an element (`render={<Link href={href} />}`)
   * or a function receiving the merged link props.
   */
  render?: TriggerRender<NavLinkRenderProps>;
  children?: ReactNode;
}

export interface NavLinkInteractiveProps extends Omit<NavLinkProps, "isActive" | "render"> {
  /** Match `pathname === href` instead of the default `startsWith` prefix match. */
  exact?: boolean;
  /** Fully custom route matcher; overrides `exact`/prefix matching. */
  match?: ((pathname: string) => boolean) | undefined;
  /**
   * Replaces the default `<a>` element; active-state behavior props are merged
   * onto it (e.g. `render={<Link href={href} />}` for the app router).
   */
  render?: TriggerRender<NavLinkRenderProps>;
}

export interface NavSkipLinkProps extends ComponentProps<"a"> {
  /** Target landmark anchor (default: "#main-content"). */
  href?: string;
}
