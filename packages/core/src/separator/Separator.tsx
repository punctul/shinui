import { cn } from "@punctul/shared/style";
import type { SeparatorProps } from "./types";

/**
 * ShinUI Separator (Pure Server Component - 0 KB JS client).
 * Visual and accessible divider supporting horizontal/vertical orientations and middle labels.
 */
export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  label,
  ...props
}: SeparatorProps) {
  const isHorizontal = orientation === "horizontal";

  if (isHorizontal && !label) {
    return (
      <hr
        className={cn("shin-separator", className)}
        data-orientation="horizontal"
        aria-hidden={decorative ? "true" : undefined}
        {...(props as unknown as React.ComponentProps<"hr">)}
      />
    );
  }

  if (decorative) {
    return (
      <div
        role="none"
        className={cn("shin-separator", className)}
        data-orientation={orientation}
        data-has-label={label ? "true" : undefined}
        {...props}
      >
        {label && <span className="shin-separator-label">{label}</span>}
      </div>
    );
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: hr element cannot contain label children or render vertical orientation
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn("shin-separator", className)}
      data-orientation={orientation}
      data-has-label={label ? "true" : undefined}
      {...props}
    >
      {label && <span className="shin-separator-label">{label}</span>}
    </div>
  );
}
