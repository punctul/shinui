import { useCallback, useState } from "react";

/**
 * Ergonomic boolean state toggling hook.
 * Returns `[value, toggle, setValue]` where `toggle` optionally accepts a forced value.
 */
export function useToggle(
  defaultValue: boolean | (() => boolean) = false,
): [boolean, (forceValue?: boolean | unknown) => void, (value: boolean) => void] {
  const [value, setValue] = useState<boolean>(defaultValue);

  const toggle = useCallback((forceValue?: boolean | unknown) => {
    if (typeof forceValue === "boolean") {
      setValue(forceValue);
    } else {
      setValue((current) => !current);
    }
  }, []);

  return [value, toggle, setValue];
}
