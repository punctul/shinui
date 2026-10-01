import { useCallback, useId, useState } from "react";

export interface ModalMeta {
  /** ID for the dialog/content element. */
  contentId: string;
  /** ID for the title element. */
  titleId: string;
  /** ID for the description element. */
  descriptionId: string;
  /** Whether a Title is currently rendered. */
  hasTitle: boolean;
  /** Whether a Description is currently rendered. */
  hasDescription: boolean;
  setHasTitle: (value: boolean) => void;
  setHasDescription: (value: boolean) => void;
}

/**
 * Shared id + presence bookkeeping for modal-like components (Modal,
 * AlertDialog, CommandDialog). Generates stable `shin-<prefix>-*` ids and tracks
 * whether Title/Description are actually rendered so no dangling
 * `aria-labelledby`/`aria-describedby` IDREF is emitted.
 */
export function useModalMeta(prefix: string): ModalMeta {
  const baseId = useId();
  const contentId = `shin-${prefix}-${baseId}`;
  const titleId = `shin-${prefix}-title-${baseId}`;
  const descriptionId = `shin-${prefix}-description-${baseId}`;

  const [hasTitle, setHasTitleState] = useState(false);
  const [hasDescription, setHasDescriptionState] = useState(false);
  const setHasTitle = useCallback((value: boolean) => setHasTitleState(value), []);
  const setHasDescription = useCallback((value: boolean) => setHasDescriptionState(value), []);

  return {
    contentId,
    titleId,
    descriptionId,
    hasTitle,
    hasDescription,
    setHasTitle,
    setHasDescription,
  };
}
