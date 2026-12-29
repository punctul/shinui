import type { DocItem } from "../../types";

export const doc = {
  slug: "toast",
  title: "Toast & Toaster",
  description:
    "Imperative notification toaster built on useSyncExternalStore, with promise tracking, color variants, auto-dismiss countdowns, and action buttons. Mount one <Toaster /> per page; extra instances stay inert.",
  rsc: false,
  npmImport: 'import { Toaster, toast } from "@punctul/core/toast";',
  props: [
    {
      component: "Toaster",
      name: "position",
      type: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'",
      defaultValue: "'bottom-right'",
      description: "Screen viewport quadrant for notification stack",
    },
    {
      component: "Toaster",
      name: "richColors",
      type: "boolean",
      defaultValue: "false",
      description:
        "Enables tinted status backgrounds for every non-default variant (success, danger, warning, info)",
    },
    {
      component: "Toaster",
      name: "closeButton",
      type: "boolean",
      defaultValue: "true",
      description: "Renders close button on each toast card",
    },
    {
      component: "Toaster",
      name: "expand",
      type: "boolean",
      defaultValue: "false",
      description:
        "Expands stacked toasts by default into a vertical list. When false, toasts stack and fan out on hover.",
    },
    {
      component: "Toaster",
      name: "swipeToDismiss",
      type: "boolean",
      defaultValue: "false",
      description:
        "Opt-in horizontal swipe-to-dismiss. Ignored for toasts created with dismissible: false.",
    },
    {
      component: "Toaster",
      name: "limit",
      type: "number",
      defaultValue: "6",
      description:
        "Maximum number of toasts kept alive; the oldest are trimmed. Loading toasts and the newest one are kept, even over the limit",
    },
    {
      component: "Toaster",
      name: "offset",
      type: "number | string",
      defaultValue: "'1rem'",
      description: "Viewport inset of the stack. Numbers are treated as pixels",
    },
    {
      component: "Toaster",
      name: "gap",
      type: "number | string",
      description: "Gap between expanded cards. Numbers are treated as pixels",
    },
    {
      component: "Toaster",
      name: "progress",
      type: "boolean",
      defaultValue: "false",
      description: "Shows an auto-dismiss countdown bar on each card",
    },
    {
      component: "Toaster",
      name: "hotkey",
      type: "string | false",
      defaultValue: "'alt+t'",
      description: "Hotkey that moves focus into the toast region; false disables it",
    },
    {
      component: "Toaster",
      name: "portal",
      type: "boolean",
      defaultValue: "false",
      description: "Portals the stack into document.body to escape ancestor clipping",
    },
    {
      component: "Toaster",
      name: "closeLabel",
      type: "string",
      defaultValue: "'Close notification'",
      description:
        "Localized close-button label prefix. Defaults to 'Close notification', with string toast titles appended (`\"<label>: <title>\"`)",
    },
    {
      component: "Toaster",
      name: "aria-label",
      type: "string",
      defaultValue: "'Notifications'",
      description: "Accessible name of the toast region",
    },
    {
      component: "toast()",
      name: "title",
      type: "ReactNode",
      required: true,
      description: "Main title notification message",
    },
    {
      component: "toast()",
      name: "options.description",
      type: "ReactNode",
      description: "Secondary descriptive text",
    },
    {
      component: "toast()",
      name: "options.icon",
      type: "ReactNode | false",
      description: "Replaces the default variant glyph; pass false to render no icon",
    },
    {
      component: "toast()",
      name: "options.loading",
      type: "boolean",
      description: "Renders a spinner instead of the variant glyph (used by toast.loading)",
    },
    {
      component: "toast()",
      name: "options.duration",
      type: "number",
      defaultValue: "4000",
      description:
        "Display time in milliseconds before auto-dismissal. Use Infinity for a sticky toast",
    },
    {
      component: "toast()",
      name: "options.action",
      type: "{ label: string, onClick: () => void }",
      description: "Interactive button trigger inside the toast",
    },
    {
      component: "toast()",
      name: "options.id",
      type: "string",
      description:
        "Custom toast id (auto-generated otherwise), returned for manual dismissal via toast.dismiss(id)",
    },
    {
      component: "toast()",
      name: "options.variant",
      type: "'default' | 'success' | 'warning' | 'danger' | 'error' | 'info'",
      defaultValue: "'default'",
      description:
        "Toast status accent: default neutral or a status color (presets: toast.success/error/warning/info). 'error' is normalized to 'danger'",
    },
    {
      component: "toast()",
      name: "options.dismissible",
      type: "boolean",
      defaultValue: "true",
      description: "Whether the toast can be closed when the Toaster close button is enabled",
    },
    {
      component: "toast()",
      name: "options.onDismiss",
      type: "(id: string) => void",
      description: "Fires on every dismissal (close button, Escape, swipe, action, auto-close)",
    },
    {
      component: "toast()",
      name: "options.onAutoClose",
      type: "(id: string) => void",
      description: "Fires in addition to onDismiss when the countdown elapses",
    },
    {
      component: "toast.loading()",
      name: "title, options",
      type: "(title: ReactNode, options?) => string",
      description: "Sticky spinner toast; resolve it with toast.update or toast.promise",
    },
    {
      component: "toast.promise()",
      name: "promise, messages, options",
      type: "(promise, { loading, success, error }, options?) => Promise<T>",
      description:
        "Tracks a promise: shows loading, then swaps to success (value) or danger (error). Rejections still propagate",
    },
    {
      component: "toast.update()",
      name: "id, patch",
      type: "(id: string, patch: Partial<ToastItem>) => string | undefined",
      description: "Merges a patch into a live toast; a new duration restarts its countdown",
    },
    {
      component: "toastStore",
      name: "subscribe / getSnapshot",
      type: "Store<readonly ToastItem[]>",
      description:
        "The useSyncExternalStore source behind <Toaster>; subscribe to build a custom renderer. Hovering the stack pauses every countdown until the pointer leaves",
    },
  ],
} satisfies DocItem;
