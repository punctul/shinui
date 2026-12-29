/** Fallback column width used when a column declares none. */
export const DEFAULT_COLUMN_WIDTH = 150;

export type TableAlign = "start" | "center" | "end";

/**
 * Logical column alignment. Legacy physical `left`/`right` values map onto
 * `start`/`end` so RTL layouts mirror correctly.
 */
export function resolveTableAlign(
  align: TableAlign | "left" | "right" | undefined,
): TableAlign | undefined {
  if (align === "left") return "start";
  if (align === "right") return "end";
  return align;
}
