"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Input } from "@punctul/core/input";
import { useFormReset } from "@punctul/primitives/form";
import { useRef, useState } from "react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_ROW_CLASS } from "../demo-styles";
import { DemoCaption } from "../demo-ui";

function FormResetDemo() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [resets, setResets] = useState(0);

  useFormReset(inputRef, () => {
    setResets((count) => count + 1);
  });

  return (
    <form className="flex flex-col gap-md">
      <div className={DEMO_ROW_CLASS}>
        <Eyebrow>Reset Events</Eyebrow>
        <Badge variant="soft" color="primary">
          {resets}
        </Badge>
      </div>
      <Input ref={inputRef} label="Display name" defaultValue="Ada Lovelace" density="compact" />
      <div className="flex gap-sm">
        <Button type="reset" variant="outline" density="compact">
          Reset form
        </Button>
      </div>
      <DemoCaption>
        Edit the field and click Reset form to trigger the native form reset listener.
      </DemoCaption>
    </form>
  );
}

export const Playground = definePlayground<Record<string, never>>({
  component: "useFormReset",
  inspectorTitle: "Hook Telemetry",
  controls: {},
  snippet: () =>
    `import { useFormReset } from "@punctul/primitives/form";\nimport { useRef, useState } from "react";\n\nconst inputRef = useRef<HTMLInputElement | null>(null);\nconst [value, setValue] = useState("default");\n\nuseFormReset(inputRef, () => setValue("default"));`,
  render: () => <FormResetDemo />,
});
