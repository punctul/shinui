import type { ComponentProps, ReactNode } from "react";
import type {
  ModalContentProps,
  ModalDialogProps,
  ModalTriggerProps,
  ModalTriggerRenderProps,
} from "../modal/types";

export type AlertDialogProps = Omit<
  ModalDialogProps,
  "variant" | "side" | "size" | "dragToDismiss"
>;
export type AlertDialogTriggerProps = ModalTriggerProps;
export type AlertDialogTriggerRenderProps = ModalTriggerRenderProps;

/** AlertDialog never light-dismisses on backdrop clicks; consumers choose explicitly. */
export type AlertDialogContentProps = Omit<ModalContentProps, "closeOnBackdropClick">;

export type AlertDialogHeaderProps = ComponentProps<"div">;
export type AlertDialogFooterProps = ComponentProps<"div">;
export type AlertDialogTitleProps = ComponentProps<"h2">;
export type AlertDialogDescriptionProps = ComponentProps<"p">;

export interface AlertDialogActionProps extends Omit<ComponentProps<"button">, "children"> {
  children?: ReactNode;
}

export interface AlertDialogCancelProps extends Omit<ComponentProps<"button">, "children"> {
  children?: ReactNode;
}
