import { cn } from "@punctul/shared/style";
import type {
  CardActionProps,
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardImageProps,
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
  orientation = "vertical",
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
      data-orientation={orientation}
      // Behavioral flag (AGENTS §4): interactive cards are hoverable/clickable.
      data-interactive={isInteractive ? "true" : undefined}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardImage({
  ratio = "video",
  href,
  className,
  alt,
  loading = "lazy",
  decoding = "async",
  ...props
}: CardImageProps) {
  const image = (
    <img
      className={cn("shin-card-image", className)}
      data-ratio={ratio}
      alt={alt}
      loading={loading}
      decoding={decoding}
      {...props}
    />
  );

  if (href === undefined) return image;

  return (
    <a className="shin-card-image-link" href={href}>
      {image}
    </a>
  );
}

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div className={cn("shin-card-header", className)} {...props}>
      {children}
    </div>
  );
}

export function CardAction({ className, children, ...props }: CardActionProps) {
  return (
    <div className={cn("shin-card-action", className)} {...props}>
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

export function CardFooter({ align = "start", className, children, ...props }: CardFooterProps) {
  return (
    <div className={cn("shin-card-footer", className)} data-align={align} {...props}>
      {children}
    </div>
  );
}
