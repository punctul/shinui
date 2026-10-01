import type { ComponentProps, ElementType } from "react";

export interface VisuallyHiddenProps extends ComponentProps<"span"> {
  as?: ElementType | undefined;
  live?: "polite" | "assertive" | undefined;
  atomic?: boolean | undefined;
}
