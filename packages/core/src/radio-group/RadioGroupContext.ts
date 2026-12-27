import type { ShinColorProp } from "@punctul/tokens";
import { createContext, use } from "react";
import type { RadioGroupDensity } from "./types";

export interface RadioGroupContextValue {
  value?: string | undefined;
  onValueChange: (val: string) => void;
  name: string;
  disabled?: boolean;
  required?: boolean | undefined;
  density: RadioGroupDensity | undefined;
  color?: ShinColorProp | undefined;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export function useRadioGroupContext(): RadioGroupContextValue {
  const ctx = use(RadioGroupContext);
  if (!ctx) {
    throw new Error("ShinUI: RadioGroupItem must be used within a RadioGroup");
  }
  return ctx;
}
