"use client";

import { Button } from "@punctul/core/button";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@punctul/core/modal";
import { Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

interface ModalPlaygroundProps {
  variant: "dialog" | "drawer";
  side: "left" | "right" | "top" | "bottom";
  size: "sm" | "md" | "lg" | "full";
  dragToDismiss: boolean;
  closeOnBackdropClick: boolean;
  triggerText: string;
  title: string;
  description: string;
}

export const Playground = definePlayground<ModalPlaygroundProps>({
  component: "Modal",
  controls: {
    variant: {
      options: ["dialog", "drawer"],
      default: "dialog",
      description: "Centered dialog or edge drawer skin",
    },
    side: {
      options: ["left", "right", "top", "bottom"],
      default: "right",
      description: "Drawer edge (drawer variant only)",
    },
    size: {
      options: ["sm", "md", "lg", "full"],
      default: "md",
      description: "Surface size preset: dialog max-width or drawer thickness",
    },
    dragToDismiss: {
      default: false,
      description: "Drag the drawer toward its exit edge to dismiss",
    },
    closeOnBackdropClick: {
      default: true,
      description: "Close when the backdrop is clicked",
    },
    triggerText: {
      default: "Open Modal",
    },
    title: {
      default: "Confirm Deployment",
    },
    description: {
      default: "Native <dialog> on the Top Layer with focus containment and scroll locking.",
    },
  },
  snippet: (values) => {
    const variantProps =
      values.variant === "drawer"
        ? ` variant="drawer" side="${values.side}" size="${values.size}"${values.dragToDismiss ? " dragToDismiss" : ""}`
        : ' variant="dialog"';

    return `<Modal${variantProps}>
  <ModalTrigger render={<Button variant="solid">${values.triggerText}</Button>} />
  <ModalContent${values.closeOnBackdropClick ? "" : " closeOnBackdropClick={false}"}>
    <ModalHeader>
      <ModalTitle>${values.title}</ModalTitle>
      <ModalDescription>${values.description}</ModalDescription>
    </ModalHeader>
    <ModalFooter>
      <ModalClose render={<Button variant="outline">Cancel</Button>} />
      <Button variant="solid">Confirm</Button>
    </ModalFooter>
  </ModalContent>
</Modal>`;
  },
  render: (values) => {
    const modalProps =
      values.variant === "drawer"
        ? {
            variant: "drawer" as const,
            side: values.side,
            dragToDismiss: values.dragToDismiss,
          }
        : { variant: "dialog" as const };

    return (
      <Modal {...modalProps} size={values.size}>
        <ModalTrigger render={<Button variant="solid">{values.triggerText}</Button>} />
        <ModalContent closeOnBackdropClick={values.closeOnBackdropClick}>
          <ModalHeader>
            <ModalTitle>{values.title}</ModalTitle>
            <ModalDescription>{values.description}</ModalDescription>
          </ModalHeader>
          <Text className="my-md">
            Zero runtime bloat with the native browser modal stack. Pressing Escape or clicking
            outside dismisses it.
          </Text>
          <ModalFooter>
            <ModalClose
              render={
                <Button variant="outline" density="compact">
                  Cancel
                </Button>
              }
            />
            <Button variant="solid" density="compact">
              Confirm Action
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  },
});
