import { cn } from "@punctul/shared/style";
import { renderTrigger } from "../internal/render/renderTrigger";
import type {
  NavLabelProps,
  NavLinkProps,
  NavLinkRenderProps,
  NavProps,
  NavSectionProps,
  NavSkipLinkProps,
} from "./types";

/**
 * ShinUI Nav (Pure Server Component - 0 KB JS client).
 * Semantic navigation landmark. Link state lives in `NavLink`/`NavLinkActive`.
 */
export function Nav({
  orientation = "vertical",
  variant = "ghost",
  size = "md",
  className,
  children,
  ...props
}: NavProps) {
  return (
    <nav
      data-orientation={orientation}
      data-variant={variant}
      data-size={size}
      className={cn("shin-nav", className)}
      {...props}
    >
      {children}
    </nav>
  );
}

/** Groups related links (sections of a sidebar or docs navigation tree). */
export function NavSection({ label, className, children, ...props }: NavSectionProps) {
  if (label) {
    return (
      // biome-ignore lint/a11y/useSemanticElements: navigation link groups are not form controls; <fieldset> would impose form semantics inside <nav>
      <div role="group" aria-label={label} className={cn("shin-nav-section", className)} {...props}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn("shin-nav-section", className)} {...props}>
      {children}
    </div>
  );
}

/** Uppercase section label rendered above a `NavSection`. */
export function NavLabel({ className, children, ...props }: NavLabelProps) {
  return (
    <div className={cn("shin-nav-label", className)} {...props}>
      {children}
    </div>
  );
}

/**
 * ShinUI NavLink (Pure Server Component - 0 KB JS client).
 * Anchor with active-state semantics: `data-active` plus `aria-current`
 * (`"page"` by default, `"location"` for in-page anchors). Links stay native
 * anchors — pass `render={<Link href={href} />}` to use the app router.
 */
export function NavLink({
  isActive = false,
  currentWhenActive = "page",
  render,
  className,
  "aria-current": providedCurrent,
  children,
  ...props
}: NavLinkProps) {
  const linkProps: NavLinkRenderProps = {
    ...props,
    "aria-current": isActive ? (providedCurrent ?? currentWhenActive) : undefined,
    "data-active": isActive ? "true" : undefined,
    className,
    children,
  };

  return renderTrigger(
    render,
    linkProps,
    children,
    "a",
    { className: "shin-nav-link" },
    "shin-nav-link",
  );
}

/**
 * ShinUI NavSkipLink (Pure Server Component - 0 KB JS client).
 * Visually hidden keyboard skip link revealed on `:focus-visible` so keyboard
 * users can jump past navigation straight to the main landmark.
 */
export function NavSkipLink({
  href = "#main-content",
  className,
  children = "Skip to main content",
  ...props
}: NavSkipLinkProps) {
  return (
    <a href={href} className={cn("shin-nav-skip-link", className)} {...props}>
      {children}
    </a>
  );
}
