"use client";

import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildPlaygroundUrl,
  decodePlaygroundValues,
  encodePlaygroundSearch,
  hasPlaygroundParams,
} from "@/lib/playground-url";
import { ColorControl } from "./controls/color-control";
import { InputControl } from "./controls/input-control";
import { SelectControl } from "./controls/select-control";
import { SliderControl } from "./controls/slider-control";
import { SlotControl } from "./controls/slot-control";
import { SwitchControl } from "./controls/switch-control";
import { getPresetIcon, getPresetIconName, PropControlRow } from "./PlaygroundControls";
import { PlaygroundErrorBoundary } from "./PlaygroundErrorBoundary";
import { PlaygroundLayout } from "./PlaygroundLayout";
import type { AutoPlaygroundProps, PropControlConfig } from "./types";

function generateJsxSnippet<T extends object>(
  componentName: string,
  schema: Record<string, PropControlConfig>,
  values: T,
  module?: string,
  imports: readonly string[] = [],
): string {
  const propsList: string[] = [];
  const usedIcons = new Set<string>();
  let childrenContent: string | null = null;
  const recordValues = values as Record<string, unknown>;

  for (const [key, config] of Object.entries(schema)) {
    const val = recordValues[key];
    const isDefault = val === config.defaultValue;

    if (config.codegen === false) {
      continue;
    }

    if (key === "children") {
      childrenContent = typeof val === "string" ? val : null;
      continue;
    }

    if (config.type === "boolean") {
      if (val === true && config.defaultValue !== true) {
        propsList.push(key);
      } else if (val === false && config.defaultValue === true) {
        propsList.push(`${key}={false}`);
      }
      continue;
    }

    if (config.type === "slot") {
      if (typeof val === "string" && val !== "none") {
        const icon = getPresetIconName(val);
        if (icon.length > 0) {
          usedIcons.add(icon);
          propsList.push(`${key}={<${icon} size={16} />}`);
        }
      }
      continue;
    }

    if (config.type === "number") {
      if (!isDefault) {
        propsList.push(`${key}={${val}}`);
      }
      continue;
    }

    if (config.type === "color") {
      if (typeof val === "string" && val.length > 0 && val !== "default" && val !== "none") {
        propsList.push(`${key}=${JSON.stringify(val)}`);
      }
      continue;
    }

    if (config.type === "string" || config.type === "select") {
      if (typeof val === "string" && val.length > 0 && !isDefault) {
        propsList.push(`${key}=${JSON.stringify(val)}`);
      }
    }
  }

  const importLines = [...imports];
  if (module) {
    importLines.unshift(`import { ${componentName} } from ${JSON.stringify(module)};`);
  }
  if (usedIcons.size > 0) {
    importLines.push(`import { ${[...usedIcons].join(", ")} } from "lucide-react";`);
  }
  const importLine = importLines.length > 0 ? `${importLines.join("\n")}\n\n` : "";
  const propsString = propsList.length > 0 ? ` ${propsList.join(" ")}` : "";

  if (childrenContent && childrenContent.trim().length > 0) {
    if (propsList.length > 2) {
      return `${importLine}<${componentName}\n  ${propsList.join("\n  ")}\n>\n  ${childrenContent}\n</${componentName}>`;
    }
    return `${importLine}<${componentName}${propsString}>\n  ${childrenContent}\n</${componentName}>`;
  }

  if (propsList.length > 2) {
    return `${importLine}<${componentName}\n  ${propsList.join("\n  ")}\n/>`;
  }
  return `${importLine}<${componentName}${propsString} />`;
}

