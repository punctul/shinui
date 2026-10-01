import type { ReactNode } from "react";

interface PropConfigBase {
  description?: string | undefined;
  /** When false, the prop is rendered in the inspector but excluded from the generated code snippet. */
  codegen?: boolean | undefined;
  /**
   * Marks a playground-local control whose options/default intentionally differ
   * from the documented prop (demo showcase values, synthetic options like
   * "none"). Skips doc cross-validation for this control. Build-time only.
   */
  demo?: boolean | undefined;
}

interface SelectPropConfig extends PropConfigBase {
  type: "select";
  options: readonly string[] | string[];
  defaultValue: string;
}

interface BooleanPropConfig extends PropConfigBase {
  type: "boolean";
  defaultValue: boolean;
}

interface StringPropConfig extends PropConfigBase {
  type: "string";
  defaultValue: string;
  placeholder?: string | undefined;
}

interface NumberPropConfig extends PropConfigBase {
  type: "number";
  defaultValue: number;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}

interface SlotPropConfig extends PropConfigBase {
  type: "slot";
  options?: readonly string[] | string[] | undefined;
  defaultValue: string;
}

interface ColorPropConfig extends PropConfigBase {
  type: "color";
  options?: readonly string[] | string[] | undefined;
  defaultValue?: string | undefined;
}

export type PropControlConfig =
  | SelectPropConfig
  | BooleanPropConfig
  | StringPropConfig
  | NumberPropConfig
  | SlotPropConfig
  | ColorPropConfig;

export type PropSchema<T extends object> = {
  [K in keyof T]: PropControlConfig;
};

interface BooleanControlDefinition extends PropConfigBase {
  default: boolean;
}

interface NumberControlDefinition extends PropConfigBase {
  default: number;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
}

interface StringControlDefinition extends PropConfigBase {
  default: string;
  placeholder?: string | undefined;
}

interface SelectControlDefinition extends PropConfigBase {
  options: readonly string[] | string[];
  default: string;
}

interface SlotControlDefinition extends PropConfigBase {
  kind: "slot";
  options?: readonly string[] | string[] | undefined;
  default: string;
}

interface ColorControlDefinition extends PropConfigBase {
  kind: "color";
  options?: readonly string[] | string[] | undefined;
  default?: string | undefined;
}

export type ControlDefinition =
  | BooleanControlDefinition
  | NumberControlDefinition
  | StringControlDefinition
  | SelectControlDefinition
  | SlotControlDefinition
  | ColorControlDefinition;

export interface PlaygroundDefinition<T extends object> {
  /** Public component/hook name, e.g. `Button` or `useCounter`. */
  component: string;
  /** Import specifier used by the auto-generated snippet. */
  module?: string | undefined;
  /** Extra import lines emitted before the generated snippet. */
  imports?: readonly string[] | undefined;
  inspectorTitle?: string | undefined;
  controls: { [K in keyof T]: ControlDefinition };
  render: (values: T, helpers: AutoPlaygroundRenderHelpers) => ReactNode;
  /** Full custom snippet. When omitted, a JSX snippet is generated from the controls. */
  snippet?: ((values: T) => string) | undefined;
}

interface AutoPlaygroundRenderHelpers {
  slotIcon: ReactNode;
  getSlotIcon: (name: string) => ReactNode;
}

export interface AutoPlaygroundProps<T extends object> {
  componentName: string;
  inspectorTitle?: string | undefined;
  schema: PropSchema<T>;
  render: (props: T, helpers: AutoPlaygroundRenderHelpers) => ReactNode;
  customCodeSnippet?: ((values: T) => string) | undefined;
  /** Import specifier used by the auto-generated snippet, e.g. `@punctul/core/button`. */
  module?: string | undefined;
  /** Extra import lines emitted before the generated snippet. */
  imports?: readonly string[] | undefined;
}
