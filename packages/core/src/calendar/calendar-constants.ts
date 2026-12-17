export const CALENDAR_LEVEL_COLUMNS = 3;
export const CALENDAR_YEARS_PER_PAGE = 12;

/**
 * Resolves effective direction from the nearest `[dir]` ancestor before
 * falling back to computed styles (happy-dom ignores `dir` in getComputedStyle).
 */
export function isRtlElement(element: HTMLElement): boolean {
  const dir = element.closest("[dir]")?.getAttribute("dir")?.toLowerCase();
  if (dir === "rtl") return true;
  if (dir === "ltr") return false;
  return typeof getComputedStyle === "function" && getComputedStyle(element).direction === "rtl";
}
