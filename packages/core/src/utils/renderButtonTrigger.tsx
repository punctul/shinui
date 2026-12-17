import { Button, type ButtonProps } from "@punctul/core/button";
import type { ReactElement, ReactNode } from "react";
import { prepareRenderTriggerProps, type TriggerRender } from "./render";
import { Slot } from "./Slot";

/**
 * Button-based trigger/close dispatch.
 *
 * Default element: a real `<Button>` with the component's built-in skin, so the
 * component's stylesheet inherits `button.css` through the build graph.
 * Custom `render`: the element owns its own skin (no `shin-button` injection);
 * behaviour/ARIA props and the caller's `className` are still merged. An
 * injected `type="button"` is kept only for the default button or an explicit
 * native `<button>` target; custom render targets own their semantics.
 */
export function renderButtonTrigger<P extends ButtonProps>(
  triggerProps: P,
  render: TriggerRender<P> | undefined,
  content: ReactNode,
  buttonProps: Pick<ButtonProps, "variant" | "density" | "color" | "iconOnly">,
): ReactElement {
  if (render) {
    const renderProps = prepareRenderTriggerProps(triggerProps, render);
    return typeof render === "function" ? (
      render(renderProps as P)
    ) : (
      <Slot {...renderProps} content={content}>
        {render}
      </Slot>
    );
  }
  return <Button {...buttonProps} {...triggerProps} />;
}
