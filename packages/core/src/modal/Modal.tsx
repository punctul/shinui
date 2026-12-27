"use client";

import { useModalMeta, useNativeDialog } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { type ComponentProps, type MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { PortalTargetContext } from "../utils/portal-context";
import { renderButtonTrigger } from "../utils/renderButtonTrigger";
import { useSwipeDismiss } from "../utils/use-swipe-dismiss";
import { ModalContext, useModalContext } from "./ModalContext";
import { ModalFooter, ModalHeader } from "./ModalSlots";
import type {
  ModalCloseProps,
  ModalCloseRenderProps,
  ModalContentProps,
  ModalProps,
  ModalTriggerProps,
  ModalTriggerRenderProps,
} from "./types";

/** Pointer travel (px) past which a drag flings the panel closed. */
const DRAG_DISMISS_THRESHOLD_PX = 120;

/**
 * ShinUI Modal Root.
 * A native `<dialog>` surface with two skins: centered dialog (default) or an
 * edge drawer. Modal semantics, backdrop, focus containment and Escape come
 * from the platform; background scroll locking is applied in CSS while a modal
 * dialog is open.
 */
export function Modal(props: ModalProps) {
  const {
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    variant = "dialog",
    size = "md",
    density,
    id,
    children,
  } = props;
  const drawerProps = props.variant === "drawer" ? props : undefined;
  const side = drawerProps?.side ?? "right";
  const dragToDismiss = drawerProps?.dragToDismiss ?? false;
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const {
    contentId: generatedId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setHasTitle,
    setHasDescription,
  } = useModalMeta("modal");

  const modalId = id ?? generatedId;

  const contextValue = useMemo(
    () => ({
      open: !!open,
      setOpen,
      modalId,
      titleId,
      descriptionId,
      variant,
      side,
      size,
      density,
      dragToDismiss,
      hasTitle,
      hasDescription,
      setHasTitle,
      setHasDescription,
    }),
    [
      open,
      setOpen,
      modalId,
      titleId,
      descriptionId,
      variant,
      side,
      size,
      density,
      dragToDismiss,
      hasTitle,
      hasDescription,
      setHasTitle,
      setHasDescription,
    ],
  );

  return <ModalContext value={contextValue}>{children}</ModalContext>;
}

export function ModalTrigger({
  render,
  className,
  onClick,
  children,
  ...props
}: ModalTriggerProps) {
  const { open, setOpen, modalId } = useModalContext();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setOpen(true);
    onClick?.(event);
  };

  const triggerProps: ModalTriggerRenderProps = {
    ...props,
    type: "button",
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": modalId,
    "data-state": open ? "open" : "closed",
    onClick: handleClick,
    className,
    children,
  };

  return renderButtonTrigger(triggerProps, render, children, { variant: "solid" });
}