export function AutoPlayground<T extends object>({
  componentName,
  inspectorTitle,
  schema,
  render,
  customCodeSnippet,
  module,
  imports,
}: AutoPlaygroundProps<T>) {
  const schemaEntries = useMemo(
    () => Object.entries(schema) as Array<[string, PropControlConfig]>,
    [schema],
  );
  const schemaRecord = useMemo(() => schema as Record<string, PropControlConfig>, [schema]);

  const initialValues = useMemo(() => {
    const defaults: Record<string, unknown> = {};

    for (const [key, conf] of schemaEntries) {
      defaults[key] = conf.defaultValue;
    }
    return defaults as T;
  }, [schemaEntries]);

  const [values, setValues] = useState<T>(initialValues);
  const [hydrated, setHydrated] = useState(false);

  // Apply shared links after hydration so server and client markup match.
  useEffect(() => {
    const search = window.location.search;
    if (hasPlaygroundParams(schemaRecord, search)) {
      setValues((prev) => decodePlaygroundValues(schemaRecord, prev, search));
    }
    setHydrated(true);
  }, [schemaRecord]);

  // Keep the address bar in sync without adding history entries or a server
  // round-trip. `hydrated` prevents the initial render from wiping shared params.
  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    const nextSearch = encodePlaygroundSearch(schemaRecord, values, url.search);
    if (nextSearch === url.search) return;
    url.search = nextSearch;
    window.history.replaceState(window.history.state, "", url);
  }, [hydrated, schemaRecord, values]);

  const handlePropChange = useCallback((key: keyof T, val: unknown) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  }, []);

  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    setValues(initialValues);
    setResetKey((prev) => prev + 1);
  };

  const recordValues = values as Record<string, unknown>;
  const fallbackSlotKey = schemaEntries.find(([_, conf]) => conf.type === "slot")?.[0];
  const activeSlotName = (recordValues.leftSlot ??
    recordValues.slot ??
    recordValues.rightSlot ??
    recordValues.icon ??
    (fallbackSlotKey ? recordValues[fallbackSlotKey] : undefined)) as string | undefined;
  const slotIcon = activeSlotName ? getPresetIcon(activeSlotName) : null;

  const codeSnippet = useMemo(
    () =>
      customCodeSnippet
        ? customCodeSnippet(values)
        : generateJsxSnippet(
            componentName,
            schema as Record<string, PropControlConfig>,
            values,
            module,
            imports,
          ),
    [componentName, schema, values, customCodeSnippet, module, imports],
  );

  const controls = useMemo(() => {
    const record = values as Record<string, unknown>;
    return (
      <>
        {schemaEntries.map(([key, config]) => {
          const val = record[key];

          return (
            <PropControlRow
              key={key}
              name={key}
              config={config}
              isDefault={Object.is(val, config.defaultValue)}
              onReset={() => handlePropChange(key as keyof T, config.defaultValue)}
            >
              {config.type === "select" &&
                (config.options.length <= 4 ? (
                  <ToggleGroup
                    type="single"
                    variant="soft"
                    indicator="sliding"
                    density="compact"
                    value={String(val)}
                    onValueChange={(next) => {
                      if (next) handlePropChange(key as keyof T, next);
                    }}
                    aria-label={key}
                  >
                    {config.options.map((option) => (
                      <ToggleGroupItem key={option} value={option}>
                        {option}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                ) : (
                  <SelectControl
                    options={config.options}
                    value={String(val)}
                    onChange={(next: string) => handlePropChange(key as keyof T, next)}
                    ariaLabel={key}
                  />
                ))}

              {config.type === "boolean" && (
                <SwitchControl
                  checked={Boolean(val)}
                  onChange={(next: boolean) => handlePropChange(key as keyof T, next)}
                  ariaLabel={key}
                />
              )}

              {config.type === "string" && (
                <InputControl
                  value={String(val ?? "")}
                  onChange={(next: string) => handlePropChange(key as keyof T, next)}
                  placeholder={config.placeholder}
                  ariaLabel={key}
                />
              )}

              {config.type === "number" && (
                <SliderControl
                  value={Number(val ?? 0)}
                  min={config.min}
                  max={config.max}
                  step={config.step}
                  onChange={(next: number) => handlePropChange(key as keyof T, next)}
                  ariaLabel={key}
                />
              )}

              {config.type === "color" && (
                <ColorControl
                  options={config.options}
                  value={String(val ?? config.defaultValue ?? "default")}
                  onChange={(next: string) => handlePropChange(key as keyof T, next)}
                  ariaLabel={key}
                />
              )}

              {config.type === "slot" && (
                <SlotControl
                  options={config.options}
                  value={String(val ?? "none")}
                  onChange={(next: string) => handlePropChange(key as keyof T, next)}
                  ariaLabel={key}
                />
              )}
            </PropControlRow>
          );
        })}
      </>
    );
  }, [schemaEntries, values, handlePropChange]);

  const preview = render(values, {
    slotIcon,
    getSlotIcon: (name: string) => getPresetIcon(name),
  });

  const getShareUrl = useCallback(
    () => buildPlaygroundUrl(schemaRecord, values, window.location.href),
    [schemaRecord, values],
  );

  return (
    <PlaygroundLayout
      componentName={componentName}
      inspectorTitle={inspectorTitle}
      propsCount={schemaEntries.length}
      preview={<PlaygroundErrorBoundary key={resetKey}>{preview}</PlaygroundErrorBoundary>}
      controls={controls}
      codeSnippet={codeSnippet}
      onReset={handleReset}
      getShareUrl={getShareUrl}
    />
  );
}
