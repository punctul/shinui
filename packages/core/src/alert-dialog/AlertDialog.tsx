"use client";

import { cn } from "@punctul/shared/style";
import { Button } from "../button";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "../modal/Modal";
import { useModalContext } from "../modal/ModalContext";
import type {
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
} from "./types";

/**
 * ShinUI AlertDialog.
 * Interrupting confirmation built on the native `<dialog>` modal: `role="alertdialog"`,
 * no backdrop light-dismiss, and focus defaulting to the least destructive action.
 */
export function AlertDialog({ children, ...props }: AlertDialogProps) {
  return (
    <Modal {...props} variant="dialog">
      {children}
    </Modal>
  );
}

export function AlertDialogTrigger({ children, ...props }: AlertDialogTriggerProps) {
  return <ModalTrigger {...props}>{children}</ModalTrigger>;
}

export function AlertDialogContent({ className, children, ...props }: AlertDialogContentProps) {
  return (
    <ModalContent
      role="alertdialog"
      closeOnBackdropClick={false}
      className={cn("shin-alert-dialog", className)}
      {...props}
    >
      {children}
    </ModalContent>
  );
}

export function AlertDialogHeader(props: AlertDialogHeaderProps) {
  return <ModalHeader {...props} />;
}

export function AlertDialogTitle(props: AlertDialogTitleProps) {
  return <ModalTitle {...props} />;
}

export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  return <ModalDescription {...props} />;
}

export function AlertDialogFooter(props: AlertDialogFooterProps) {
  return <ModalFooter {...props} />;
}

export function AlertDialogAction({
  className,
  onClick,
  children,
  ...props
}: AlertDialogActionProps) {
  const { setOpen } = useModalContext();

  return (
    <Button
      variant="solid"
      color="danger"
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          setOpen(false);
        }
      }}
      {...props}
    >
      {children ?? "Continue"}
    </Button>
  );
}

export function AlertDialogCancel({
  className,
  onClick,
  autoFocus = true,
  children,
  ...props
}: AlertDialogCancelProps) {
  const { setOpen } = useModalContext();

  return (
    <Button
      variant="outline"
      // useNativeDialog focuses this marker after showModal(); React's `autoFocus`
      // itself is a no-op because the dialog is closed at mount time.
      data-autofocus={autoFocus ? "true" : undefined}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          setOpen(false);
        }
      }}
      {...props}
    >
      {children ?? "Cancel"}
    </Button>
  );
}
