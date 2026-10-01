import { cn } from "@punctul/shared/style";
import type {
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardProps,
  CardTitleProps,
} from "./types";

/**
 * ShinUI Card (Pure Server Component - 0 KB JS client).
 * Standard surface container supporting multiple visual variants and density scales.
 * Modern Data-Attribute Hybrid architecture.
 */
export function Card({
  as: Component = "div",
  variant = "default",
  density = "default",
  interactive,
  className,
  children,
  ...props
}: CardProps) {
  const isInteractive = interactive ?? variant === "interactive";

  return (
    <Component
      className={cn("shin-card", className)}
      data-variant={variant}
      data-density={density}
      // Behavioral flag (AGENTS §4): interactive cards are hoverable/clickable.
      data-interactive={isInteractive ? "true" : undefined}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div className={cn("shin-card-header", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  as: HeadingTag = "h3",
  className,
  children,
  ...props
}: CardTitleProps) {
  return (
    <HeadingTag className={cn("shin-card-title", className)} {...props}>
      {children}
    </HeadingTag>
  );
}

export function CardDescription({ className, children, ...props }: CardDescriptionProps) {
  return (
    <p className={cn("shin-card-description", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn("shin-card-content", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div className={cn("shin-card-footer", className)} {...props}>
      {children}
    </div>
  );
}
