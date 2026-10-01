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
  return new RegExp(`interface\\s+${interfaceName}[^{]*\\{`);
}

function splitTopLevel(text: string): string[] {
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
