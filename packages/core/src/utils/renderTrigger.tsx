import { cn } from "@punctul/shared/style";
import type { ElementType, ReactElement, ReactNode } from "react";
import type { TriggerRender } from "./render";
import { Slot } from "./Slot";

/**
 * Shared dispatch for the `render` prop pattern used by every trigger/close
 * component: element form (merged via `Slot`), function form (called with the
 * merged props), or a default element.
 *
 * Default element props are merged into every branch — including `render` — so
 * a custom anchor/component keeps the component's structural class (for
 * example `shin-nav-link`) instead of silently losing its base styling. Slot
 * still lets the rendered child win for explicit non-class props (e.g. a
 * Button's own `data-variant`), and `cn` merges both class lists.
 */
export function renderTrigger<P extends object>(
  render: TriggerRender<P> | undefined,
  triggerProps: P,
  content: ReactNode,
  Default: ElementType,
  defaultElementProps?: Record<string, unknown> | undefined,
): ReactElement {
  const triggerRecord = triggerProps as Record<string, unknown>;
  const mergedProps: Record<string, unknown> = {
    ...triggerRecord,
    ...defaultElementProps,
  };

  // `defaultElementProps.className` already contains the caller's className in
  // most call sites; merge both sides so no class is lost when they differ.
  if (triggerRecord.className !== undefined || defaultElementProps?.className !== undefined) {
    mergedProps.className = cn(
      defaultElementProps?.className as string | undefined,
      triggerRecord.className as string | undefined,
    );
  }

  if (render) {
    return typeof render === "function" ? (
      render(mergedProps as P)
    ) : (
      <Slot {...mergedProps} content={content}>
        {render}
      </Slot>
    );
  }
  return <Default {...mergedProps} />;
}
