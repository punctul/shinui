const ASCII_ONLY = /^[\t\n\r\u0020-\u007e]*$/;
const LATIN_COMBINING_MARKS = /[\u0300-\u036f]/g;

/**
 * Folds text for case- and accent-insensitive matching, so `da nang` finds `Đà Nẵng`.
 * Apply it to both the query and the candidate. Only combining diacritics are removed:
 * marks that carry meaning in other scripts (Thai, Devanagari, …) are kept.
 */
export function normalizeSearchText(text: string): string {
  const lower = text.toLowerCase();
  if (ASCII_ONLY.test(lower)) return lower;
  // Recompose at the end so decomposed Hangul and kana keep matching whole syllables.
  return lower
    .normalize("NFD")
    .replace(LATIN_COMBINING_MARKS, "")
    .replaceAll("đ", "d")
    .normalize("NFC");
}
