"use client";

import { Input } from "@punctul/core/input";
import { InlineCode } from "@punctul/core/typography";
import { useLocalStorage } from "@punctul/primitives/sensors";
import { definePlayground } from "@/components/playground/define-playground";
import { DEMO_CAPTION_CLASS, DEMO_READOUT_ROW_CLASS } from "../demo-styles";

interface UseLocalStoragePlaygroundProps {
  keyName: string;
  defaultValue: string;
}

function LocalStorageDemo({ keyName, defaultValue }: UseLocalStoragePlaygroundProps) {
  const [value, setValue] = useLocalStorage<string>(keyName, defaultValue);

  return (
    <>
      <div className="w-full flex flex-col gap-sm">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Type to sync with localStorage..."
        />

        <div className={DEMO_READOUT_ROW_CLASS}>
          <span className="text-foreground-muted font-sans font-medium">Stored Value:</span>
          <strong className="text-primary truncate">{value || "(empty)"}</strong>
        </div>
      </div>

      <div className={DEMO_CAPTION_CLASS}>
        Synchronizes across browser tabs via <InlineCode>useSyncExternalStore</InlineCode> with zero
        SSR hydration mismatch.
      </div>
    </>
  );
}

export const Playground = definePlayground<UseLocalStoragePlaygroundProps>({
  component: "useLocalStorage",
  inspectorTitle: "Hook Parameters",
  controls: {
    keyName: {
      default: "shinui-demo-name",
      description: "Key under which state is saved in localStorage",
    },
    defaultValue: {
      default: "ShinUI Explorer",
      description: "Fallback initial value before storage entry exists",
    },
  },
  snippet: (values) =>
    `import { useLocalStorage } from "@punctul/primitives/sensors";\n\nconst [value, setValue, removeValue] = useLocalStorage(\n  "${values.keyName}",\n  "${values.defaultValue}",\n);\n\n// Updates sync across browser tabs\nsetValue("New updated string");`,
  render: (values) => (
    <LocalStorageDemo key={`${values.keyName}-${values.defaultValue}`} {...values} />
  ),
});
