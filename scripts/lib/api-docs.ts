import { splitTopLevel } from "./css";

/** Splits a TypeScript parameter list on top-level commas, respecting nested delimiters and `=>`. */
export function splitTopLevelParams(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === "<" || char === "(" || char === "[" || char === "{") depth += 1;
    else if (char === ">" && text[index - 1] !== "=") depth -= 1;
    else if (char === ")" || char === "]" || char === "}") depth -= 1;
    else if (char === "," && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Splits docs prop names such as "width / height" or "options.foo". */
export function splitDocNames(name: string): string[] {
  return name
    .split(" / ")
    .map((part) =>
      part
        .replace(/^options\./, "")
        .replace(/^\[\d+\]\s*/, "")
        .trim(),
    )
    .filter(Boolean);
}

function interfaceDeclarationPattern(interfaceName: string): RegExp {
  // `[^{]*` accepts generics, `extends` clauses and whitespace without trying
  // to parse balanced angle brackets (TS 7 has no JS compiler API).
  return new RegExp(`\\binterface\\s+${interfaceName}[^{]*\\{`);
}

function extractTypeAliasRhs(source: string, typeName: string): string | null {
  const declRe = new RegExp(`\\b(?:export\\s+)?type\\s+${typeName}(?:<[^>]*>)?\\s*=\\s*`);
  const match = declRe.exec(source);
  if (!match) return null;
  const start = match.index + match[0].length;
  let braces = 0;
  let parens = 0;
  let brackets = 0;
  let angles = 0;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") braces += 1;
    else if (ch === "}") braces -= 1;
    else if (ch === "(") parens += 1;
    else if (ch === ")") parens -= 1;
    else if (ch === "[") brackets += 1;
    else if (ch === "]") brackets -= 1;
    else if (ch === "<") angles += 1;
    else if (ch === ">" && source[i - 1] !== "=") angles -= 1;
    else if (ch === ";" && braces === 0 && parens === 0 && brackets === 0 && angles <= 0) {
      return source.slice(start, i).trim();
    }
  }
  return source.slice(start).trim();
}

export interface ParsedTypeAlias {
  /** Local interface/type names referenced via union (`|`) or intersection (`&`). */
  refs: string[];
  /** Keys explicitly omitted via `Omit<Base, "a" | "b">`. */
  omitted: string[];
  /** Inline object literal member names inside `{ ... }`. */
  members: string[];
}

function extractObjectBodyMembers(body: string): string[] {
  const members: string[] = [];
  let bracesDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    const atTopLevel = bracesDepth === 0 && parenDepth === 0 && bracketDepth === 0;
    const isComment =
      trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*");
    if (atTopLevel && !isComment) {
      const match = /^(?:readonly\s+)?([A-Za-z_$][\w$]*)\??\s*:/.exec(trimmed);
      if (match?.[1] !== undefined) members.push(match[1]);
    }

    for (const char of line) {
      if (char === "{") bracesDepth += 1;
      else if (char === "}") bracesDepth -= 1;
      else if (char === "(") parenDepth += 1;
      else if (char === ")") parenDepth -= 1;
      else if (char === "[") bracketDepth += 1;
      else if (char === "]") bracketDepth -= 1;
    }
  }

  return members;
}

function stripGenericWrappers(rhs: string): string {
  const wrapperRe = /\b(?:Omit|Pick|Partial|Required|Readonly)</g;
  let result = "";
  let cursor = 0;
  for (const match of rhs.matchAll(wrapperRe)) {
    const start = match.index;
    if (start < cursor) continue;
    result += rhs.slice(cursor, start);
    let depth = 1;
    let index = start + match[0].length;
    while (index < rhs.length && depth > 0) {
      const char = rhs[index];
      if (char === "<") depth += 1;
      else if (char === ">") depth -= 1;
      index += 1;
    }
    cursor = index;
  }
  result += rhs.slice(cursor);
  return result;
}

/**
 * Parses `type XProps = ...` declarations covering unions (`A | B`),
 * intersections (`A & { extra?: string }`), and `Omit<Base, "a" | "b">`.
 */
export function extractTypeAliasInfo(source: string, typeName: string): ParsedTypeAlias | null {
  const rhs = extractTypeAliasRhs(source, typeName);
  if (!rhs) return null;
  const refs: string[] = [];
  const omitted: string[] = [];
  const members: string[] = [];

  for (const omitMatch of rhs.matchAll(
    /\bOmit<\s*([A-Za-z_$][\w$]*)(?:<[^>]*>)?\s*,\s*([^>]+)>/g,
  )) {
    if (omitMatch[1]) refs.push(omitMatch[1]);
    if (omitMatch[2]) {
      for (const keyMatch of omitMatch[2].matchAll(/["']([A-Za-z_$][\w$-]*)["']/g)) {
        if (keyMatch[1]) omitted.push(keyMatch[1]);
      }
    }
  }

  for (const objMatch of rhs.matchAll(/\{([^{}]*)\}/g)) {
    if (objMatch[1]) members.push(...extractObjectBodyMembers(objMatch[1]));
  }

  const withoutWrapped = stripGenericWrappers(rhs).replace(/\{[^{}]*\}/g, "");
  for (const part of withoutWrapped.split(/[|&]/)) {
    const ref = /^[\s(]*([A-Za-z_$][\w$]*)/.exec(part)?.[1];
    if (ref && ref !== "never" && ref !== "undefined" && ref !== "null") refs.push(ref);
  }

  return { refs, omitted, members };
}

function unwrapExtendsPart(part: string): string | null {
  const wrapper = /^(?:Omit|Pick|Partial|Required|Readonly)<([\s\S]+)>$/.exec(part.trim());
  const candidate = wrapper?.[1] ? (splitTopLevel(wrapper[1])[0] ?? "") : part;
  return /^([A-Za-z_$][\w$]*)/.exec(candidate.trim())?.[1] ?? null;
}

/** Returns the local interface names after `extends` for an interface declaration. */
export function extractInterfaceExtends(source: string, interfaceName: string): string[] {
  const match = interfaceDeclarationPattern(interfaceName).exec(source);
  if (!match) return [];
  const header = source.slice(match.index + "interface".length, match.index + match[0].length - 1);
  const extendsMatch = /\bextends\s+([\s\S]+)$/.exec(header);
  if (!extendsMatch?.[1]) return [];
  return splitTopLevel(extendsMatch[1])
    .map(unwrapExtendsPart)
    .filter((name): name is string => name !== null);
}

/**
 * Extracts own top-level member names from an interface declaration. This is a
 * source-text parser with brace/paren tracking so nested object literals and
 * function signatures are skipped.
 */
export function extractInterfaceMembers(source: string, interfaceName: string): string[] | null {
  const declaration = interfaceDeclarationPattern(interfaceName).exec(source);
  if (!declaration) return null;

  const bodyStart = source.indexOf("{", declaration.index);
  if (bodyStart === -1) return null;

  let braces = 0;
  let bodyEnd = -1;
  for (let index = bodyStart; index < source.length; index++) {
    const char = source[index];
    if (char === "{") braces += 1;
    else if (char === "}") {
      braces -= 1;
      if (braces === 0) {
        bodyEnd = index;
        break;
      }
    }
  }
  if (bodyEnd === -1) return null;

  const body = source.slice(bodyStart + 1, bodyEnd);
  return extractObjectBodyMembers(body);
}