export function ModalContent({
  className,
  closeOnBackdropClick = true,
  initialFocus,
  onCancel,
  onClick,
  onPointerDown,
  id: _providedId,
  ref: forwardedRef,
  children,
  ...props
}: ModalContentProps) {
  const {
    open,
    setOpen,
    modalId,
    titleId,
    descriptionId,
    variant,
    side,
    size,
    density,
    dragToDismiss,
    hasTitle,
    hasDescription,
  } = useModalContext();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Tracks whether the current pointer gesture started inside the panel so
  // dragging out onto the backdrop does not dismiss the modal, while still
  // allowing direct clicks and programmatic `dialog.click()` calls.
  const pointerDownTargetRef = useRef<"backdrop" | "inside" | null>(null);
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);
  const mergedDialogRef = useMergedRefs<HTMLDialogElement>(forwardedRef, dialogRef, setDialogEl);

  // Keep React state in sync with every native close (Escape, form method="dialog", dialog.close()).
  useNativeDialog(open, dialogRef, () => setOpen(false));

  const dragAxis = side === "top" || side === "bottom" ? "y" : "x";
  const dragDirection = side === "right" || side === "bottom" ? "positive" : "negative";
  const { cancelPendingExit, handlers: dragHandlers } = useSwipeDismiss({
    enabled: variant === "drawer" && Boolean(dragToDismiss),
    targetRef: dialogRef,
    axis: dragAxis,
    direction: dragDirection,
    thresholdPx: DRAG_DISMISS_THRESHOLD_PX,
    minFlingDistancePx: 32,
    exitMs: 150,
    dragZoneSelector:
      side === "top" || side === "bottom" ? ".shin-modal-handle, .shin-modal-header" : undefined,
    dismissedAttr: "data-drag-dismissed",
    onDragFrame: (el, delta, axis) => {
      el.style.translate = axis === "x" ? `${delta}px 0px` : `0px ${delta}px`;
    },
    onCommitExit: (el) => {
      el.style.translate =
        side === "right"
          ? "100% 0"
          : side === "left"
            ? "-100% 0"
            : side === "bottom"
              ? "0 100%"
              : "0 -100%";
    },
    onResetStyles: (el) => {
      el.style.translate = "";
    },
    onDismiss: () => setOpen(false),
    isStillOpen: () => Boolean(dialogRef.current?.open),
  });

  // Clear inline fling translation and pending drag close on re-open.
  useEffect(() => {
    if (!open || !dialogRef.current) return;
    cancelPendingExit();
    dialogRef.current.removeAttribute("data-drag-dismissed");
    dialogRef.current.style.translate = "";
    initialFocus?.current?.focus();
  }, [open, initialFocus, cancelPendingExit]);

  const ariaLabelledBy =
    props["aria-labelledby"] ?? (props["aria-label"] || !hasTitle ? undefined : titleId);
  const ariaDescribedBy = props["aria-describedby"] ?? (hasDescription ? descriptionId : undefined);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Native dialog backdrop click dismissal
    <dialog
      ref={mergedDialogRef}
      id={modalId}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      data-variant={variant}
      data-side={variant === "drawer" ? side : undefined}
      data-size={size}
      data-density={density}
      className={cn("shin-modal", className)}
      onCancel={(e) => {
        onCancel?.(e);
        const prevented = e.defaultPrevented;
        e.preventDefault();
        if (!prevented) {
          setOpen(false);
        }
      }}
      onPointerDown={(e) => {
        pointerDownTargetRef.current = e.target === dialogRef.current ? "backdrop" : "inside";
        onPointerDown?.(e);
      }}
      onClick={(e) => {
        const downTarget = pointerDownTargetRef.current;
        pointerDownTargetRef.current = null;
        if (closeOnBackdropClick && downTarget !== "inside" && e.target === dialogRef.current) {
          setOpen(false);
        }
        onClick?.(e);
      }}
      {...props}
    >
      <div
        className="shin-modal-body"
        data-sheet-drag={
          variant === "drawer" && dragToDismiss && (side === "top" || side === "bottom")
            ? "true"
            : undefined
        }
        style={{
          // Vertical panning stays available so drawer content remains
          // scrollable; the handle and header opt out of native gestures for drag.
          touchAction: variant === "drawer" && dragToDismiss ? "pan-y" : undefined,
        }}
        {...dragHandlers}
      >
        {variant === "drawer" && dragToDismiss && (side === "top" || side === "bottom") && (
          <div className="shin-modal-handle" aria-hidden="true" />
        )}
        <PortalTargetContext value={dialogEl}>{children}</PortalTargetContext>
      </div>
    </dialog>
  );
}

export { ModalFooter, ModalHeader };

export function ModalTitle({ className, children, ...props }: ComponentProps<"h2">) {
  const { titleId, setHasTitle } = useModalContext();

  useEffect(() => {
    setHasTitle(true);
    return () => setHasTitle(false);
  }, [setHasTitle]);

  return (
    <h2 id={titleId} className={cn("shin-modal-title", className)} {...props}>
      {children}
    </h2>
  );
}

export function ModalDescription({ className, children, ...props }: ComponentProps<"p">) {
  const { descriptionId, setHasDescription } = useModalContext();

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p id={descriptionId} className={cn("shin-modal-description", className)} {...props}>
      {children}
    </p>
  );
}

export function ModalClose({ render, className, onClick, children, ...props }: ModalCloseProps) {
  const { setOpen } = useModalContext();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      setOpen(false);
    }
  };

  const content = render ? children : children || "Close";

  const closeProps: ModalCloseRenderProps = {
    ...props,
    type: "button",
    onClick: handleClick,
    className,
    children: content,
  };

  return renderButtonTrigger(closeProps, render, content, { variant: "outline" });
}
