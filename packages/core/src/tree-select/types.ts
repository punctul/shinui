import type { NativeSelectProps } from "../select/types";

export interface TreeSelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
  children?: readonly TreeSelectOption[] | undefined;
}

export interface TreeSelectProps extends Omit<NativeSelectProps, "children"> {
  data: readonly TreeSelectOption[];
  indent?: string | undefined;
}
