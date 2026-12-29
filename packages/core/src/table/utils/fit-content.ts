/**
 * Content-width measurement for the double-click "auto-fit" resize gesture.
 *
 * Measurement runs through a single cached 2D canvas context (zero runtime
 * dependencies) instead of cloning cells into the document: each cell's text is
 * measured with its own computed font, so mixed font sizes/densities stay
 * accurate. Returns `null` when measurement is impossible (no canvas support,
 * detached column) so the caller falls back to the declared width.
 */

/** Seam for tests: measures `text` rendered with the CSS `font` shorthand. */
type TextMeasurer = (text: string, font: string) => number;

/**
 * Cached per-document measurer. One canvas context is created on first use;
 * the font string is only re-applied when it changes, since cells are measured
 * in document order and usually share one computed font.
 */
let cached: { document: Document; context: CanvasRenderingContext2D; font: string } | null = null;

function canvasMeasurer(document: Document): TextMeasurer | null {
  if (cached && cached.document === document) {
    const entry = cached;
    return (text, font) => {
      if (entry.font !== font) {
        entry.context.font = font;
        entry.font = font;
      }
      return entry.context.measureText(text).width;
    };
  }
  try {
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return null;
    const entry = { document, context, font: "" };
    cached = entry;
    return (text, font) => {
      if (entry.font !== font) {
        entry.context.font = font;
        entry.font = font;
      }
      return entry.context.measureText(text).width;
    };
  } catch {
    return null;
  }
}

/** Composes the CSS `font` shorthand from longhands (`style.font` can be empty). */
function composeFont(style: CSSStyleDeclaration): string {
  return `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
}

function horizontalPadding(style: CSSStyleDeclaration): number {
  return (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
}

/** Cell text with decorative children (sort glyph, resizer) removed. */
function cellText(cell: HTMLElement): string {
  if (cell.tagName !== "TH") return cell.textContent ?? "";
  const clone = cell.cloneNode(true) as HTMLElement;
  for (const icon of clone.querySelectorAll(".shin-table-sort-icon")) {
    icon.remove();
  }
  for (const resizer of clone.querySelectorAll(".shin-table-resizer")) {
    resizer.remove();
  }
  return clone.textContent ?? "";
}

/**
 * Widest content width (px) across the column at `head`'s cell index, including
 * each cell's horizontal padding. Header cells are measured without their sort
 * glyph. Returns null when the column cannot be measured (detached head, no
 * canvas) — callers should then fall back to the declared width.
 *
 * Note: virtualized tables only render the windowed rows, so auto-fit measures
 * the visible content there; that is the accepted trade-off shared with
 * DOM-measuring grids.
 */
export function measureColumnFitWidth(
  head: HTMLElement | null,
  measure?: TextMeasurer | null,
): number | null {
  const table = head?.closest?.("table");
  const index = (head as HTMLTableCellElement | null)?.cellIndex;
  if (!table || index === undefined || index < 0) return null;
  const document = table.ownerDocument;
  if (!document) return null;

  const resolved = measure ?? canvasMeasurer(document);
  if (!resolved) return null;

  let widest = 0;
  const rows = table.rows;
  for (let i = 0; i < rows.length; i++) {
    const cell = rows[i]?.cells[index];
    if (!cell || cell.colSpan > 1) continue;
    const text = cellText(cell).trim();
    if (!text) continue;
    const style = document.defaultView?.getComputedStyle(cell);
    if (!style) return null;
    const width = resolved(text, composeFont(style)) + horizontalPadding(style);
    if (width > widest) widest = width;
  }
  return widest > 0 ? widest : null;
}
