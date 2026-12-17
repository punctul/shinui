import { isValidElement, type ReactElement, type ReactNode } from "react";

/** Function form of the `render` prop — receives the fully merged trigger props. */
type TriggerRenderFunction<P> = (props: P) => ReactElement;

/** Element or function form of the `render` prop (Base UI-style composition). */
export type TriggerRender<P> = ReactElement | TriggerRenderFunction<P>;

/** Only the default trigger and an explicit native `<button>` get the safe `type="button"`. */
export function keepsInjectedButtonType<P>(render: TriggerRender<P> | undefined): boolean {
  return !render || (isValidElement(render) && render.type === "button");
}

/** Copy trigger props for a custom render target, dropping injected `type` when it owns semantics. */
export function prepareRenderTriggerProps<P extends object>(
  triggerProps: P,
  render: TriggerRender<P>,
): Record<string, unknown> {
  const props = { ...(triggerProps as Record<string, unknown>) };
  if (!keepsInjectedButtonType(render)) delete props.type;
  return props;
}

/** True when an element-form render target already carries its own children. */
export function renderHasOwnChildren<P>(render: TriggerRender<P> | undefined): boolean {
  if (!isValidElement(render)) return false;
  const children = (render.props as { children?: ReactNode }).children;
  return children !== undefined && children !== null;
}
