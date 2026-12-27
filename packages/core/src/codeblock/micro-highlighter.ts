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
  /(?<comment>\/\/[^\n]*|\/\*|^\s*#[^\n]*)|(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(?<template>`(?:\\.|[^`\\])*\\?)|(?<number>\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b)|(?<ident>\b[a-zA-Z_$][a-zA-Z0-9_$]*\b)/g;

interface HighlightState {
  inBlockComment: boolean;
  inTemplate: boolean;
}

function findTemplateClose(line: string, start: number): number {
  for (let index = start; index < line.length; index++) {
    const ch = line.charCodeAt(index);
    if (ch === 92) index += 1;
    else if (ch === 96) return index;
  }
  return -1;
}

function isFollowedByParen(line: string, index: number): boolean {
  let cursor = index;
  while (cursor < line.length) {
    const ch = line.charCodeAt(cursor);
    if (ch !== 32 && ch !== 9) return ch === 40;
    cursor += 1;
  }
  return false;
}

function highlightLineWithState(line: string, state: HighlightState): string {
  if (!line) return "&nbsp;";

  let out = "";
  let lastIndex = 0;

  if (state.inTemplate) {
    const closeIdx = findTemplateClose(line, 0);
    if (closeIdx === -1) {
      return `<span class="shin-token-string">${escapeHtml(line)}</span>`;
    }
    const end = closeIdx + 1;
    out += `<span class="shin-token-string">${escapeHtml(line.slice(0, end))}</span>`;
    lastIndex = end;
    state.inTemplate = false;
  }

  if (state.inBlockComment) {
    const closeIdx = line.indexOf("*/");
    if (closeIdx === -1) {
      return `<span class="shin-token-comment">${escapeHtml(line)}</span>`;
    }
    const end = closeIdx + 2;
    out += `<span class="shin-token-comment">${escapeHtml(line.slice(0, end))}</span>`;
    lastIndex = end;
    state.inBlockComment = false;
  }

  TOKEN_RE.lastIndex = lastIndex;

  for (;;) {
    const match = TOKEN_RE.exec(line);
    if (!match) break;
    const start = match.index;
    if (start > lastIndex) {
      out += escapeHtml(line.slice(lastIndex, start));
    }

    const token = match[0];
    const groups = match.groups;

    if (groups?.comment !== undefined) {
      if (token === "/*") {
        const closeIdx = line.indexOf("*/", start + 2);
        if (closeIdx === -1) {
          out += `<span class="shin-token-comment">${escapeHtml(line.slice(start))}</span>`;
          state.inBlockComment = true;
          return out;
        }
        const end = closeIdx + 2;
        out += `<span class="shin-token-comment">${escapeHtml(line.slice(start, end))}</span>`;
        lastIndex = end;
        TOKEN_RE.lastIndex = end;
        continue;
      }
      out += `<span class="shin-token-comment">${escapeHtml(token)}</span>`;
    } else if (groups?.string !== undefined) {
      out += `<span class="shin-token-string">${escapeHtml(token)}</span>`;
    } else if (groups?.template !== undefined) {
      out += `<span class="shin-token-string">${escapeHtml(token)}</span>`;
      state.inTemplate = true;
    } else if (groups?.number !== undefined) {
      out += `<span class="shin-token-number">${escapeHtml(token)}</span>`;
    } else if (groups?.ident !== undefined) {
      const escaped = escapeHtml(token);
      if (KEYWORDS.has(token)) {
        out += `<span class="shin-token-keyword">${escaped}</span>`;
      } else if (LITERALS.has(token)) {
        out += `<span class="shin-token-literal">${escaped}</span>`;
      } else if (isFollowedByParen(line, start + token.length)) {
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
 * Tokenizes a single line of code into safe syntax-highlighted HTML.
 */
export function highlightLine(line: string): string {
  return highlightLineWithState(line, { inBlockComment: false, inTemplate: false });
}

/**
 * Splits raw code into an array of highlighted HTML line strings.
 * Results are memoized in a small bounded LRU-ish cache so repeated renders of
 * the same snippet (docs, client wrappers) skip the regex passes entirely.
 */
const HIGHLIGHT_CACHE_LIMIT = 100;
const HIGHLIGHT_CACHE_MAX_CHARS = 20_000;
const highlightCache = new Map<string, string[]>();

export function highlightCode(code: string): string[] {
  const shouldCache = code.length <= HIGHLIGHT_CACHE_MAX_CHARS;
  if (shouldCache) {
    const cached = highlightCache.get(code);
    if (cached) return cached;
  }

  const state: HighlightState = { inBlockComment: false, inTemplate: false };
  const result = code
    .trimEnd()
    .split("\n")
    .map((line) => highlightLineWithState(line, state));

  if (shouldCache) {
    if (highlightCache.size >= HIGHLIGHT_CACHE_LIMIT) {
      const oldest = highlightCache.keys().next().value;
      if (oldest !== undefined) highlightCache.delete(oldest);
    }
    highlightCache.set(code, result);
  }
  return result;
}
