/**
 * Encodes schema paths into DOM-id-safe strings (`a.b` → `shin-field-a_x2eb`).
 * Native ids must not contain separators that need CSS escaping (`.`/`[`/`]`),
 * so every unsafe code point is hex-escaped with an `_x` prefix.
 */
export function toFieldId(name: string, suffix = ""): string {
  const safe = name.replace(
    /[^a-zA-Z0-9_-]/g,
    (char) => `_x${char.codePointAt(0)?.toString(16) ?? "0"}`,
  );
  return `shin-field-${safe}${suffix}`;
}
