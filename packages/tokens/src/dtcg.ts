export type DtcgTokenType = "color" | "dimension" | "duration" | "fontWeight" | "other";

export interface DtcgToken {
  $type: DtcgTokenType;
  $value: string;
}

export interface DtcgGroup {
  [name: string]: DtcgToken | DtcgGroup;
}

export interface DtcgDocument {
  [group: string]: DtcgGroup | string;
}

const DIMENSION_RE = /^-?\d*\.?\d+(px|rem|em)$/;
const DURATION_RE = /^-?\d*\.?\d+m?s$/;
const COLOR_RE = /^(oklch|oklab|lch|rgb|hsl|lab|color-mix)\(|^#|^(transparent|currentColor)$/i;
const SINGLE_VAR_RE = /^var\((--shin-[a-z0-9-]+)\)$/i;
const DIMENSION_NAME_RE =
  /(padding|gap|height|width|size|radius|space|offset|gutter|container|inset|margin)/;
const COLOR_NAME_RE =
  /^--shin-(primary|secondary|accent|success|warning|danger|info|fg|bg|border|surface|overlay|backdrop(?!-blur)|ring|chart(?!-pattern)|syntax|trend|kbd-edge|selection|focus-color|text-(?:muted|subtle|heading|title|link))/;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function inferType(
  name: string,
  value: string,
  cssVariables: Readonly<Record<string, string>>,
  visited: Set<string> = new Set(),
): DtcgTokenType {
  const trimmed = value.trim();
  if (COLOR_RE.test(trimmed)) return "color";
  if (DURATION_RE.test(trimmed)) return "duration";
  if (DIMENSION_RE.test(trimmed)) return "dimension";
  const aliasMatch = SINGLE_VAR_RE.exec(trimmed);
  if (aliasMatch) {
    const targetName = aliasMatch[1]!;
    if (!visited.has(targetName) && Object.hasOwn(cssVariables, targetName)) {
      visited.add(name);
      const targetValue = cssVariables[targetName];
      if (targetValue !== undefined) {
        return inferType(targetName, targetValue, cssVariables, visited);
      }
    }
  }
  if (/weight/.test(name)) return "fontWeight";
  if (DIMENSION_NAME_RE.test(name)) return "dimension";
  if (COLOR_NAME_RE.test(name)) return "color";
  return "other";
}

/**
 * Exports flat `--shin-*` CSS custom properties as a W3C Design Tokens
 * Community Group (DTCG) document grouped by the token domain prefix.
 */
export function createDtcgTokens(cssVariables: Readonly<Record<string, string>>): DtcgDocument {
  const document: DtcgDocument = {};
  for (const [rawName, value] of Object.entries(cssVariables)) {
    const stripped = rawName.replace(/^--shin-/, "");
    const parts = stripped.split("-").filter(Boolean);
    if (parts.length === 0) continue;
    const groupName = parts[0]!;
    const tokenName = parts.length > 1 ? parts.slice(1).join("-") : "default";
    if (FORBIDDEN_KEYS.has(groupName) || FORBIDDEN_KEYS.has(tokenName)) continue;
    const group = Object.hasOwn(document, groupName) ? (document[groupName] as DtcgGroup) : {};
    const token: DtcgToken = {
      $type: inferType(rawName, value, cssVariables),
      $value: value.trim(),
    };
    if (parts.length === 1) {
      document[groupName] = { ...group, default: token };
    } else {
      group[tokenName] = token;
      document[groupName] = group;
    }
  }
  return document;
}
