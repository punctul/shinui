import { cn } from "@punctul/shared/style";
import type { TimelineItemProps, TimelineProps } from "./types";

/**
 * ShinUI Timeline (Pure Server Component - 0 KB JS client).
 * Semantic ordered activity feed with status markers and a CSS connector rail.
 */
export function Timeline({ density = "compact", className, children, ...props }: TimelineProps) {
  return (
    <ol role="list" className={cn("shin-timeline", className)} data-density={density} {...props}>
      {children}
    </ol>
  );
}

export function TimelineItem({
  title,
  time,
  status = "default",
  icon,
  headerSlot,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li className={cn("shin-timeline-item", className)} data-status={status} {...props}>
      <span className="shin-timeline-marker" aria-hidden="true">
        {icon ?? <span className="shin-timeline-dot" />}
      </span>
      <div className="shin-timeline-body">
        {status !== "default" && <span className="shin-sr-text">{status}: </span>}
        {headerSlot ??
          ((title != null || time != null) && (
            <div className="shin-timeline-header">
              {title != null && <span className="shin-timeline-title">{title}</span>}
              {time != null && <span className="shin-timeline-time">{time}</span>}
            </div>
          ))}
        {children != null && <div className="shin-timeline-description">{children}</div>}
      </div>
    </li>
  );
}
