import { cn } from "@punctul/shared/style";
import type { AlertDialogFooterProps, AlertDialogHeaderProps } from "./types";

/**
 * Pure server-safe AlertDialog layout slots (0 KB client JS).
 * Import from `@punctul/core/alert-dialog/slots` inside Server Components, or
 * from `@punctul/core/alert-dialog` alongside the client confirmation shell.
 */
export function AlertDialogHeader({ className, children, ...props }: AlertDialogHeaderProps) {
  return (
    <div className={cn("shin-modal-header", className)} {...props}>
      {children}
    </div>
  );
}

export function AlertDialogFooter({ className, children, ...props }: AlertDialogFooterProps) {
  return (
    <div className={cn("shin-modal-footer", className)} {...props}>
      {children}
    </div>
  );
}
