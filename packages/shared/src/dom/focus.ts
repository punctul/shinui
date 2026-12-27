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
  "a[href]",
  "area[href]",
  "details > summary:first-of-type",
  "input:not(:disabled)",
  "select:not(:disabled)",
  "textarea:not(:disabled)",
  "button:not(:disabled)",
  "iframe",
  "[tabindex]",
  "[contenteditable]:not([contenteditable='false'])",
].join(",");

function isDisabledByFieldset(el: HTMLElement): boolean {
  if (!/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(el.tagName)) return false;
  const fieldset = el.closest("fieldset[disabled]");
  if (!fieldset) return false;
  const firstLegend = fieldset.querySelector(":scope > legend");
  return !firstLegend?.contains(el);
}

function isNativeSummary(el: HTMLElement): boolean {
  if (el.tagName !== "SUMMARY") return false;
  const parent = el.parentElement;
  if (parent?.tagName !== "DETAILS") return false;
  return parent.querySelector(":scope > summary") === el;
}

/**
 * Returns visible, focusable descendants of `container`, in DOM order.
 * Shared by focus traps and overlay initial-focus logic.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const doc = container.ownerDocument;
  const activeElement = getActiveElement(doc);
  const view = doc?.defaultView;
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
    if (el.closest("[inert]") || isDisabledByFieldset(el)) return false;
    const editable =
      el.hasAttribute("contenteditable") &&
      el.getAttribute("contenteditable")?.toLowerCase() !== "false";
    const nativeSummary = isNativeSummary(el) && !el.hasAttribute("tabindex");
    const tabbable =
      el.tabIndex >= 0 || nativeSummary || (editable && !el.hasAttribute("tabindex"));
    if (!tabbable) return false;
    if (view && typeof view.getComputedStyle === "function") {
      try {
        if (view.getComputedStyle(el).visibility === "hidden") return false;
      } catch {
        // Ignore non-standard DOM shims that throw on getComputedStyle.
      }
    }
    return (
      el.offsetWidth > 0 ||
      el.offsetHeight > 0 ||
      el.getClientRects().length > 0 ||
      el === activeElement
    );
  });
}
