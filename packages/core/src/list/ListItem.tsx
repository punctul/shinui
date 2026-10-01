import { cn } from "@punctul/shared/style";
import type { ListItemProps } from "./types";

/**
 * ShinUI ListItem (Pure Server Component - 0 KB JS client).
 * Native `<li>` with the structural `.shin-list-item` class. Marker styling is
 * owned by the parent `List` through `::marker`.
 */
export function ListItem({ className, children, ...props }: ListItemProps) {
  return (
    <li className={cn("shin-list-item", className)} {...props}>
      {children}
    </li>
  );
}
