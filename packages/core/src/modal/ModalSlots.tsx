import { cn } from "@punctul/shared/style";
import type { ModalFooterProps, ModalHeaderProps } from "./types";

/**
 * Pure server-safe Modal layout slots (0 KB client JS).
 * Import from `@punctul/core/modal/slots` inside Server Components, or from
 * `@punctul/core/modal` alongside the client dialog shell.
 */
export function ModalHeader({ className, children, ...props }: ModalHeaderProps) {
  return (
    <div className={cn("shin-modal-header", className)} {...props}>
      {children}
    </div>
  );
}

export function ModalFooter({ className, children, ...props }: ModalFooterProps) {
  return (
    <div className={cn("shin-modal-footer", className)} {...props}>
      {children}
    </div>
  );
}
