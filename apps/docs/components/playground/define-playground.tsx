import type { ComponentType } from "react";
import { AutoPlayground } from "./AutoPlayground";
import type {
  ControlDefinition,
  PlaygroundDefinition,
  PropControlConfig,
  PropSchema,
} from "./types";

function toControlConfig(control: ControlDefinition): PropControlConfig {
  const base = {
    description: control.description,
    codegen: control.codegen,
  };

  if ("kind" in control && control.kind === "slot") {
    return {
      type: "slot",
      options: control.options,
      defaultValue: control.default,
      ...base,
    };
  }

  if ("kind" in control && control.kind === "color") {
    return {
      type: "color",
      options: control.options,
      defaultValue: control.default ?? "default",
      ...base,
    };
  }

  if ("options" in control) {
    return {
      type: "select",
      options: control.options,
      defaultValue: control.default,
      ...base,
    };
  }

  if (typeof control.default === "boolean") {
    return { type: "boolean", defaultValue: control.default, ...base };
  }

  if (typeof control.default === "number") {
    return {
      type: "number",
      defaultValue: control.default,
      min: control.min,
      max: control.max,
      step: control.step,
      ...base,
    };
  }

  return {
    type: "string",
    defaultValue: control.default,
    placeholder: control.placeholder,
    ...base,
  };
}

function buildSchema<T extends object>(
  controls: { [K in keyof T]: ControlDefinition },
): PropSchema<T> {
  const schema: Record<string, PropControlConfig> = {};
  for (const [key, control] of Object.entries(controls) as Array<[string, ControlDefinition]>) {
    schema[key] = toControlConfig(control);
  }
  return schema as PropSchema<T>;
}

/**
 * A playground component with build-time metadata. The raw `controls` map is
 * read by `scripts/build-content-registry.ts` to cross-validate every control
 * against the documented prop types/defaults — drift fails the build.
 */
export type PlaygroundComponent = ComponentType & {
  controls?: Readonly<Record<string, ControlDefinition>>;
};

/**
 * Declarative playground factory.
 *
 * Controls infer their widget from the default value (`boolean` → switch,
 * `number` → slider, `number[]` options → select) with `kind` reserved for the
 * slot/color pickers. The returned component can be exported directly as the
 * content module's `Playground`.
 */
export function definePlayground<T extends object>(
  definition: PlaygroundDefinition<T>,
): PlaygroundComponent {
  const schema = buildSchema<T>(definition.controls);

  function PlaygroundComponent() {
    return (
      <AutoPlayground<T>
        componentName={definition.component}
        inspectorTitle={definition.inspectorTitle}
        schema={schema}
        render={definition.render}
        customCodeSnippet={definition.snippet}
        module={definition.module}
        imports={definition.imports}
      />
    );
  }

  PlaygroundComponent.displayName = `${definition.component}Playground`;
  PlaygroundComponent.controls = definition.controls;
  return PlaygroundComponent;
}
