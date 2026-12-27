import type { ComponentProps, ReactNode } from "react";

export type StepState =
  | "upcoming"
  | "current"
  | "loading"
  | "complete"
  | "success"
  | "warning"
  | "error";

/** Heading element used for the step title; non-heading elements break the page outline. */
type StepTitleElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface StepsProps extends ComponentProps<"ol"> {
  children: ReactNode;
}

export interface StepProps extends Omit<ComponentProps<"li">, "title"> {
  /** Heading element used for the title (default: "h3"). */
  titleAs?: StepTitleElement | undefined;
  /** Heading rendered in the step body. */
  title: ReactNode;
  /** Optional supporting text under the title. */
  description?: ReactNode | undefined;
  /** Optional progress or outcome state, exposed as `data-state`. */
  state?: StepState | undefined;
  /** Shows a marker spinner and sets `data-state="loading"`, `data-loading="true"`, and `aria-busy="true"`, overriding the visual `state` while true without discarding it. */
  loading?: boolean | undefined;
  /** Replaces the default state marker glyph (decorative; `state` still drives data attributes and SR text). */
  marker?: ReactNode | undefined;
  children?: ReactNode;
}
