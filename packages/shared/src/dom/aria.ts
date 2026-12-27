/**
 * Joins element ids for `aria-describedby` / `aria-labelledby`, dropping empty
 * entries and returning undefined when no id remains.
 */
export function describedBy(...ids: Array<string | null | undefined>): string | undefined {
  const joined = ids
    .map((id) => id?.trim())
    .filter((id): id is string => Boolean(id))
    .join(" ");
  return joined.length > 0 ? joined : undefined;
}
