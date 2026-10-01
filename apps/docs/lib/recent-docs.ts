export const RECENT_DOCS_STORAGE_KEY = "shinui-recent-docs";
export const MAX_RECENT_DOCS = 6;

/** Tolerates cleared, hand-edited, or older storage values. */
export function parseRecentDocs(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is string => typeof entry === "string")
      .slice(0, MAX_RECENT_DOCS);
  } catch {
    return [];
  }
}

export const RECENT_DOCS_STORAGE_OPTIONS = { deserializer: parseRecentDocs };

/**
 * Moves a visited docs path to the front of the recent list, de-duplicating
 * and capping it. Returns the same array when nothing changed so the storage
 * subscriber does not emit redundant writes on every render.
 */
export function addRecentDoc(previous: readonly string[], pathname: string): readonly string[] {
  if (previous[0] === pathname) return previous;
  return [pathname, ...previous.filter((entry) => entry !== pathname)].slice(0, MAX_RECENT_DOCS);
}
