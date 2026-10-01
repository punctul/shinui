import { cn } from "@punctul/shared/style";
import type { NavbarInnerProps } from "./types";

/** Centered content rail for `Navbar`; keeps page gutters token-driven. */
export function NavbarInner({ className, children, ...props }: NavbarInnerProps) {
  return (
    <div className={cn("shin-navbar-inner", className)} {...props}>
      {children}
    </div>
  );
}
