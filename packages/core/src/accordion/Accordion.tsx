import { cn } from "@punctul/shared/style";
import { Children, type ComponentProps, isValidElement, useId } from "react";
import { ChevronDownIcon } from "../internal/components/icons";
import { Slot } from "../internal/render/Slot";
import type { AccordionItemProps, AccordionProps, AccordionTriggerProps } from "./types";

/**
 * ShinUI Accordion (Pure Server Component - 0 KB JS client).
 * Powered by native HTML5 `<details name="...">` and CSS Grid animations.
 */
export function Accordion({
  name,
  type = "single",
  density,
  className,
  children,
  ...props
}: AccordionProps) {
  // Native `<details name>` groups are document-scoped, so a constant default
  // would make independent single-type accordions interfere. Generate a unique
  // group per instance instead.
  const generatedName = useId();
  const groupName = type === "single" ? (name ?? `shin-accordion-${generatedName}`) : undefined;

  return (
    <div
      className={cn("shin-accordion", className)}
      data-density={density}
      data-type={type}
      {...props}
    >
      {Children.map(children, (child) => {
        if (isValidElement<AccordionItemProps>(child)) {
          return <Slot name={child.props.name ?? groupName}>{child}</Slot>;
        }
        return child;
      })}
    </div>
  );
}

export function AccordionItem({ value, name, className, children, ...props }: AccordionItemProps) {
  return (
    <details
      name={name}
      data-value={value}
      className={cn("shin-accordion-item", className)}
      {...props}
    >
      {children}
    </details>
  );
}

export function AccordionTrigger({
  className,
  hideChevron = false,
  children,
  ...props
}: AccordionTriggerProps) {
  return (
    <summary className={cn("shin-accordion-trigger", className)} {...props}>
      <span>{children}</span>
      {!hideChevron && <ChevronDownIcon className="shin-accordion-chevron" />}
    </summary>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div className="shin-accordion-content-wrapper">
      <div className="shin-accordion-content-inner">
        <div className={cn("shin-accordion-content", className)} {...props}>
          {children}
        </div>
      </div>
    </div>
  );
}
