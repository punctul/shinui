/**
 * Whether an element resolves to right-to-left direction. SSR-safe: returns
 * false when `getComputedStyle` is unavailable (no DOM).
 */
export function isRtlElement(element: Element | null | undefined): boolean {
  if (!element || typeof getComputedStyle !== "function") return false;
  try {
    if (getComputedStyle(element).direction === "rtl") return true;
  } catch {
    return false;
  }
  // Some DOM test shims do not map HTML `dir` into computed style.
  if (typeof element.closest !== "function") return false;
  const dirHost = element.closest("[dir]");
  if (dirHost?.getAttribute("dir")?.toLowerCase() !== "rtl") return false;
  try {
    // If the browser already reflects `[dir="rtl"]` in computed style, a
    // non-"rtl" child is an intentional CSS `direction: ltr` override.
    if (getComputedStyle(dirHost).direction === "rtl") return false;
  } catch {
    return false;
  }
  return !element.closest('[style*="direction"]');
}
