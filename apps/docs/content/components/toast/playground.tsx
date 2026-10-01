"use client";

import { Button } from "@punctul/core/button";
import { Toaster, type ToastPosition, toast } from "@punctul/core/toast";
import { definePlayground } from "@/components/playground/define-playground";

interface ToastPlaygroundProps {
  position: ToastPosition;
  richColors: boolean;
  closeButton: boolean;
  expand: boolean;
  progress: boolean;
  portal: boolean;
  swipeToDismiss: boolean;
  hotkeyEnabled: boolean;
  limit: number;
  gap: number;
  offset: number;
}

/** Stand-in for a network round-trip so the promise flow is visible. */
function fakeRequest(delayMs: number): Promise<{ id: number }> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ id: Math.floor(Math.random() * 900) + 100 }), delayMs);
  });
}

export const Playground = definePlayground<ToastPlaygroundProps>({
  component: "Toaster",
  controls: {
    position: {
      options: [
        "bottom-right",
        "bottom-left",
        "bottom-center",
        "top-right",
        "top-left",
        "top-center",
      ],
      default: "bottom-right",
      description: "Viewport quadrant where toast stack renders",
    },
    richColors: {
      demo: true,
      default: true,
      description: "Use vibrant semantic colors for success, error, warning",
    },
    closeButton: {
      default: true,
      description: "Show manual dismiss close icon",
    },
    expand: {
      default: false,
      description: "Expand multiple stacked toasts by default",
    },
    progress: {
      default: false,
      description: "Show the auto-dismiss countdown bar",
    },
    portal: {
      default: false,
      description: "Portal the stack into document.body",
    },
    swipeToDismiss: {
      demo: true,
      default: true,
      description: "Swipe a toast horizontally to dismiss it",
    },
    hotkeyEnabled: {
      default: true,
      description: "Enable the Alt+T focus hotkey for the toast region",
    },
    limit: {
      min: 1,
      max: 6,
      step: 1,
      default: 3,
      description: "Maximum simultaneous visible toasts",
    },
    gap: {
      min: 4,
      max: 24,
      step: 2,
      default: 12,
      description: "Gap between stacked toasts in px",
    },
    offset: {
      min: 8,
      max: 48,
      step: 4,
      default: 24,
      description: "Distance from the viewport edge in px",
    },
  },
  snippet: (values) => `// 1. Mount Toaster globally in layout
<Toaster position="${values.position}" richColors={${values.richColors}} closeButton={${values.closeButton}} expand={${values.expand}} progress={${values.progress}} portal={${values.portal}} swipeToDismiss={${values.swipeToDismiss}} hotkey={${values.hotkeyEnabled ? '"alt+t"' : "false"}} limit={${values.limit}} gap={${values.gap}} offset={${values.offset}} />

// 2. Trigger toasts anywhere in your app
toast.success("Action completed", {
  description: "Your data was safely saved to the cloud.",
});

// 3. Track async work end to end
await toast.promise(saveSettings(), {
  loading: "Saving…",
  success: "Settings saved",
  error: (err) => \`Could not save: \${String(err)}\`,
});`,
  render: (values) => (
    <div className="flex flex-col items-center gap-md">
      <Toaster
        position={values.position}
        richColors={values.richColors}
        closeButton={values.closeButton}
        expand={values.expand}
        progress={values.progress}
        portal={values.portal}
        swipeToDismiss={values.swipeToDismiss}
        hotkey={values.hotkeyEnabled ? "alt+t" : false}
        limit={values.limit}
        gap={values.gap}
        offset={values.offset}
      />
      <div className="flex flex-wrap justify-center gap-sm">
        <Button
          variant="solid"
          density="compact"
          onClick={() =>
            toast.success("Action completed", {
              description: "Your data was safely saved to the cloud.",
            })
          }
        >
          Success Toast
        </Button>

        <Button
          variant="solid"
          color="danger"
          density="compact"
          onClick={() =>
            toast.error("Connection failed", {
              description: "Unable to reach the database server.",
            })
          }
        >
          Error Toast
        </Button>

        <Button
          variant="outline"
          density="compact"
          onClick={() =>
            toast.warning("Storage warning", {
              description: "Storage space is running low (92% full).",
            })
          }
        >
          Warning Toast
        </Button>

        <Button
          variant="soft"
          density="compact"
          onClick={() =>
            toast("Conversation moved to trash", {
              action: {
                label: "Undo",
                onClick: () => toast.info("Message restored."),
              },
            })
          }
        >
          Action Toast (Undo)
        </Button>

        <Button
          variant="soft"
          density="compact"
          onClick={() =>
            void toast.promise(fakeRequest(2200), {
              loading: "Uploading attachments…",
              success: (result) => `Uploaded as batch #${result.id}`,
              error: "Upload failed",
            })
          }
        >
          Promise Toast
        </Button>

        <Button
          variant="ghost"
          density="compact"
          onClick={() => {
            const id = toast.loading("Syncing workspace…");
            setTimeout(() => {
              toast.update(id, {
                title: "Workspace synced",
                variant: "success",
                loading: false,
                duration: 4000,
                description: "12 documents pulled from the server.",
              });
            }, 1600);
          }}
        >
          Sticky → Update
        </Button>
      </div>
    </div>
  ),
});
