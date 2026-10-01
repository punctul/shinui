import type { SyntheticEvent } from "react";

export interface ComposeEventHandlersOptions {
  checkForDefaultPrevented?: boolean | undefined;
}

/**
 * Composes two event handlers into a single handler.
 * If the original handler calls event.preventDefault(), ourHandler is skipped.
 */
export function composeEventHandlers<E extends SyntheticEvent | Event>(
  originalHandler?: ((event: E) => void) | undefined,
  ourHandler?: ((event: E) => void) | undefined,
  { checkForDefaultPrevented = true }: ComposeEventHandlersOptions = {},
): (event: E) => void {
  return (event: E) => {
    originalHandler?.(event);
    if (!checkForDefaultPrevented || !event.defaultPrevented) {
      ourHandler?.(event);
    }
  };
}
