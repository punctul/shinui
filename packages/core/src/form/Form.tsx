"use client";

import {
  collectConstraintErrors,
  collectFormErrors,
  createFormErrorStore,
  type FormErrorStore,
  getConstraintErrorMessage,
  readFormValues,
} from "@punctul/primitives/form";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useReducedMotion } from "@punctul/primitives/sensors";
import { mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type SubmitEvent,
  type SyntheticEvent,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { FormContext, type FormContextValue, resolveFormControlElement } from "./FormContext";
import type { FormProps } from "./types";

const PROGRAMMATIC_RESET = Symbol.for("shinui.form.programmaticReset");

function normalizeServerErrors(
  serverErrors: Record<string, string | string[]> | undefined,
): Record<string, string> {
  if (!serverErrors) return {};
  const out: Record<string, string> = {};
  for (const [key, val] of Object.entries(serverErrors)) {
    if (Array.isArray(val)) {
      if (val.length > 0 && typeof val[0] === "string") out[key] = val[0];
    } else if (typeof val === "string") {
      out[key] = val;
    }
  }
  return out;
}

/**
 * ShinUI Form Component.
 * Progressively enhanced form container with HTML5 balloon suppression,
 * React 19 Actions support, Standard Schema validation, and accessible context wiring.
 *
 * Errors live in an external store with per-field subscriptions, so changing one
 * field's error only re-renders that field rather than the whole form.
 */
export function Form({
  className,
  density,
  form: formInstance,
  schema,
  serverErrors,
  messages,
  onSubmit,
  onReset,
  scrollOnError = true,
  noValidate,
  action,
  children,
  id: providedId,
  ref,
  ...props
}: FormProps) {
  const generatedId = useId();
  const formId = providedId || `shin-form-${generatedId}`;
  const internalRef = useRef<HTMLFormElement | null>(null);
  const resettingRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const [isPendingAction, setIsPendingAction] = useState(false);
  const isSubmittingRef = useRef(false);

  // A function `action` is a React 19 Action we invoke ourselves after client
  // validation; only a non-empty string action is a native navigation target.
  const actionFn = typeof action === "function" ? action : undefined;
  const nativeAction = typeof action === "string" ? action : undefined;

  const errorStoreRef = useRef<FormErrorStore | null>(null);
  if (errorStoreRef.current === null) {
    errorStoreRef.current = createFormErrorStore();
  }
  const errorStore = errorStoreRef.current;

  // Mirror the useForm instance's errors and the serverErrors prop into the store.
  useIsomorphicLayoutEffect(() => {
    errorStore.setLayer("instance", formInstance?.errors ?? {});
  }, [errorStore, formInstance?.errors]);

  const normalizedServerErrors = useMemo(() => normalizeServerErrors(serverErrors), [serverErrors]);
  useIsomorphicLayoutEffect(() => {
    errorStore.setLayer("server", normalizedServerErrors);
  }, [errorStore, normalizedServerErrors]);

  const setFieldError = useCallback(
    (name: string, error: string) => {
      if (formInstance) {
        formInstance.setFieldError(name, error);
      } else {
        errorStore.setLocal(name, error);
      }
    },
    [errorStore, formInstance],
  );

  const clearFieldError = useCallback(
    (name: string) => {
      if (formInstance) {
        formInstance.clearFieldError(name);
      } else {
        errorStore.clearLocal(name);
      }
    },
    [errorStore, formInstance],
  );

  // Suppress ugly native browser tooltip bubbles and capture validation errors
  const handleInvalidCapture = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      // Prevent browser default validation balloon
      event.preventDefault();

      const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (target?.name) {
        const errorMsg = getConstraintErrorMessage(target, messages);
        setFieldError(target.name, errorMsg);
      }
    },
    [messages, setFieldError],
  );

  // Form submit handler with Standard Schema & HTML5 verification
  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      const formEl = internalRef.current;

      // We own client-side submission whenever a schema or `onSubmit` handler is
      // present, or when there is no native `action` to navigate to. Preventing
      // the default synchronously is required — calling it after an `await` is
      // too late and the browser would navigate away.
      // A function `action` is a React 19 Action and must run, so only a
      // non-empty string action is treated as a native navigation target.
      const hasNativeAction = Boolean(nativeAction && nativeAction.length > 0);
      const prevented = Boolean(schema || onSubmit || actionFn || !hasNativeAction || formInstance);
      if (prevented) {
        event.preventDefault();
      }

      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      try {
        // A useForm instance owns its own engine; delegate instead of validating
        // twice and merging two error stores.
        if (formInstance) {
          await formInstance.handleSubmit(async () => {
            if (onSubmit) await onSubmit(event);
            if (actionFn && formEl) await actionFn(new FormData(formEl));
          })(event);
          return;
        }

        if (!formEl) {
          if (onSubmit) {
            setIsPendingAction(true);
            try {
              await onSubmit(event);
            } finally {
              setIsPendingAction(false);
            }
          }
          return;
        }

        const values = readFormValues(formEl);

        // Stay synchronous when there is no async schema so the constraint path
        // (and error clearing) settles in the same tick.
        const { errors, firstInvalidName } = schema
          ? await collectFormErrors({
              values,
              fields: [],
              form: formEl,
              schema,
              messages,
            })
          : collectConstraintErrors({ fields: [], form: formEl, messages });

        if (Object.keys(errors).length > 0) {
          // Replace (not merge) so fixed fields stop showing stale errors.
          errorStore.replaceLocal(errors);

          if (scrollOnError && firstInvalidName) {
            const targetEl = resolveFormControlElement(
              formEl,
              firstInvalidName,
              `${formId}-${firstInvalidName}`,
            );
            if (targetEl) {
              targetEl.focus();
              targetEl.scrollIntoView?.({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "center",
              });
            }
          }
          return;
        }

        // Validation passed: clear any previously captured local errors.
        errorStore.replaceLocal({});

        if (onSubmit || actionFn) {
          setIsPendingAction(true);
          try {
            if (onSubmit) {
              await onSubmit(event);
            }
            // Invoke a React 19 function action ourselves (it was preventDefault-ed).
            if (actionFn && formEl) {
              await actionFn(new FormData(formEl));
            }
          } finally {
            setIsPendingAction(false);
          }
        } else if (hasNativeAction && formEl && prevented) {
          formEl.submit();
        }
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [
      actionFn,
      errorStore,
      formId,
      formInstance,
      messages,
      nativeAction,
      onSubmit,
      reducedMotion,
      schema,
      scrollOnError,
    ],
  );

  const pending = isPendingAction || Boolean(formInstance?.isSubmitting);

  const contextValue: FormContextValue = useMemo(
    () => ({
      formId,
      setFieldError,
      clearFieldError,
      formInstance,
      pending,
      getFieldError: errorStore.getError,
      subscribeField: errorStore.subscribeField,
      getErrors: errorStore.getSnapshot,
      subscribeErrors: errorStore.subscribeAll,
    }),
    [clearFieldError, errorStore, formId, formInstance, pending, setFieldError],
  );

  const mergedFormRef = useMemo(
    () => mergeRefs<HTMLFormElement>(internalRef, ref, formInstance?.formRef),
    [ref, formInstance?.formRef],
  );

  return (
    <FormContext value={contextValue}>
      <form
        ref={mergedFormRef}
        id={formId}
        action={nativeAction}
        onSubmit={handleSubmit}
        onReset={(event) => {
          if (resettingRef.current) return;
          errorStore.replaceLocal({});
          const isProgrammatic = Boolean(
            (
              event.currentTarget as HTMLFormElement & {
                [PROGRAMMATIC_RESET]?: boolean;
              }
            )[PROGRAMMATIC_RESET],
          );
          if (formInstance && !isProgrammatic) {
            // Let `useForm.reset()` perform the native reset so defaultValues
            // are applied after it and the reset event cannot recurse forever.
            event.preventDefault();
            resettingRef.current = true;
            try {
              formInstance.reset();
            } finally {
              resettingRef.current = false;
            }
          }
          onReset?.(event);
        }}
        onInvalidCapture={handleInvalidCapture}
        noValidate={noValidate ?? Boolean(schema || formInstance)}
        className={cn("shin-form", className)}
        data-density={density}
        {...props}
      >
        {children}
      </form>
    </FormContext>
  );
}
