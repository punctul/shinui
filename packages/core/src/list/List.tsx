import { cn } from "@punctul/shared/style";
import type { ListProps } from "./types";

/**
 * ShinUI List (Pure Server Component - 0 KB JS client).
 * Semantic unordered/ordered content list with token-driven markers, density,
 * tone, and horizontal wrapping. The explicit `role="list"` preserves list
 * semantics in Safari/VoiceOver when `marker="none"` removes the marker.
 */
export function List({
  as: Tag = "ul",
  marker,
  orientation = "vertical",
  density = "default",
  tone = "default",
  size = "md",
  role,
  className,
  children,
  ...props
}: ListProps) {
  const resolvedMarker = marker ?? (Tag === "ol" ? "decimal" : "disc");

  return (
    <Tag
      role={role ?? "list"}
      data-marker={resolvedMarker}
      data-orientation={orientation}
      data-density={density}
      data-tone={tone}
      data-size={size}
      className={cn("shin-list", className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
