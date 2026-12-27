import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * CI / Quality Gate: WCAG contrast contract for theme tokens.
 *
 * Parses the light ([data-theme="light"]) and dark (.dark) blocks from
 * tokens.css, resolves OKLCH values (including color-mix in oklch), and checks:
 * - normal text pairs >= 4.5:1 (foregrounds, intent pairs, intent ink, syntax)
 * - non-text / graphical pairs >= 3:1 (charts, control borders, focus ring)
 * - chart solid-fill auto foregrounds >= 4.5:1
 */

export type Oklch = readonly [number, number, number];
type Lab = readonly [number, number, number];

function extractBlock(css: string, selector: RegExp): string {
  const match = selector.exec(css);
  if (!match) throw new Error(`tokens.css is missing selector ${selector}`);
  const open = css.indexOf("{", match.index);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error(`Unclosed block for ${selector}`);
}

function parseDeclarations(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of block.matchAll(/--shin-([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    if (match[1] && match[2]) map.set(match[1], match[2].trim());
  }
  return map;
}

const OKLCH_RE = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*[\d.]+)?\s*\)$/;

export function resolveOklch(
  name: string,
  map: ReadonlyMap<string, string>,
  seen = new Set<string>(),
): Oklch {
  if (seen.has(name)) throw new Error(`Circular token reference at --shin-${name}`);
  const nextSeen = new Set(seen);
  nextSeen.add(name);
  const raw = map.get(name);
  if (!raw) throw new Error(`Unknown token --shin-${name}`);
  const oklch = OKLCH_RE.exec(raw);
  if (oklch) return [Number(oklch[1]), Number(oklch[2]), Number(oklch[3])];
  const alias = /^var\(--shin-([a-z0-9-]+)\)$/.exec(raw);
  if (alias?.[1]) return resolveOklch(alias[1], map, nextSeen);
  const mix = /^color-mix\(in oklch,\s*(.+)\)$/.exec(raw);
  if (mix?.[1]) {
    const parts = mix[1].split(",").map((part) => part.trim());
    if (parts.length === 2) {
      const parsePart = (part: string): { color: Oklch; weight: number | null } => {
        const ref = /^var\(--shin-([a-z0-9-]+)\)(?:\s+(\d+(?:\.\d+)?)%)?$/.exec(part);
        if (!ref?.[1]) throw new Error(`Unsupported color-mix part: ${part}`);
        return {
          color: resolveOklch(ref[1], map, nextSeen),
          weight: ref[2] !== undefined ? Number(ref[2]) : null,
        };
      };
      const a = parsePart(parts[0] ?? "");
      const b = parsePart(parts[1] ?? "");
      let wa = a.weight;
      let wb = b.weight;
      if (wa === null && wb === null) {
        wa = 50;
        wb = 50;
      } else if (wa === null) {
        wb = wb ?? 50;
        wa = 100 - wb;
      } else if (wb === null) {
        wb = 100 - wa;
      }
      const total = wa + wb;
      return mixOklch(a.color, b.color, total === 0 ? 0.5 : wa / total);
    }
  }
  throw new Error(`Unsupported color value for --shin-${name}: ${raw}`);
}

function oklchToLab([l, c, h]: Oklch): Lab {
  const rad = (h * Math.PI) / 180;
  return [l, c * Math.cos(rad), c * Math.sin(rad)];
}

/**
 * Polar OKLCH interpolation matching CSS Color 4 `color-mix(in oklch, ...)`:
 * shorter-arc hue interpolation, carrying forward the chromatic hue when the
 * other color is achromatic (`C === 0`).
 */
export function mixOklch(a: Oklch, b: Oklch, weight: number): Oklch {
  let ha = a[2];
  let hb = b[2];
  if (a[1] === 0 && b[1] > 0) ha = hb;
  else if (b[1] === 0 && a[1] > 0) hb = ha;
  let dh = hb - ha;
  if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const h = (ha + (1 - weight) * dh + 360) % 360;
  return [a[0] * weight + b[0] * (1 - weight), a[1] * weight + b[1] * (1 - weight), h];
}

