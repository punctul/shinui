/**
 * ShinUI Micro Token Highlighter
 * Ultra-lightweight (< 1.2 KB), zero-dependency, regex-based syntax tokenizer.
 * Runs seamlessly on Server (RSC) and Client with zero performance overhead.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "switch",
  "case",
  "break",
  "for",
  "while",
  "do",
  "try",
  "catch",
  "finally",
  "throw",
  "class",
  "extends",
  "new",
  "this",
  "typeof",
  "instanceof",
  "async",
  "await",
  "yield",
  "interface",
  "type",
  "enum",
  "implements",
  "public",
  "private",
  "protected",
  "readonly",
  "as",
  "satisfies",
  "select",
  "from",
  "where",
  "insert",
  "update",
  "delete",
  "def",
  "self",
  "in",
  "of",
  "void",
  "any",
  "never",
]);

const LITERALS = new Set(["true", "false", "null", "undefined"]);

const TOKEN_RE =
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|^\s*#[^\n]*)|(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(?<number>\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b)|(?<ident>\b[a-zA-Z_$][a-zA-Z0-9_$]*\b)/g;

/**
 * Tokenizes a single line of code into safe syntax-highlighted HTML.
 */
export function highlightLine(line: string): string {
  if (!line) return "&nbsp;";

  let out = "";
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;

  for (const match of line.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      out += escapeHtml(line.slice(lastIndex, start));
    }

    const token = match[0];
    const groups = match.groups;

    if (groups?.comment !== undefined) {
      out += `<span class="shin-token-comment">${escapeHtml(token)}</span>`;
    } else if (groups?.string !== undefined) {
      out += `<span class="shin-token-string">${escapeHtml(token)}</span>`;
    } else if (groups?.number !== undefined) {
      out += `<span class="shin-token-number">${escapeHtml(token)}</span>`;
    } else if (groups?.ident !== undefined) {
      const escaped = escapeHtml(token);
      if (KEYWORDS.has(token)) {
        out += `<span class="shin-token-keyword">${escaped}</span>`;
      } else if (LITERALS.has(token)) {
        out += `<span class="shin-token-literal">${escaped}</span>`;
      } else if (/^\s*\(/.test(line.slice(start + token.length))) {
        out += `<span class="shin-token-fn">${escaped}</span>`;
      } else {
        out += escaped;
      }
    }

    lastIndex = start + token.length;
  }

  if (lastIndex < line.length) {
    out += escapeHtml(line.slice(lastIndex));
  }

  return out;
}

/**
 * Splits raw code into an array of highlighted HTML line strings.
 * Results are memoized in a small bounded LRU-ish cache so repeated renders of
 * the same snippet (docs, client wrappers) skip the regex passes entirely.
 */
const HIGHLIGHT_CACHE_LIMIT = 100;
const highlightCache = new Map<string, string[]>();

export function highlightCode(code: string): string[] {
  const cached = highlightCache.get(code);
  if (cached) return cached;

  const result = code
    .trimEnd()
    .split("\n")
    .map((line) => highlightLine(line));

  if (highlightCache.size >= HIGHLIGHT_CACHE_LIMIT) {
    const oldest = highlightCache.keys().next().value;
    if (oldest !== undefined) highlightCache.delete(oldest);
  }
  highlightCache.set(code, result);
  return result;
}
