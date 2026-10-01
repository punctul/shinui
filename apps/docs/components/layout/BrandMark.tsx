import { cn } from "@punctul/shared/style";

export interface BrandMarkProps {
  /** Wordmark scale: "md" for the navbar, "sm" for the footer. */
  size?: "sm" | "md" | undefined;
  className?: string | undefined;
}

/** Docs brand lockup: token-driven gradient tile plus wordmark. */
export function BrandMark({ size = "md", className }: BrandMarkProps) {
  return (
    <span className={cn("shin-docs-brand", className)} data-size={size}>
      <span aria-hidden="true" className="shin-docs-brand-mark">
        S
      </span>
      <span className="shin-docs-brand-wordmark">ShinUI</span>
    </span>
  );
}
