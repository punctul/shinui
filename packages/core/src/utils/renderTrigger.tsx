import { cn } from "@punctul/shared/style";
import type { ElementType, ReactElement, ReactNode } from "react";
import { prepareRenderTriggerProps, type TriggerRender } from "./render";
import { Slot } from "./Slot";

/**
 * Shared dispatch for the `render` prop pattern used by trigger components:
 * element form (merged via `Slot`), function form (called with the merged
 * props), or a default element.
 *
 * `defaultElementProps` (including the default trigger skin class) apply only
 * to the default element branch. Custom render targets own their styling and
 * receive behavior/ARIA/ref props plus the caller's `className`; pass
 * `renderClassName` only for structural skins that must survive composition
 * (for example `shin-nav-link` on a router `<Link>`).
 */
export function renderTrigger<P extends object>(
  render: TriggerRender<P> | undefined,
  triggerProps: P,
  content: ReactNode,
  Default: ElementType,
  defaultElementProps?: Record<string, unknown> | undefined,
  renderClassName?: string | undefined,
): ReactElement {
  const triggerRecord = triggerProps as Record<string, unknown>;
  const callerClassName = triggerRecord.className as string | undefined;

  if (render) {
    const renderProps = prepareRenderTriggerProps(triggerProps, render);
    if (callerClassName !== undefined || renderClassName !== undefined) {
      renderProps.className = cn(renderClassName, callerClassName);
    }
    return typeof render === "function" ? (
      render(renderProps as P)
    ) : (
      <Slot {...renderProps} content={content}>
        {render}
      </Slot>
    );
  }

  const mergedProps: Record<string, unknown> = {
    ...triggerRecord,
    ...defaultElementProps,
  };
  if (callerClassName !== undefined || defaultElementProps?.className !== undefined) {
    mergedProps.className = cn(
      defaultElementProps?.className as string | undefined,
      callerClassName,
    );
  }
  return <Default {...mergedProps} />;
}
