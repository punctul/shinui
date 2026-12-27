<!-- AUTO-GENERATED from apps/docs/content/components/modal/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Modal

> Client component · [Live documentation](/docs/components/modal)

Native HTML5 <dialog> modal with two skins: a centered dialog and an edge drawer. Top Layer rendering, backdrop blur, focus containment, scroll locking and Escape dismissal come from the platform.

## Installation

Eject the source into your project:

```bash
npx shinui add modal
```

Or import the published package:

```tsx
import { Modal, ModalTrigger, ModalContent, ModalClose } from "@punctul/core/modal";
import { ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@punctul/core/modal/slots";
```

## Props

### Modal

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | "dialog" \| "drawer" | "dialog" | Centered dialog skin or edge drawer skin (drawer enables side and dragToDismiss in the prop types) |
| open / defaultOpen / onOpenChange | boolean / boolean / (open: boolean) => void | — | Controlled and uncontrolled open state synchronized with native <dialog> |
| side | "top" \| "right" \| "bottom" \| "left" | "right" | Edge the drawer slides from (drawer variant only) |
| size | "sm" \| "md" \| "lg" \| "full" | "md" | Surface size preset: dialog max-width (24/32/48rem/92vw) or drawer thickness |
| density | "compact" \| "default" \| "ultra" | — | Density scope for dialog content and controls |
| dragToDismiss | boolean | false | Drag the drawer toward its exit edge to dismiss it (drawer variant only) |
| id | string | — | Explicit content id override so a trigger rendered outside the modal tree can keep a stable aria-controls target |
| children * | ReactNode | — | Compound contents (ModalTrigger, ModalContent, …) |

### ModalTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <Button variant="solid"> trigger — pass an element or a function receiving the merged trigger props. Custom elements own their styling |
| children | ReactNode | — | Content forwarded into the rendered trigger element |

### ModalContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| closeOnBackdropClick | boolean | true | Dismiss when the backdrop is clicked |
| initialFocus | RefObject<HTMLElement \| null> | — | Optional element focused when the modal opens instead of the first focusable node |

### ModalHeader

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Container for ModalTitle and ModalDescription |

### ModalTitle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Accessible heading bound via aria-labelledby |

### ModalDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Accessible sub-text bound via aria-describedby |

### ModalFooter

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Action row rendered at the end of the surface |

### ModalClose

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <Button variant="outline"> close element — accepts an element or a render function. Custom elements own their styling |
| children | ReactNode | 'Close' | Content forwarded into the rendered close element |

## Source

/docs/components/modal
