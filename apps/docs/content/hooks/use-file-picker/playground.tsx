"use client";

import { Button } from "@punctul/core/button";
import { InlineCode, Text } from "@punctul/core/typography";
import { useFilePicker } from "@punctul/primitives/form";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS } from "../demo-styles";

interface UseFilePickerPlaygroundProps {
  accept: string;
  multiple: boolean;
}

function FilePickerDemo({ accept, multiple }: UseFilePickerPlaygroundProps) {
  const picker = useFilePicker({ accept, multiple });
  const [files, setFiles] = useState<File[] | null | undefined>(undefined);

  return (
    <div className="flex flex-col items-start gap-sm">
      <Button
        variant="outline"
        disabled={picker.busy}
        onClick={async () => {
          setFiles(await picker.open());
        }}
      >
        {picker.busy ? "Choosing files…" : "Choose files"}
      </Button>
      <Text variant="caption">
        {files === undefined
          ? "No files selected."
          : files === null
            ? "Dialog cancelled."
            : files.map((file) => file.name).join(", ")}
      </Text>
      <div className={DEMO_CAPTION_CLASS}>
        <InlineCode>useFilePicker</InlineCode> creates a transient hidden input, so any button can
        open the native picker without extra markup.
      </div>
    </div>
  );
}

export const Playground = definePlayground<UseFilePickerPlaygroundProps>({
  component: "useFilePicker",
  module: "@punctul/primitives/form",
  inspectorTitle: "Hook Parameters",
  controls: {
    accept: {
      default: ".expro,.excalidraw",
      demo: true,
      description: "Comma-separated accept list",
    },
    multiple: {
      default: false,
    },
  },
  snippet: (values) => `const { open, busy } = useFilePicker({
  accept: "${values.accept}",${values.multiple ? "\n  multiple: true," : ""}
});

const files = await open();`,
  render: (values) => <FilePickerDemo {...values} />,
});
