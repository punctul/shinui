"use client";

import { prefersReducedMotion } from "@punctul/primitives/motion";
import { useModalMeta, useNativeDialog } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PortalTargetContext } from "../utils/portal-context";
import { renderButtonTrigger } from "../utils/renderButtonTrigger";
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
  onCancel,
  onClick,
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
    dragToDismiss,
    hasTitle,
    hasDescription,
  } = useModalContext();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [dialogEl, setDialogEl] = useState<HTMLDialogElement | null>(null);
  const mergedDialogRef = useMergedRefs<HTMLDialogElement>(forwardedRef, dialogRef, setDialogEl);
  const dragRef = useRef<{
    x: number;
    y: number;
    dx: number;
    dy: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
    locked: "x" | "y" | null;
  } | null>(null);
  const dragFrameRef = useRef<number | null>(null);
  const dragPendingRef = useRef<{ dx: number; dy: number } | null>(null);
  const dragTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep React state in sync with every native close (Escape, form method="dialog", dialog.close()).
  useNativeDialog(open, dialogRef, () => setOpen(false));

  // Clear inline fling translation on re-open rather than pre-close so the
  // panel stays off-screen until its closing transition finishes.
  useEffect(() => {
    if (open && dialogRef.current) {
      dialogRef.current.style.translate = "";
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (dragTimerRef.current !== null) {
        clearTimeout(dragTimerRef.current);
      }
      if (dragFrameRef.current !== null) {
        cancelAnimationFrame(dragFrameRef.current);
      }
    };
  }, []);

  const ariaLabelledBy =
    props["aria-labelledby"] ?? (props["aria-label"] || !hasTitle ? undefined : titleId);
  const ariaDescribedBy = props["aria-describedby"] ?? (hasDescription ? descriptionId : undefined);

  // Drag-to-dismiss (opt-in): the panel follows the pointer toward its exit
  // edge; releasing past the threshold flings it out and closes.
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (variant !== "drawer" || !dragToDismiss) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea")) return;

    // Top/bottom sheets keep `pan-y` so long content stays scrollable by touch;
    // their drag gesture starts from the grab handle or header, not the content.
    if (side === "top" || side === "bottom") {
      const fromDragZone =
        target instanceof Element && target.closest(".shin-modal-handle, .shin-modal-header");
      if (!fromDragZone) return;
    }

    const now = performance.now();
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: now,
      vx: 0,
      vy: 0,
      locked: side === "top" || side === "bottom" ? "y" : null,
    };
    if (dialogRef.current) dialogRef.current.style.userSelect = "none";
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const rawDx = event.clientX - drag.x;
    const rawDy = event.clientY - drag.y;

    // 8px directional lock on side drawers lets users scroll vertical content
    // without accidentally initiating a horizontal drawer drag.
    if (!drag.locked) {
      if (Math.abs(rawDx) < 8 && Math.abs(rawDy) < 8) return;
      if (Math.abs(rawDy) > Math.abs(rawDx)) {
        dragRef.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        if (dialogRef.current) dialogRef.current.style.userSelect = "";
        return;
      }
      drag.locked = "x";
    }

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    drag.vx = (event.clientX - drag.lastX) / dt;
    drag.vy = (event.clientY - drag.lastY) / dt;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = now;

    drag.dx = side === "right" ? Math.max(0, rawDx) : side === "left" ? Math.min(0, rawDx) : 0;
    drag.dy = side === "bottom" ? Math.max(0, rawDy) : side === "top" ? Math.min(0, rawDy) : 0;
    dragPendingRef.current = { dx: drag.dx, dy: drag.dy };
    if (dragFrameRef.current !== null) return;
    dragFrameRef.current = requestAnimationFrame(() => {
      dragFrameRef.current = null;
      const pending = dragPendingRef.current;
      dragPendingRef.current = null;
      const el = dialogRef.current;
      if (!pending || !el) return;
      el.style.transition = "none";
      el.style.translate = `${pending.dx}px ${pending.dy}px`;
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = dialogRef.current;
    dragRef.current = null;
    dragPendingRef.current = null;
    if (dragFrameRef.current !== null) {
      cancelAnimationFrame(dragFrameRef.current);
      dragFrameRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!drag || !el) return;
    el.style.userSelect = "";
    el.style.transition = "";
    const distance = Math.abs(drag.dx) + Math.abs(drag.dy);
    const flingVelocity =
      side === "right"
        ? drag.vx
        : side === "left"
          ? -drag.vx
          : side === "bottom"
            ? drag.vy
            : -drag.vy;
    if (distance > DRAG_DISMISS_THRESHOLD_PX || (flingVelocity > 0.55 && distance >= 32)) {
      el.style.translate =
        side === "right"
          ? "100% 0"
          : side === "left"
            ? "-100% 0"
            : side === "bottom"
              ? "0 100%"
              : "0 -100%";
      dragTimerRef.current = setTimeout(
        () => {
          dragTimerRef.current = null;
          setOpen(false);
        },
        prefersReducedMotion() ? 0 : 150,
      );
    } else {
      el.style.translate = "";
    }
  };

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
      className={cn("shin-modal", className)}
      onCancel={(e) => {
        onCancel?.(e);
        const prevented = e.defaultPrevented;
        e.preventDefault();
        if (!prevented) {
          setOpen(false);
        }
      }}
      onClick={(e) => {
        if (closeOnBackdropClick && e.target === dialogRef.current) {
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
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragRef.current = null;
          dragPendingRef.current = null;
          if (dragFrameRef.current !== null) {
            cancelAnimationFrame(dragFrameRef.current);
            dragFrameRef.current = null;
          }
          const el = dialogRef.current;
          if (el) {
            el.style.transition = "";
            el.style.translate = "";
            el.style.userSelect = "";
          }
        }}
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
