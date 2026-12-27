export interface AnsiSegment {
  text: string;
  bold: boolean;
  dim: boolean;
  italic: boolean;
  underline: boolean;
  fg: string | null;
  bg: string | null;
}

const BASIC_COLORS = [
  "#000000",
  "#cd3131",
  "#0dbc79",
  "#e5e510",
  "#2472c8",
  "#bc3fbc",
  "#11a8cd",
  "#e5e5e5",
];

const BRIGHT_COLORS = [
  "#666666",
  "#f14c4c",
  "#23d18b",
  "#f5f543",
  "#3b8eea",
  "#d670d6",
  "#29b8db",
  "#ffffff",
];

const ESC = String.fromCharCode(27);
const BEL = String.fromCharCode(7);
// Matches ANSI SGR (`ESC [ ... m`), non-SGR CSI (`ESC [ ... [@-~]`), and OSC (`ESC ] ... (BEL | ESC \)`)
const ANSI_SEQ_RE = new RegExp(
  `${ESC}(?:\\[([0-?]*[ -/]*)([@-~])|\\][^${BEL}${ESC}]*(?:${BEL}|${ESC}\\\\))`,
  "g",
);

function color256(index: number): string | null {
  if (!Number.isInteger(index) || index < 0 || index > 255) return null;
  if (index < 8) return BASIC_COLORS[index]!;
  if (index < 16) return BRIGHT_COLORS[index - 8]!;
  if (index >= 232) {
    const level = 8 + (index - 232) * 10;
    const hex = level.toString(16).padStart(2, "0");
    return `#${hex}${hex}${hex}`;
  }
  const value = index - 16;
  const red = Math.floor(value / 36);
  const green = Math.floor((value % 36) / 6);
  const blue = value % 6;
  const channel = (part: number) => (part === 0 ? 0 : 55 + part * 40);
  const toHex = (part: number) => channel(part).toString(16).padStart(2, "0");
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function parseSgrParams(raw: string): number[] {
  const params: number[] = [];
  for (const group of raw.split(";")) {
    if (!group.includes(":")) {
      params.push(Number.parseInt(group, 10) || 0);
      continue;
    }
    const parts = group.split(":");
    const code = Number.parseInt(parts[0] ?? "", 10) || 0;
    const sub = (index: number) => Number.parseInt(parts[index] ?? "", 10) || 0;
    if (code === 38 || code === 48) {
      const mode = Number.parseInt(parts[1] ?? "", 10);
      if (mode === 5 && parts[2] !== undefined) {
        params.push(code, 5, sub(2));
        continue;
      }
      if (mode === 2) {
        const offset = parts.length >= 6 ? 3 : 2;
        if (parts[offset + 2] !== undefined) {
          params.push(code, 2, sub(offset), sub(offset + 1), sub(offset + 2));
          continue;
        }
      }
    }
    if (code === 4) {
      params.push(sub(1) === 0 ? 24 : 4);
      continue;
    }
    params.push(code);
  }
  return params;
}

function applySgr(state: Omit<AnsiSegment, "text">, params: readonly number[]): void {
  for (let index = 0; index < params.length; index++) {
    const code = params[index]!;
    if (code === 0) {
      state.bold = false;
      state.dim = false;
      state.italic = false;
      state.underline = false;
      state.fg = null;
      state.bg = null;
    } else if (code === 1) state.bold = true;
    else if (code === 2) state.dim = true;
    else if (code === 3) state.italic = true;
    else if (code === 4) state.underline = true;
    else if (code === 22) {
      state.bold = false;
      state.dim = false;
    } else if (code === 23) state.italic = false;
    else if (code === 24) state.underline = false;
    else if (code >= 30 && code <= 37) state.fg = BASIC_COLORS[code - 30]!;
    else if (code >= 90 && code <= 97) state.fg = BRIGHT_COLORS[code - 90]!;
    else if (code === 39) state.fg = null;
    else if (code >= 40 && code <= 47) state.bg = BASIC_COLORS[code - 40]!;
    else if (code >= 100 && code <= 107) state.bg = BRIGHT_COLORS[code - 100]!;
    else if (code === 49) state.bg = null;
    else if (code === 38 || code === 48) {
      const target = code === 38 ? "fg" : "bg";
      const mode = params[index + 1];
      if (mode === 5) {
        if (params[index + 2] === undefined) break;
        const resolved = color256(params[index + 2]!);
        if (resolved !== null) state[target] = resolved;
        index += 2;
      } else if (mode === 2) {
        if (params[index + 4] === undefined) break;
        state[target] = `rgb(${params[index + 2]} ${params[index + 3]} ${params[index + 4]})`;
        index += 4;
      }
    }
  }
}

/** Strips ANSI CSI (SGR and non-SGR) and OSC escape sequences from a string. */
export function stripAnsi(input: string): string {
  return input.replace(ANSI_SEQ_RE, "");
}

/**
 * Parses ANSI SGR escape sequences into styled text segments while stripping
 * non-SGR CSI and OSC sequences. Pure and stateless so log viewers and
 * terminals can share one parser.
 */
export function parseAnsi(input: string): AnsiSegment[] {
  const segments: AnsiSegment[] = [];
  const state: Omit<AnsiSegment, "text"> = {
    bold: false,
    dim: false,
    italic: false,
    underline: false,
    fg: null,
    bg: null,
  };
  let lastIndex = 0;

  const pushText = (text: string) => {
    if (!text) return;
    segments.push({ text, ...state });
  };

  for (const match of input.matchAll(ANSI_SEQ_RE)) {
    const matchIndex = match.index ?? 0;
    pushText(input.slice(lastIndex, matchIndex));
    if (match[2] === "m") {
      const raw = match[1] ?? "";
      if (/^[0-9;:]*$/.test(raw)) {
        applySgr(state, parseSgrParams(raw));
      }
    }
    lastIndex = matchIndex + match[0].length;
  }
  pushText(input.slice(lastIndex));
  return segments;
}
