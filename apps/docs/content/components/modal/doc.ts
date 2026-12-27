import type { DocItem } from "../../types";

export const doc = {
  slug: "modal",
  title: "Modal",
  description:
    "Native HTML5 <dialog> modal with two skins: a centered dialog and an edge drawer. Top Layer rendering, backdrop blur, focus containment, scroll locking and Escape dismissal come from the platform.",
  rsc: false,
  npmImport:
    'import { Modal, ModalTrigger, ModalContent, ModalClose } from "@punctul/core/modal";\nimport { ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@punctul/core/modal/slots";',
  props: [
    {
      component: "Modal",
      name: "variant",
      type: '"dialog" | "drawer"',
      defaultValue: '"dialog"',
      description:
        "Centered dialog skin or edge drawer skin (drawer enables side and dragToDismiss in the prop types)",
    },
    {
      component: "Modal",
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      description: "Controlled and uncontrolled open state synchronized with native <dialog>",
    },
    {
      component: "Modal",
      name: "side",
      type: '"top" | "right" | "bottom" | "left"',
      defaultValue: '"right"',
      description: "Edge the drawer slides from (drawer variant only)",
    },
    {
      component: "Modal",
      name: "size",
      type: '"sm" | "md" | "lg" | "full"',
      defaultValue: '"md"',
      description: "Surface size preset: dialog max-width (24/32/48rem/92vw) or drawer thickness",
    },
    {
      component: "Modal",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      description: "Density scope for dialog content and controls",
    },
    {
      component: "Modal",
      name: "dragToDismiss",
      type: "boolean",
      defaultValue: "false",
      description: "Drag the drawer toward its exit edge to dismiss it (drawer variant only)",
    },
    {
      component: "Modal",
      name: "id",
      type: "string",
      description:
        "Explicit content id override so a trigger rendered outside the modal tree can keep a stable aria-controls target",
    },
    {
      component: "Modal",
      name: "children",
      type: "ReactNode",
      required: true,
      description: "Compound contents (ModalTrigger, ModalContent, …)",
    },
    {
      component: "ModalTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        'Replaces the default <Button variant="solid"> trigger — pass an element or a function receiving the merged trigger props. Custom elements own their styling',
    },
    {
      component: "ModalTrigger",
      name: "children",
      type: "ReactNode",
      description: "Content forwarded into the rendered trigger element",
    },
    {
      component: "ModalContent",
      name: "closeOnBackdropClick",
      type: "boolean",
      defaultValue: "true",
      description: "Dismiss when the backdrop is clicked",
    },
    {
      component: "ModalContent",
      name: "initialFocus",
      type: "RefObject<HTMLElement | null>",
      description:
        "Optional element focused when the modal opens instead of the first focusable node",
    },
    {
      component: "ModalHeader",
      name: "children",
      type: "ReactNode",
      description: "Container for ModalTitle and ModalDescription",
    },
    {
      component: "ModalTitle",
      name: "children",
      type: "ReactNode",
      description: "Accessible heading bound via aria-labelledby",
    },
    {
      component: "ModalDescription",
      name: "children",
      type: "ReactNode",
      description: "Accessible sub-text bound via aria-describedby",
    },
    {
      component: "ModalFooter",
      name: "children",
      type: "ReactNode",
      description: "Action row rendered at the end of the surface",
    },
    {
      component: "ModalClose",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        'Replaces the default <Button variant="outline"> close element — accepts an element or a render function. Custom elements own their styling',
    },
    {
      component: "ModalClose",
      name: "children",
      type: "ReactNode",
      defaultValue: "'Close'",
      description: "Content forwarded into the rendered close element",
    },
  ],
} satisfies DocItem;
