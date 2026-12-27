import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export interface AccordionProps extends ComponentProps<"div"> {
  name?: string | undefined;
  type?: "single" | "multiple" | undefined;
  density?: ShinDensity | undefined;
}

export interface AccordionItemProps extends ComponentProps<"details"> {
  /** Optional item identifier rendered as `data-value` on the underlying `<details>` element. */
  value?: string | undefined;
  name?: string | undefined;
}

export interface AccordionTriggerProps extends ComponentProps<"summary"> {
  hideChevron?: boolean;
}

export type AccordionContentProps = ComponentProps<"div">;
