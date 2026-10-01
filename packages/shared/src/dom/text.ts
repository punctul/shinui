/**
 * Extracts the concatenated text content of a React node tree. Used for
 * accessible names and typeahead matching without importing React.
 */
export function getNodeText(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join(" ");
  }
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: unknown } }).props;
    return getNodeText(props?.children);
  }
  return "";
}