function toLinearSrgb(color: Oklch): [number, number, number] {
  const [L, a, b] = oklchToLab(color);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function luminance(color: Oklch): number {
  const [r, g, b] = toLinearSrgb(color).map((value) => Math.min(1, Math.max(0, value)));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

export function contrast(a: Oklch, b: Oklch): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

if (import.meta.main) {
  const ROOT = resolve(import.meta.dirname, "..");
  const TOKENS_CSS = resolve(ROOT, "packages/tokens/src/tokens.css");
  const css = readFileSync(TOKENS_CSS, "utf8");

  const lightMap = parseDeclarations(extractBlock(css, /:root,\s*\[data-theme="light"\]\s*\{/));
  const darkMap = new Map([
    ...lightMap,
    ...parseDeclarations(extractBlock(css, /\.dark,\s*\[data-theme="dark"\]\s*\{/)),
  ]);

  const WHITE: Oklch = [1, 0, 0];
  const BLACK: Oklch = [0, 0, 0];

  const failures: string[] = [];
  let checked = 0;

  function check(label: string, ratio: number, min: number): void {
    checked++;
    if (ratio + 1e-9 < min) failures.push(`${label}: ${ratio.toFixed(2)}:1 < ${min}:1`);
  }

  const INTENTS = [
    "primary",
    "secondary",
    "accent",
    "info",
    "success",
    "warning",
    "danger",
  ] as const;
  const INK_INTENTS = [...INTENTS, "muted", "subtle"] as const;
  const CHARTS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `chart-${n}`);
  const SYNTAX = ["keyword", "string", "comment", "fn", "number", "literal"].map(
    (n) => `syntax-${n}`,
  );
  // Matches the auto-contrast rule in tokens.css: L < 0.58 -> white; else near-black.
  const CHART_AUTO_LIGHTNESS = 0.58;

  for (const [theme, map] of [
    ["light", lightMap],
    ["dark", darkMap],
  ] as const) {
    const c = (name: string): Oklch => resolveOklch(name, map);
    const text = (label: string, a: Oklch, b: Oklch) =>
      check(`${theme} ${label}`, contrast(a, b), 4.5);
    const graphic = (label: string, a: Oklch, b: Oklch) =>
      check(`${theme} ${label}`, contrast(a, b), 3);

    for (const surface of ["bg", "surface", "surface-secondary"]) {
      text(`fg/${surface}`, c("fg"), c(surface));
      text(`fg-muted/${surface}`, c("fg-muted"), c(surface));
    }
    text("fg/surface-hover", c("fg"), c("surface-hover"));
    text("fg/surface-selected", c("fg"), c("surface-selected"));
    text("primary/surface-selected", c("primary"), c("surface-selected"));
    text("fg-subtle/surface", c("fg-subtle"), c("surface"));
    text("fg-subtle/surface-secondary", c("fg-subtle"), c("surface-secondary"));

    for (const intent of INTENTS) {
      text(`${intent}/${intent}-fg`, c(intent), c(`${intent}-fg`));
      const base = c(intent);
      const fg = c(`${intent}-fg`);
      // Primary/secondary read their declared hover tokens directly; every other
      // intent hovers away from its foreground (inverse lightness) so contrast
      // never drops below the base pair.
      const hover =
        intent === "primary" || intent === "secondary"
          ? c(`${intent}-hover`)
          : mixOklch(base, [1 - fg[0], 0, 0] as Oklch, 0.88);
      text(`${intent}-hover/${intent}-fg`, hover, fg);
    }
    text("warning-text/surface", c("warning-text"), c("surface"));
    text("warning-text/surface-secondary", c("warning-text"), c("surface-secondary"));

    /* Brand intents also appear as link/icon text on every surface. */
    for (const surface of ["bg", "surface", "surface-secondary"]) {
      text(`primary/${surface}`, c("primary"), c(surface));
      text(`accent/${surface}`, c("accent"), c(surface));
      text(`info/${surface}`, c("info"), c(surface));
      text(`danger-text/${surface}`, c("danger-text"), c(surface));
      text(`success-text/${surface}`, c("success-text"), c(surface));
    }
    text("primary-active/primary-fg", c("primary-active"), c("primary-fg"));

    /* Non-text affordances outside the intent loop. */
    for (const surface of ["bg", "surface", "surface-secondary"]) {
      graphic(`warning-mark/${surface}`, c("warning-mark"), c(surface));
    }
    text("inverse-fg/inverse-surface", c("inverse-fg"), c("inverse-surface"));
    text("selection-fg/selection-bg", c("selection-fg"), c("selection-bg"));
    for (const surface of ["surface", "surface-secondary"]) {
      check(
        `${theme} chart-cell-outline/${surface}`,
        contrast(c("chart-cell-outline"), c(surface)),
        1.5,
      );
    }

    /* Intent ink on surface and on its 12% soft tint. */
    for (const intent of INK_INTENTS) {
      const base = intent === "muted" ? "fg-muted" : intent === "subtle" ? "fg-subtle" : intent;
      const ink =
        intent === "warning"
          ? c("warning-text")
          : intent === "secondary"
            ? c("secondary-fg")
            : mixOklch(c(base), c("fg"), 0.62);
      const soft = mixOklch(c(base), c("surface"), 0.12);
      text(`${intent}-ink/surface`, ink, c("surface"));
      text(`${intent}-ink/${intent}-soft`, ink, soft);
    }

    for (const token of SYNTAX) {
      text(`${token}/surface`, c(token), c("surface"));
      text(`${token}/surface-secondary`, c(token), c("surface-secondary"));
    }

    for (const token of CHARTS) {
      graphic(`${token}/surface`, c(token), c("surface"));
      graphic(`${token}/surface-secondary`, c(token), c("surface-secondary"));
      const color = c(token);
      const autoFg: Oklch = color[0] < CHART_AUTO_LIGHTNESS ? WHITE : BLACK;
      text(`${token}/${token}-fg(auto)`, color, autoFg);
      const hoverFg: Oklch = [1 - autoFg[0], 0, 0];
      text(`${token}-hover/${token}-fg`, mixOklch(color, hoverFg, 0.88), autoFg);
    }

    for (const surface of ["bg", "surface", "surface-secondary"]) {
      graphic(`border-control/${surface}`, c("border-control"), c(surface));
    }
    graphic("border-hover/surface", c("border-hover"), c("surface"));
    graphic("ring/bg", c("ring"), c("bg"));
    graphic("ring/surface", c("ring"), c("surface"));
    graphic("ring/surface-secondary", c("ring"), c("surface-secondary"));
  }

  if (failures.length > 0) {
    console.error(`✖ Contrast contract failed (${failures.length} of ${checked} pairs):\n`);
    for (const failure of failures) console.error(`  • ${failure}`);
    process.exit(1);
  }

  console.log(
    `✔ Contrast contract verified: ${checked} light/dark token pairs meet WCAG thresholds.`,
  );
}
