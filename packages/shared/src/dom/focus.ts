/**
 * Safely retrieves the current active element, traversing shadow roots and SSR-safe.
 */
export function getActiveElement(doc?: Document | undefined): HTMLElement | null {
  const currentDoc = doc ?? (typeof document !== "undefined" ? document : undefined);
  if (!currentDoc) return null;

  let active = currentDoc.activeElement as HTMLElement | null;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement as HTMLElement | null;
  }
  return active;
}

const FOCUSABLE_SELECTOR = [
  "a[href]:not([tabindex='-1'])",
  "area[href]:not([tabindex='-1'])",
  "input:not([disabled]):not([tabindex='-1'])",
  "select:not([disabled]):not([tabindex='-1'])",
  "textarea:not([disabled]):not([tabindex='-1'])",
  "button:not([disabled]):not([tabindex='-1'])",
  "iframe:not([tabindex='-1'])",
  "[tabindex]:not([tabindex='-1'])",
  "[contentEditable=true]:not([tabindex='-1'])",
].join(",");

/**
 * Returns visible, focusable descendants of `container`, in DOM order.
 * Shared by focus traps and overlay initial-focus logic.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const activeElement = getActiveElement();
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      el.offsetWidth > 0 ||
      el.offsetHeight > 0 ||
      el.getClientRects().length > 0 ||
      el === activeElement,
  );
}
