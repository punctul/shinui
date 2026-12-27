"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@punctul/core/alert-dialog";
import { AlertDialogFooter, AlertDialogHeader } from "@punctul/core/alert-dialog/slots";
import { Button } from "@punctul/core/button";
import { definePlayground } from "@/components/playground/define-playground";

interface AlertDialogPlaygroundProps {
  size: "sm" | "md" | "lg";
  triggerText: string;
  title: string;
  description: string;
  actionText: string;
}

const maxWidthMap = {
  sm: "24rem",
  md: "32rem",
  lg: "40rem",
};

export const Playground = definePlayground<AlertDialogPlaygroundProps>({
  component: "AlertDialog",
  controls: {
    size: {
      options: ["sm", "md", "lg"],
      default: "md",
      description: "Playground width preset applied to AlertDialogContent maxWidth",
    },
    triggerText: {
      default: "Delete workspace",
    },
    title: {
      default: "Delete this workspace?",
    },
    description: {
      default:
        "All projects and variables will be permanently removed. This action cannot be undone.",
    },
    actionText: {
      default: "Delete forever",
    },
  },
  snippet: (values) =>
    `<AlertDialog>
  <AlertDialogTrigger render={<Button variant="solid" color="danger">${values.triggerText}</Button>} />
  <AlertDialogContent style={{ maxWidth: "${maxWidthMap[values.size]}" }}>
    <AlertDialogHeader>
      <AlertDialogTitle>${values.title}</AlertDialogTitle>
      <AlertDialogDescription>${values.description}</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep workspace</AlertDialogCancel>
      <AlertDialogAction>${values.actionText}</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`,
  render: (values) => {
    return (
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button variant="solid" color="danger">
              {values.triggerText}
            </Button>
          }
        />
        <AlertDialogContent style={{ maxWidth: maxWidthMap[values.size] }}>
          <AlertDialogHeader>
            <AlertDialogTitle>{values.title}</AlertDialogTitle>
            <AlertDialogDescription>{values.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep workspace</AlertDialogCancel>
            <AlertDialogAction>{values.actionText}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  },
});
