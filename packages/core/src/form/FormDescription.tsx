"use client";

import { cn } from "@punctul/shared/style";
import { useEffect } from "react";
import { useFormFieldContext } from "./FormContext";
import type { FormDescriptionProps } from "./types";

/**
 * Accessible helper/description text linked via aria-describedby.
 */
export function FormDescription({
  className,
  children,
  id: providedId,
  ...props
}: FormDescriptionProps) {
  const { descriptionId, setDescriptionId, setHasDescription } = useFormFieldContext();
  const id = providedId || descriptionId;

  // Register presence/id so the control only advertises an existing description id.
  useEffect(() => {
    if (!children) return undefined;
    setHasDescription(true);
    setDescriptionId(providedId);
    return () => {
      setHasDescription(false);
      setDescriptionId(undefined);
    };
  }, [children, providedId, setDescriptionId, setHasDescription]);

  if (!children) return null;

  return (
    <p id={id} className={cn("shin-form-description", className)} {...props}>
      {children}
    </p>
  );
}
