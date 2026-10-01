import { useCallback, useRef, useState } from "react";

export interface UseControllableStateProps<T> {
  /** The controlled value */
  value?: T | undefined;
  /** Default value for uncontrolled state */
  defaultValue?: T | (() => T) | undefined;
  /** Callback fired when value changes */
  onChange?: ((value: T) => void) | undefined;
  /**
   * Explicitly mark the component as controlled. Required when `undefined` is
   * a valid controlled value (e.g. "no selection"), because the hook cannot
   * distinguish `value={undefined}` from an omitted `value` prop.
   */
  isControlled?: boolean | undefined;
}

/**
 * Manages dual controlled and uncontrolled state seamlessly.
 * Follows React 19 state synchronization standards without hydration mismatch.
 */
export function useControllableState<T>({
  value: controlledValue,
  defaultValue,
  onChange,
  isControlled: controlledProp,
}: UseControllableStateProps<T>): readonly [T, (next: T | ((prev: T) => T)) => void] {
  // Once a component has received a defined controlled value, keep treating a
  // later `undefined` as a real controlled value instead of silently falling
  // back to uncontrolled state. This is what makes clearing a controlled
  // DatePicker/Select (`value` -> undefined) actually clear the UI.
  const wasControlledRef = useRef(controlledValue !== undefined || controlledProp === true);
  if (controlledValue !== undefined) {
    wasControlledRef.current = true;
  }

  const isControlled =
    controlledProp ?? (controlledValue !== undefined || wasControlledRef.current);

  // Track the previous mode so the development warning fires only on genuine
  // controlled <-> uncontrolled transitions instead of every render.
  const isControlledRef = useRef(isControlled);
  if (
    typeof process !== "undefined" &&
    process.env?.NODE_ENV !== "production" &&
    isControlledRef.current !== isControlled
  ) {
    console.warn(
      "[ShinUI] A component is switching between controlled and uncontrolled mode. " +
        "This can cause unexpected behavior. Ensure `value` prop is either always defined or always undefined.",
    );
    isControlledRef.current = isControlled;
  }

  const [uncontrolledValue, setUncontrolledValue] = useState<T>(() => {
    if (defaultValue !== undefined) {
      return typeof defaultValue === "function" ? (defaultValue as () => T)() : defaultValue;
    }
    return controlledValue as T;
  });

  const value = isControlled ? (controlledValue as T) : uncontrolledValue;

  // Latest-value ref: same-tick functional updates compose against the queued
  // value instead of a stale render value, and the setter stays referentially
  // stable across renders.
  const latestValueRef = useRef(value);
  latestValueRef.current = value;
  const isControlledLatestRef = useRef(isControlled);
  isControlledLatestRef.current = isControlled;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback((next: T | ((prev: T) => T)) => {
    const prev = latestValueRef.current;
    const nextValue = typeof next === "function" ? (next as (prev: T) => T)(prev) : next;

    if (Object.is(prev, nextValue)) return;

    if (!isControlledLatestRef.current) {
      latestValueRef.current = nextValue;
      setUncontrolledValue(nextValue);
    }
    onChangeRef.current?.(nextValue);
  }, []);

  return [value, setValue] as const;
}
