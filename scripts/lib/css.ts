/** Shared source/CSS scanning helpers for repository quality-gate scripts. */

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Splits comma-separated arguments while respecting `<...>`, `(...)`, and `[...]`. */
export function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === "<" || char === "(" || char === "[") depth += 1;
    else if (char === ">" || char === ")" || char === "]") depth -= 1;
    else if (char === "," && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Strips JS/CSS block comments (and optionally `//` line comments) while keeping string literals intact. */
export function stripComments(
  source: string,
  options?: { lineComments?: boolean; preserveLines?: boolean },
): string {
  const lineComments = options?.lineComments ?? true;
  const preserveLines = options?.preserveLines ?? false;
  const pattern = lineComments
    ? /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\/\/[^\n]*|\/\*[\s\S]*?\*\//g
    : /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\/\*[\s\S]*?\*\//g;

  return source.replace(pattern, (match, literal: string | undefined) => {
    if (literal !== undefined) return literal;
    return preserveLines ? match.replace(/[^\n]/g, " ") : "";
  });
}

export interface CssDeclarationEvent {
  property: string;
  value: string;
  line: number;
  selectors: readonly string[];
}

export interface CssBlockEvent {
  prelude: string;
  line: number;
  selectors: readonly string[];
}

export interface CssScanHandlers {
  onOpenBlock?: (event: CssBlockEvent) => void;
  onCloseBlock?: (event: CssBlockEvent) => void;
  onDeclaration?: (event: CssDeclarationEvent) => void;
  onComment?: (comment: string, line: number) => void;
}

const collapseWhitespace = (value: string): string => value.replace(/\s+/g, " ").trim();

/**
 * Brace-, string-, and comment-aware CSS scanner used by check-motion,
 * check-spacing-tokens, and check-contrast.
 */
export function scanCssBlocks(text: string, handlers: CssScanHandlers): void {
  const stack: Array<{ prelude: string; line: number }> = [];
  let buffer = "";
  let tokenLine = 1;
  let line = 1;
  let index = 0;

  const currentSelectors = () => stack.map((frame) => frame.prelude);

  const flushDeclaration = () => {
    const raw = collapseWhitespace(buffer);
    buffer = "";
    const colon = raw.indexOf(":");
    if (colon === -1) return;
    const property = raw.slice(0, colon).trim();
    const value = raw.slice(colon + 1).trim();
    if (!property || !value) return;
    handlers.onDeclaration?.({
      property,
      value,
      line: tokenLine,
      selectors: currentSelectors(),
    });
  };

  while (index < text.length) {
    const char = text[index] ?? "";

    if (char === "/" && text[index + 1] === "*") {
      const commentStartLine = line;
      index += 2;
      let comment = "";
      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) {
        if (text[index] === "\n") line++;
        comment += text[index] ?? "";
        index++;
      }
      index += 2;
      handlers.onComment?.(comment, commentStartLine);
      continue;
    }

    if (char === '"' || char === "'") {
      if (buffer.length === 0) tokenLine = line;
      const quote = char;
      buffer += char;
      index++;
      while (index < text.length && text[index] !== quote) {
        const inner = text[index] ?? "";
        if (inner === "\\") {
          buffer += inner;
          index++;
          if (index < text.length) {
            if (text[index] === "\n") line++;
            buffer += text[index] ?? "";
            index++;
          }
          continue;
        }
        if (inner === "\n") line++;
        buffer += inner;
        index++;
      }
      if (index < text.length) {
        buffer += text[index] ?? "";
        index++;
      }
      continue;
    }

    if (char === "\n") {
      line++;
      if (buffer.length > 0) buffer += " ";
      index++;
      continue;
    }

    if (char === "{") {
      const prelude = collapseWhitespace(buffer);
      buffer = "";
      const frame = { prelude, line: tokenLine };
      stack.push(frame);
      handlers.onOpenBlock?.({ prelude, line: tokenLine, selectors: currentSelectors() });
      index++;
      continue;
    }

    if (char === "}") {
      if (buffer.trim().length > 0) flushDeclaration();
      buffer = "";
      const closed = stack.pop();
      if (closed) {
        handlers.onCloseBlock?.({
          prelude: closed.prelude,
          line: closed.line,
          selectors: [...currentSelectors(), closed.prelude],
        });
      }
      index++;
      continue;
    }

    if (char === ";") {
      flushDeclaration();
      index++;
      continue;
    }

    if (buffer.length === 0 && /\s/.test(char)) {
      index++;
      continue;
    }

    if (buffer.length === 0) tokenLine = line;
    buffer += char;
    index++;
  }

  if (buffer.trim().length > 0) flushDeclaration();
}
