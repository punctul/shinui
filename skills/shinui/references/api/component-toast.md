<!-- AUTO-GENERATED from apps/docs/content/components/toast/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Toast & Toaster

> Client component · [Live documentation](/docs/components/toast)

Imperative notification toaster built on useSyncExternalStore, with promise tracking, color variants, auto-dismiss countdowns, and action buttons. Mount one <Toaster /> per page; extra instances stay inert.

## Installation

Eject the source into your project:

```bash
npx shinui add toast
```

Or import the published package:

```tsx
import { Toaster, toast } from "@punctul/core/toast";
```

## Props

### Toaster

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| position | 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right' \| 'top-center' \| 'bottom-center' | 'bottom-right' | Screen viewport quadrant for notification stack |
| richColors | boolean | false | Enables tinted status backgrounds for every non-default variant (success, danger, warning, info) |
| closeButton | boolean | true | Renders close button on each toast card |
| expand | boolean | false | Expands stacked toasts by default into a vertical list. When false, toasts stack and fan out on hover. |
| swipeToDismiss | boolean | false | Opt-in horizontal swipe-to-dismiss. Ignored for toasts created with dismissible: false. |
| limit | number | 6 | Maximum number of toasts kept alive; the oldest are trimmed. Loading toasts and the newest one are kept, even over the limit |
| offset | number \| string | '1rem' | Viewport inset of the stack. Numbers are treated as pixels |
| gap | number \| string | — | Gap between expanded cards. Numbers are treated as pixels |
| progress | boolean | false | Shows an auto-dismiss countdown bar on each card |
| hotkey | string \| false | 'alt+t' | Hotkey that moves focus into the toast region; false disables it |
| portal | boolean | false | Portals the stack into document.body to escape ancestor clipping |
| closeLabel | string | 'Close notification' | Localized close-button label prefix. Defaults to 'Close notification', with string toast titles appended (`"<label>: <title>"`) |
| aria-label | string | 'Notifications' | Accessible name of the toast region |

### toast()

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| title * | ReactNode | — | Main title notification message |
| options.description | ReactNode | — | Secondary descriptive text |
| options.icon | ReactNode \| false | — | Replaces the default variant glyph; pass false to render no icon |
| options.loading | boolean | — | Renders a spinner instead of the variant glyph (used by toast.loading) |
| options.duration | number | 4000 | Display time in milliseconds before auto-dismissal. Use Infinity for a sticky toast |
| options.action | { label: string, onClick: () => void } | — | Interactive button trigger inside the toast |
| options.id | string | — | Custom toast id (auto-generated otherwise), returned for manual dismissal via toast.dismiss(id) |
| options.variant | 'default' \| 'success' \| 'warning' \| 'danger' \| 'error' \| 'info' | 'default' | Toast status accent: default neutral or a status color (presets: toast.success/error/warning/info). 'error' is normalized to 'danger' |
| options.dismissible | boolean | true | Whether the toast can be closed when the Toaster close button is enabled |
| options.onDismiss | (id: string) => void | — | Fires on every dismissal (close button, Escape, swipe, action, auto-close) |
| options.onAutoClose | (id: string) => void | — | Fires in addition to onDismiss when the countdown elapses |

### toast.loading()

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| title, options | (title: ReactNode, options?) => string | — | Sticky spinner toast; resolve it with toast.update or toast.promise |

### toast.promise()

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| promise, messages, options | (promise, { loading, success, error }, options?) => Promise<T> | — | Tracks a promise: shows loading, then swaps to success (value) or danger (error). Rejections still propagate |

### toast.update()

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| id, patch | (id: string, patch: Partial<ToastItem>) => string \| undefined | — | Merges a patch into a live toast; a new duration restarts its countdown |

### toastStore

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| subscribe / getSnapshot | Store<readonly ToastItem[]> | — | The useSyncExternalStore source behind <Toaster>; subscribe to build a custom renderer. Hovering the stack pauses every countdown until the pointer leaves |

## Source

/docs/components/toast
