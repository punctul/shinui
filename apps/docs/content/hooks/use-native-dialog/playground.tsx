"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Input } from "@punctul/core/input";
import { InlineCode } from "@punctul/core/typography";
import { useNativeDialog } from "@punctul/primitives/overlay";
import { useRef, useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

interface UseNativeDialogPlaygroundProps {
  initialOpen: boolean;
  title: string;
}

function NativeDialogDemo({ initialOpen, title }: UseNativeDialogPlaygroundProps) {
  const [open, setOpen] = useState(initialOpen);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useNativeDialog(open, dialogRef, () => setOpen(false));

  return (
    <>
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Native Dialog Synchronizer</Eyebrow>
        <div className="flex items-center gap-xs">
          <Badge variant={open ? "solid" : "outline"} color={open ? "primary" : "neutral"}>
            open: {open ? "TRUE (Modal Active)" : "FALSE"}
          </Badge>
          <Badge variant="outline">Stacking: Top Layer</Badge>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-md">
        <Button onClick={() => setOpen(true)}>Open native &lt;dialog&gt; modal</Button>
      </div>

      <dialog ref={dialogRef} className="shin-modal" aria-labelledby="demo-native-dialog-title">
        <div className="shin-modal-body w-full gap-md">
          <div className="shin-modal-header">
            <h2 id="demo-native-dialog-title" className="shin-modal-title">
              {title}
            </h2>
            <p className="shin-modal-description mt-2xs">
              Rendered via the browser&apos;s native top layer with automatic Escape key handling
              and backdrop trapping.
            </p>
          </div>

          <div className="flex flex-col gap-xs">
            <label
              htmlFor="native-dialog-input"
              className="text-shin-sm font-medium text-foreground"
            >
              Autofocused field (honors <InlineCode>[data-autofocus]</InlineCode>):
            </label>
            <Input
              id="native-dialog-input"
              data-autofocus
              placeholder="Focus shifts here automatically..."
            />
          </div>

          <div className="shin-modal-footer gap-xs pt-sm border-t border-border">
            <Button variant="outline" density="compact" onClick={() => setOpen(false)}>
              Cancel (Esc)
            </Button>
            <Button density="compact" onClick={() => setOpen(false)}>
              Confirm
            </Button>
          </div>
        </div>
      </dialog>

      <DemoCaption>
        <InlineCode>useNativeDialog</InlineCode> bridges declarative React{" "}
        <InlineCode>open</InlineCode> state with imperative{" "}
        <InlineCode>dialog.showModal()</InlineCode> / <InlineCode>dialog.close()</InlineCode> and
        listens to native <InlineCode>cancel/close</InlineCode> events.
      </DemoCaption>
    </>
  );
}

export const Playground = definePlayground<UseNativeDialogPlaygroundProps>({
  component: "useNativeDialog",
  inspectorTitle: "Hook Parameters",
  controls: {
    initialOpen: {
      default: false,
      description: "Declarative modal visibility state",
    },
    title: {
      default: "HTML5 Native Dialog",
      description: "Modal header title string",
    },
  },
  snippet: (values) =>
    `import { useNativeDialog } from "@punctul/primitives/overlay";\nimport { useRef, useState } from "react";\n\nconst [open, setOpen] = useState(${values.initialOpen});\nconst dialogRef = useRef<HTMLDialogElement>(null);\n\n// Synchronizes open state with dialog.showModal() / dialog.close()\nuseNativeDialog(open, dialogRef, () => setOpen(false));\n\nreturn (\n  <dialog ref={dialogRef} className="shin-modal">\n    <div className="shin-modal-body">\n      <h2>${values.title}</h2>\n      <input data-autofocus placeholder="Auto-focused field" />\n      <button onClick={() => setOpen(false)}>Close</button>\n    </div>\n  </dialog>\n);`,
  render: (values) => (
    <NativeDialogDemo key={`${values.initialOpen}-${values.title}`} {...values} />
  ),
});
