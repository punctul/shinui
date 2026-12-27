import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Chart palette contract:
 * - categorical colors stay independent of intent aliases,
 * - every step clears 3:1 against surface and surface-secondary,
 * - the auto-contrast ink (L < 0.58 -> white, else black) clears 4.5:1,
 * - pairwise OKLab separation survives protan/deutan/tritan simulation.
 */

type Oklch = readonly [number, number, number];

const css = readFileSync(resolve(import.meta.dirname, "../tokens.css"), "utf-8");

function extractBlock(cssText: string, selector: RegExp): string {
  const match = selector.exec(cssText);
  if (!match) throw new Error(`Missing block ${selector}`);
  const open = cssText.indexOf("{", match.index);
  let depth = 0;
  for (let i = open; i < cssText.length; i++) {
    if (cssText[i] === "{") depth++;
    else if (cssText[i] === "}") {
      depth--;
      if (depth === 0) return cssText.slice(open + 1, i);
    }
  }
  throw new Error(`Unclosed block ${selector}`);
}

function parseBlock(block: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of block.matchAll(/--shin-([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    if (match[1] && match[2]) map.set(match[1], match[2].trim());
  }
  return map;
}

function oklch(map: ReadonlyMap<string, string>, name: string): Oklch {
  const raw = map.get(name);
  const match = raw ? /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(raw) : null;
  if (!match) throw new Error(`Expected literal oklch for --shin-${name}, got ${raw}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function linearSrgb([l, c, h]: Oklch): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const ll = l_ ** 3;
  const mm = m_ ** 3;
  const ss = s_ ** 3;
  return [
    4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss,
    -1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss,
    -0.0041960863 * ll - 0.7034186147 * mm + 1.707614701 * ss,
  ];
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function luminance(color: Oklch): number {
  const [r, g, b] = linearSrgb(color).map(clamp);
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: Oklch, b: Oklch): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const CVD: Record<string, number[][]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

function oklab(color: Oklch, mode = "normal"): [number, number, number] {
  let [r, g, b] = linearSrgb(color).map(clamp) as [number, number, number];
  const matrix = CVD[mode];
  if (matrix) {
    const [m0, m1, m2] = matrix as [number[], number[], number[]];
    [r, g, b] = [
      clamp((m0[0] ?? 0) * r + (m0[1] ?? 0) * g + (m0[2] ?? 0) * b),
      clamp((m1[0] ?? 0) * r + (m1[1] ?? 0) * g + (m1[2] ?? 0) * b),
      clamp((m2[0] ?? 0) * r + (m2[1] ?? 0) * g + (m2[2] ?? 0) * b),
    ];
  }
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  return [
    0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  ];
}

function deltaE(a: Oklch, b: Oklch, mode = "normal"): number {
  const [l1, a1, b1] = oklab(a, mode);
  const [l2, a2, b2] = oklab(b, mode);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100;
}

const lightMap = parseBlock(extractBlock(css, /:root,\s*\[data-theme="light"\]\s*\{/));
const darkMap = new Map([
  ...lightMap,
  ...parseBlock(extractBlock(css, /\.dark,\s*\[data-theme="dark"\]\s*\{/)),
]);
const THEMES = [
  ["light", lightMap],
  ["dark", darkMap],
] as const;

const WHITE: Oklch = [1, 0, 0];
const BLACK: Oklch = [0, 0, 0];

describe("chart palette contract", () => {
  test("categorical colors are literal OKLCH values, never intent aliases", () => {
    for (const [theme, map] of THEMES) {
      for (let i = 1; i <= 8; i++) {
        const raw = map.get(`chart-${i}`) ?? "";
        expect(raw, `${theme} chart-${i}`).toMatch(/^oklch\(/);
      }
      const intentValues = ["primary", "accent", "info", "success", "warning", "danger"].map(
        (name) => map.get(name),
      );
      for (let i = 1; i <= 8; i++) {
        expect(intentValues, `${theme} chart-${i} must not alias an intent`).not.toContain(
          map.get(`chart-${i}`),
        );
      }
    }
  });

  test("every categorical color clears 3:1 on surface and surface-secondary", () => {
    for (const [theme, map] of THEMES) {
      for (const surfaceName of ["surface", "surface-secondary"]) {
        const surface = oklch(map, surfaceName);
        for (let i = 1; i <= 8; i++) {
          const ratio = contrast(oklch(map, `chart-${i}`), surface);
          expect(ratio, `${theme} chart-${i}/${surfaceName}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  test("auto-contrast ink (L < 0.58 -> white, else black) clears 4.5:1 for every fill", () => {
    for (const [theme, map] of THEMES) {
      for (let i = 1; i <= 8; i++) {
        const color = oklch(map, `chart-${i}`);
        const ink = color[0] < 0.58 ? WHITE : BLACK;
        const ratio = contrast(color, ink);
        expect(ratio, `${theme} chart-${i} auto ink`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("categorical colors stay separated in normal vision and CVD simulations", () => {
    const thresholds: Record<string, number> = {
      normal: 10,
      protan: 7,
      deutan: 7,
      tritan: 6,
    };
    for (const [theme, map] of THEMES) {
      const colors = Array.from({ length: 8 }, (_, i) => oklch(map, `chart-${i + 1}`));
      for (const [mode, min] of Object.entries(thresholds)) {
        let worst = Number.POSITIVE_INFINITY;
        let pair = "";
        for (let i = 0; i < colors.length; i++) {
          for (let j = i + 1; j < colors.length; j++) {
            const distance = deltaE(colors[i]!, colors[j]!, mode);
            if (distance < worst) {
              worst = distance;
              pair = `chart-${i + 1}/chart-${j + 1}`;
            }
          }
        }
        expect(worst, `${theme} ${mode} min ΔE (${pair})`).toBeGreaterThanOrEqual(min);
      }
    }
  });

  test("sequential and diverging ramps stay visible and monotonic", () => {
    for (const [theme, map] of THEMES) {
      const surface = oklch(map, "surface");
      const secondary = oklch(map, "surface-secondary");

      const seq = Array.from({ length: 5 }, (_, i) => oklch(map, `chart-seq-${i + 1}`));
      const direction = Math.sign((seq[4]?.[0] ?? 0) - (seq[0]?.[0] ?? 0));
      expect(Math.abs(direction), `${theme} seq must be monotonic`).toBe(1);
      for (let i = 1; i < seq.length; i++) {
        const step = ((seq[i]?.[0] ?? 0) - (seq[i - 1]?.[0] ?? 0)) * direction;
        expect(step, `${theme} seq lightness step ${i + 1}`).toBeGreaterThanOrEqual(0.07);
      }
      for (const [index, color] of seq.entries()) {
        expect(
          contrast(color, surface),
          `${theme} seq-${index + 1}/surface`,
        ).toBeGreaterThanOrEqual(1.6);
        expect(
          contrast(color, secondary),
          `${theme} seq-${index + 1}/surface-secondary`,
        ).toBeGreaterThanOrEqual(1.45);
      }
      expect(contrast(seq[4]!, surface), `${theme} seq-5/surface`).toBeGreaterThanOrEqual(3);
      expect(contrast(seq[4]!, secondary), `${theme} seq-5/secondary`).toBeGreaterThanOrEqual(3);

      const div = Array.from({ length: 5 }, (_, i) => oklch(map, `chart-div-${i + 1}`));
      expect(div[2]![1], `${theme} diverging neutral chroma`).toBeLessThan(0.02);
      expect(div[0]![2], `${theme} diverging negative endpoint is cool`).toBeGreaterThan(180);
      expect(div[4]![2], `${theme} diverging positive endpoint is warm`).toBeLessThan(90);
      expect(Math.abs((div[4]?.[0] ?? 0) - (div[0]?.[0] ?? 0))).toBeGreaterThan(0.03);
      for (let i = 1; i < div.length; i++) {
        expect(
          Math.abs((div[i]?.[0] ?? 0) - (div[i - 1]?.[0] ?? 0)),
          `${theme} div lightness step ${i + 1}`,
        ).toBeGreaterThanOrEqual(0.07);
      }
      for (const [index, color] of div.entries()) {
        if (index === 2) continue;
        expect(
          contrast(color, surface),
          `${theme} div-${index + 1}/surface`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(color, secondary),
          `${theme} div-${index + 1}/surface-secondary`,
        ).toBeGreaterThanOrEqual(2.8);
      }

      const outline = oklch(map, "chart-cell-outline");
      expect(contrast(outline, surface), `${theme} cell outline/surface`).toBeGreaterThanOrEqual(
        1.5,
      );
      expect(
        contrast(outline, secondary),
        `${theme} cell outline/secondary`,
      ).toBeGreaterThanOrEqual(1.5);
    }
  });

  test("adaptive pattern ink stays distinct on every fill in both themes", () => {
    for (const [theme, map] of THEMES) {
      for (let i = 1; i <= 8; i++) {
        const fill = oklch(map, `chart-${i}`);
        const ink: Oklch = fill[0] < 0.58 ? [1, 0, 0] : [0, 0, 0];
        // SVG pattern ink is `oklch(from <fill> clamp(0, (0.58 - l) * 1000, 1) 0 0 / 0.45)`.
        const hatched: Oklch = [fill[0] * 0.55 + ink[0] * 0.45, fill[1] * 0.55, fill[2]];
        expect(
          contrast(fill, hatched),
          `${theme} chart-${i} adaptive hatch vs fill`,
        ).toBeGreaterThanOrEqual(1.5);
        expect(
          Math.abs((hatched[0] ?? 0) - (fill[0] ?? 0)),
          `${theme} chart-${i} adaptive hatch lightness delta`,
        ).toBeGreaterThanOrEqual(0.15);
      }
    }
  });

  test("hatch pattern tokens are defined for CVD fallback fills", () => {
    for (const [theme, map] of THEMES) {
      expect(map.get("chart-pattern-ink"), `${theme} pattern ink`).toBeDefined();
      for (let i = 1; i <= 4; i++) {
        const value = map.get(`chart-pattern-${i}`) ?? "";
        expect(value, `${theme} pattern ${i}`).toContain("var(--shin-chart-pattern-ink)");
      }
    }
  });
});
