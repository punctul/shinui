import type { ComponentProps, ReactNode } from "react";

/** Canonical toast variants. `error` is accepted as an input alias of `danger`. */
export type ToastVariant = "default" | "success" | "warning" | "danger" | "info";
export type ToastVariantInput = ToastVariant | "error";
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string | undefined;
  description?: ReactNode | undefined;
  variant?: ToastVariantInput | undefined;
  /**
   * Auto-dismiss delay in ms (default: 4000). `Infinity` (or any value `<= 0`)
   * keeps the toast on screen until it is dismissed manually or updated.
   */
  duration?: number | undefined;
  action?: ToastAction | undefined;
  dismissible?: boolean | undefined;
  icon?: ReactNode | false | undefined;
  /** Renders a spinner instead of the variant glyph while work is in flight. */
  loading?: boolean | undefined;
  /** Fires on every dismissal (close button, Escape, swipe, action, auto-close). */
  onDismiss?: ((id: string) => void) | undefined;
  /** Fires in addition to `onDismiss` when the auto-dismiss countdown elapses. */
  onAutoClose?: ((id: string) => void) | undefined;
}

export interface ToastItem extends ToastOptions {
  id: string;
  title: ReactNode;
  createdAt: number;
  /** Monotonic counter bumped on every `update` so same-ms updates still re-announce and reset timers. */
  revision: number;
}

/** Patch accepted by `toast.update(id, patch)`. */
export type ToastUpdate = Partial<Omit<ToastItem, "id" | "createdAt" | "revision">>;

export interface ToastMessages<T> {
  loading: ReactNode;
  success: ReactNode | ((value: T) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
}

export interface ToasterProps extends ComponentProps<"section"> {
  /** Accessible name of the toast region (default: "Notifications"). */
  "aria-label"?: string | undefined;
  position?: ToastPosition;
  richColors?: boolean;
  expand?: boolean;
  closeButton?: boolean;
  /**
   * Maximum number of toasts kept alive at once (default: 6). When several
   * Toasters are mounted, only the active (most recently mounted) one owns this
   * value; unmounting it hands the previous owner's limit back.
   */
  limit?: number;
  /** Viewport inset of the stack. Numbers are treated as pixels. Default: "1rem". */
  offset?: number | string | undefined;
  /** Gap between expanded cards. Numbers are treated as pixels. */
  gap?: number | string | undefined;
  /** Show an auto-dismiss countdown bar on each card. */
  progress?: boolean;
  /**
   * Hotkey that moves focus into the toast region for keyboard navigation.
   * Pass `false` to disable. Default: "alt+t".
   */
  hotkey?: string | false;
  /**
   * Portal the stack into `document.body` so it escapes ancestor clipping
   * (`overflow: hidden`), `transform`, and stacking contexts. Default: false.
   */
  portal?: boolean;
  /**
   * Swipe a card horizontally to dismiss (opt-in, default: false).
   * Pointer gestures translate the card; releasing past a threshold dismisses.
   * Ignored for toasts declared with `dismissible: false`.
   */
  swipeToDismiss?: boolean;
  /**
   * Close-button label prefix for localization. Defaults to "Close notification"
   * (`"<label>: <title>"` when the toast title is a string).
   */
  closeLabel?: string;
}
