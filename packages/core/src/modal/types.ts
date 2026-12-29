import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode, RefObject } from "react";
import type { TriggerRender } from "../internal/render/render";

export type ModalVariant = "dialog" | "drawer";
export type ModalSide = "top" | "right" | "bottom" | "left";
export type ModalSize = "sm" | "md" | "lg" | "full";

interface ModalBaseProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Surface size preset: dialog max-width or drawer thickness (default: "md"). */
  size?: ModalSize;
  /** Density scope for the dialog content and controls. */
  density?: ShinDensity | undefined;
  /**
   * Explicit content id override. Use when a trigger rendered outside the
   * modal tree needs a stable `aria-controls` target. Falls back to a
   * generated `shin-modal-*` id.
   */
  id?: string;
  children: ReactNode;
}

export interface ModalDialogProps extends ModalBaseProps {
  /** Surface style: centered dialog (default). */
  variant?: "dialog";
  side?: never;
  dragToDismiss?: never;
}

export interface ModalDrawerProps extends ModalBaseProps {
  /** Surface style: edge drawer. */
  variant: "drawer";
  /** Edge the drawer slides from (default: "right"). */
  side?: ModalSide;
  /**
   * Drag the drawer toward its exit edge to dismiss (opt-in, default: false).
   * Pointer gestures translate the panel; releasing past a threshold closes.
   */
  dragToDismiss?: boolean;
}

export type ModalProps = ModalDialogProps | ModalDrawerProps;

export interface ModalTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
}

export interface ModalTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<ModalTriggerRenderProps>;
  /** Content forwarded into the rendered trigger element. */
  children?: ReactNode;
}

export interface ModalContentProps extends ComponentProps<"dialog"> {
  closeOnBackdropClick?: boolean;
  /** Optional element focused when the modal opens. */
  initialFocus?: RefObject<HTMLElement | null>;
}

export type ModalHeaderProps = ComponentProps<"div">;
export type ModalTitleProps = ComponentProps<"h2">;
export type ModalDescriptionProps = ComponentProps<"p">;
export type ModalFooterProps = ComponentProps<"div">;

export type ModalCloseRenderProps = ComponentPropsWithRef<"button">;

export interface ModalCloseProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default close `<button>`. Accepts an element or a function
   * receiving the merged close props.
   */
  render?: TriggerRender<ModalCloseRenderProps>;
  /** Content forwarded into the rendered close element. */
  children?: ReactNode;
}

export interface ModalContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  modalId: string;
  titleId: string;
  descriptionId: string;
  variant: ModalVariant;
  side: ModalSide;
  size: ModalSize;
  density?: ShinDensity | undefined;
  dragToDismiss: boolean;
  /** Tracks whether Title/Description are actually rendered so no dangling IDREF is emitted. */
  hasTitle: boolean;
  hasDescription: boolean;
  setHasTitle: (value: boolean) => void;
  setHasDescription: (value: boolean) => void;
}
