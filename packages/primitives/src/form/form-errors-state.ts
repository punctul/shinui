import { useCallback, useState } from "react";

/**
 * Error, touched, and dirty state for `useForm`. Kept in one place so the submit
 * pipeline and field registration share the same updaters.
 */
export function useFormErrors() {
  const [errors, setErrorsState] = useState<Record<string, string>>({});
  const [touched, setTouchedState] = useState<Record<string, boolean>>({});
  const [dirty, setDirtyState] = useState<Record<string, boolean>>({});

  const setFieldError = useCallback((name: string, error: string) => {
    setErrorsState((prev) => {
      if (Object.hasOwn(prev, name) && prev[name] === error) return prev;
      return { ...prev, [name]: error };
    });
  }, []);

  const clearFieldError = useCallback((name: string) => {
    setErrorsState((prev) => {
      if (!Object.hasOwn(prev, name)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const setErrors = useCallback((newErrors: Record<string, string>) => {
    setErrorsState(newErrors);
  }, []);

  const markTouched = useCallback((name: string) => {
    setTouchedState((prev) =>
      Object.hasOwn(prev, name) && prev[name] ? prev : { ...prev, [name]: true },
    );
  }, []);

  const markDirty = useCallback((name: string) => {
    setDirtyState((prev) =>
      Object.hasOwn(prev, name) && prev[name] ? prev : { ...prev, [name]: true },
    );
  }, []);

  const resetFieldState = useCallback(() => {
    setErrorsState({});
    setTouchedState({});
    setDirtyState({});
  }, []);

  return {
    errors,
    touched,
    dirty,
    setErrorsState,
    setFieldError,
    clearFieldError,
    setErrors,
    markTouched,
    markDirty,
    resetFieldState,
  };
}
