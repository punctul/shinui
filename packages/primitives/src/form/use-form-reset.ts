import { observeWhenReady } from "@punctul/shared/dom";
import { type RefObject, useEffect, useRef } from "react";

function resolveFormOwner(node: HTMLElement | null): HTMLFormElement | null {
  if (!node) return null;
  const candidateForm = "form" in node ? (node as { form?: unknown }).form : null;
  return candidateForm &&
    typeof candidateForm === "object" &&
    "addEventListener" in candidateForm &&
    (candidateForm as { tagName?: string }).tagName === "FORM"
    ? (candidateForm as HTMLFormElement)
    : node.closest("form");
}

/**
 * Listens for the native `reset` event on the nearest enclosing `<form>` (or
 * associated `input.form`) so uncontrolled custom controls can restore their
 * initial `defaultValue` / `defaultChecked` state when a user resets the form.
 */
export function useFormReset(
  elementRef: RefObject<HTMLElement | null>,
  onReset: () => void,
  enabled = true,
): void {
  const onResetRef = useRef(onReset);
  const boundFormRef = useRef<HTMLFormElement | null>(null);
  const handleResetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onResetRef.current = onReset;
  });

  useEffect(() => {
    if (!enabled || typeof document === "undefined") return undefined;

    const handleReset = () => {
      onResetRef.current();
    };
    handleResetRef.current = handleReset;

    const bind = () => {
      const form = resolveFormOwner(elementRef.current);
      if (form === boundFormRef.current) return;
      boundFormRef.current?.removeEventListener("reset", handleReset);
      boundFormRef.current = form;
      boundFormRef.current?.addEventListener("reset", handleReset);
    };

    bind();
    const stopWaiting = observeWhenReady<boolean>(
      elementRef,
      () => true,
      () => {
        bind();
      },
      () => {},
    );

    return () => {
      stopWaiting();
      boundFormRef.current?.removeEventListener("reset", handleReset);
      boundFormRef.current = null;
      handleResetRef.current = null;
    };
  }, [elementRef, enabled]);

  // Fast-path synchronous bind for a ref that attaches or changes its owning
  // form on a later render without tearing down unchanged listeners.
  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;
    const handleReset = handleResetRef.current;
    if (!handleReset) return;
    const form = resolveFormOwner(elementRef.current);
    if (form === boundFormRef.current) return;
    boundFormRef.current?.removeEventListener("reset", handleReset);
    boundFormRef.current = form;
    form?.addEventListener("reset", handleReset);
  });
}
