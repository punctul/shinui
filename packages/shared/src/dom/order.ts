/**
 * Compares two DOM nodes by document order.
 * Returns 0 when either node is missing, they are identical, or the platform
 * does not expose `Node` (SSR/test environments).
 */
export function compareDocumentOrder(
  a: Node | null | undefined,
  b: Node | null | undefined,
): number {
  if (!a || !b || a === b) return 0;
  if (typeof Node === "undefined") return 0;

  const position = a.compareDocumentPosition(b);
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}
