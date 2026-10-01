/**
 * Standard keyboard event key values.
 */
export const KEYS = {
  Escape: "Escape",
  Enter: "Enter",
  Space: " ",
  Tab: "Tab",
  ArrowUp: "ArrowUp",
  ArrowDown: "ArrowDown",
  ArrowLeft: "ArrowLeft",
  ArrowRight: "ArrowRight",
  Home: "Home",
  End: "End",
  PageUp: "PageUp",
  PageDown: "PageDown",
  Backspace: "Backspace",
  Delete: "Delete",
  F10: "F10",
  ContextMenu: "ContextMenu",
} as const;

export type KeyValue = (typeof KEYS)[keyof typeof KEYS];
