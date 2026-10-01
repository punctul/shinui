import type { ReactElement } from "react";

/** Function form of the `render` prop — receives the fully merged trigger props. */
type TriggerRenderFunction<P> = (props: P) => ReactElement;

/** Element or function form of the `render` prop (Base UI-style composition). */
export type TriggerRender<P> = ReactElement | TriggerRenderFunction<P>;
