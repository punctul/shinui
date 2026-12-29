"use client";

import { Card, CardContent } from "@punctul/core/card";
import { Input } from "@punctul/core/input";
import { InlineCode, Text } from "@punctul/core/typography";
import { useLocalStorage } from "@punctul/primitives/sensors";
import { definePlayground } from "@/components/playground/define-playground";
import { DemoCaption } from "../demo-ui";

interface UseLocalStoragePlaygroundProps {
  keyName: string;
  defaultValue: string;
}

// The key comes from the URL: keep the demo away from real site keys and non-string values.
function parseDemoString(raw: string): string {
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== "string") throw new Error("Expected string");
  return parsed;
}

function LocalStorageDemo({ keyName, defaultValue }: UseLocalStoragePlaygroundProps) {
  const safeKey = keyName.startsWith("shinui-demo-") ? keyName : `shinui-demo-${keyName}`;
  const [value, setValue] = useLocalStorage<string>(safeKey, defaultValue, {
    deserializer: parseDemoString,
  });

  return (
    <>
      <div className="w-full flex flex-col gap-sm">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Type to sync with localStorage..."
        />

        <Card density="compact">
          <CardContent className="flex items-center justify-between gap-sm">
            <Text as="span" variant="caption" color="muted" weight="medium">
              Stored Value:
            </Text>
            <Text
              as="span"
              variant="caption"
              color="primary"
              weight="semibold"
              truncate
              className="font-mono"
            >
              {value || "(empty)"}
            </Text>
          </CardContent>
        </Card>
      </div>

      <DemoCaption>
        Synchronizes across browser tabs via <InlineCode>useSyncExternalStore</InlineCode> with zero
        SSR hydration mismatch.
      </DemoCaption>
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
