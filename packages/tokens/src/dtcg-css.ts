/**
 * Extracts base `--shin-*` custom properties from top-level `:root` /
 * `:root, [data-theme="light"]` / `:root, [data-density="default"]` blocks in
 * `tokens.css`. Dark theme, compact/ultra density overrides, `@media` blocks, and scoped
 * `:where([data-color...])` channel bridges are intentionally excluded.
 */
export function extractBaseTokens(css: string): Record<string, string> {
  const variables: Record<string, string> = {};
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");

  let index = 0;
  while (index < stripped.length) {
    const open = stripped.indexOf("{", index);
    if (open === -1) break;

    const selector = stripped.slice(index, open).replace(/\s+/g, " ").trim();
    let depth = 1;
    let cursor = open + 1;
    while (cursor < stripped.length && depth > 0) {
      const char = stripped[cursor];
      if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
      cursor += 1;
    }

    const isBaseRoot =
      selector === ":root" ||
      selector === ':root, [data-theme="light"]' ||
      selector === '[data-theme="light"], :root' ||
      selector === ':root, [data-density="default"]';

    if (isBaseRoot) {
      const body = stripped.slice(open + 1, cursor - 1);
      for (const match of body.matchAll(/(--shin-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
        const name = match[1];
        const value = match[2];
        if (name && value && !Object.hasOwn(variables, name)) {
          variables[name] = value.trim();
        }
      }
    }

    index = cursor;
  }

  return variables;
}
