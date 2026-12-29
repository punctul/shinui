"use client";

import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { isValidElement } from "react";
import { Slot } from "../internal/render/Slot";
import { useFormFieldContext } from "./FormContext";
import type { FormControlFieldProps, FormControlProps } from "./types";

/**
 * Control wrapper that seamlessly wires id, name, and ARIA attributes
 * to the form input via render prop or `<Slot>` composition.
 */
export function FormControl({ className, children }: FormControlProps) {
  const {
    id,
    labelId,
    name,
    isInvalid,
    errorId,
    descriptionId,
    hasLabel,
    hasDescription,
    required,
  } = useFormFieldContext();

  // The error id is referenced via `aria-describedby` (broadest AT support) and
  // `aria-errormessage` (the dedicated channel) below.
  const describedByValue = describedBy(
    hasDescription ? descriptionId : undefined,
    isInvalid ? errorId : undefined,
  );

  const fieldProps: FormControlFieldProps = {
    id,
    labelId,
    name,
    isInvalid,
    errorId,
    descriptionId,
    "aria-invalid": isInvalid ? "true" : undefined,
    "aria-describedby": describedByValue,
    "aria-labelledby": hasLabel ? labelId : undefined,
    "aria-required": required ? "true" : undefined,
    "aria-errormessage": isInvalid ? errorId : undefined,
    required: required ? true : undefined,
  };

  // Render prop pattern: preferred explicit data flow for custom controls.
  if (typeof children === "function") {
    return (
      <div
        className={cn("shin-form-control", className)}
        data-invalid={isInvalid ? "true" : undefined}
      >
        {children(fieldProps)}
      </div>
    );
  }

  // Element composition: merge accessible attributes onto the child via Slot.
  if (isValidElement(children)) {
    const childProps = children.props as {
      "aria-label"?: unknown;
      "aria-labelledby"?: unknown;
    };
    const canInjectLabel =
      hasLabel &&
      childProps["aria-label"] === undefined &&
      childProps["aria-labelledby"] === undefined;

    return (
      <div
        className={cn("shin-form-control", className)}
        data-invalid={isInvalid ? "true" : undefined}
      >
        <Slot
          id={id}
          name={name}
          required={required ? true : undefined}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedByValue}
          aria-labelledby={canInjectLabel ? labelId : undefined}
          aria-required={required ? "true" : undefined}
          aria-errormessage={isInvalid ? errorId : undefined}
        >
          {children}
        </Slot>
      </div>
    );
  }

  return (
    <div
      className={cn("shin-form-control", className)}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {children}
    </div>
  );
}
