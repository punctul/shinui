import { cn } from "@punctul/shared/style";
import type { StepProps, StepState, StepsProps } from "./types";

const STEP_SR_LABELS: Partial<Record<StepState, string>> = {
  current: "Current step",
  loading: "Loading",
  complete: "Completed",
  success: "Succeeded",
  warning: "Warning",
  error: "Error",
};

function renderStepMarkerGlyph(state: StepState | undefined) {
  if (state === "loading") {
    return <span className="shin-step-spinner" aria-hidden="true" />;
  }

  if (state === "complete" || state === "success") {
    return (
      <svg
        className="shin-step-icon shin-step-check"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" pathLength={1} />
      </svg>
    );
  }

  if (state === "warning") {
    return (
      <svg
        className="shin-step-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="7" x2="12" y2="13" />
        <circle cx="12" cy="17.5" r="1.25" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (state === "error") {
    return (
      <svg
        className="shin-step-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    );
  }

  return null;
}

/**
 * ShinUI Steps (Pure Server Component - 0 KB JS client).
 * Ordered walkthrough list with numbered markers connected by a rail.
 * Numbering is pure CSS counters — no JavaScript. The explicit `role="list"`
 * preserves list semantics in Safari/VoiceOver where `list-style: none`
 * otherwise removes them.
 */
export function Steps({ className, children, ...props }: StepsProps) {
  return (
    <ol role="list" className={cn("shin-steps", className)} {...props}>
      {children}
    </ol>
  );
}

export function Step({
  titleAs: Title = "h3",
  title,
  description,
  state,
  loading = false,
  marker,
  className,
  children,
  ...props
}: StepProps) {
  const isLoading = loading || state === "loading";
  const resolvedState: StepState | undefined = isLoading ? "loading" : state;
  const srLabel = resolvedState ? STEP_SR_LABELS[resolvedState] : undefined;

  return (
    <li
      className={cn("shin-step", className)}
      data-state={resolvedState}
      data-loading={isLoading ? "true" : undefined}
      data-custom-marker={marker !== undefined ? "true" : undefined}
      aria-current={state === "current" ? "step" : undefined}
      aria-busy={isLoading ? "true" : undefined}
      {...props}
    >
      {srLabel ? <span className="shin-sr-text">{srLabel}</span> : null}
      <div className="shin-step-marker" aria-hidden="true">
        {marker ?? renderStepMarkerGlyph(resolvedState)}
      </div>
      <div className="shin-step-body">
        <Title className="shin-step-title">{title}</Title>
        {description && <div className="shin-step-description">{description}</div>}
        {children && <div className="shin-step-content">{children}</div>}
      </div>
    </li>
  );
}
