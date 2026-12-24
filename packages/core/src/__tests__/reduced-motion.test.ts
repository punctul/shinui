import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../../../..");
const read = (path: string) => readFileSync(resolve(ROOT, path), "utf8");

const REDUCED_OVERLAY_FILES: Array<[string, string]> = [
  ["packages/core/src/styles/shared.css", ".shin-floating-surface[data-state]"],
  ["packages/core/src/modal/modal.css", ".shin-modal"],
  ["packages/core/src/toast/toast.css", ".shin-toast"],
  ["packages/core/src/tabs/tabs.css", ".shin-tabs-indicator"],
  ["packages/core/src/toggle-group/toggle-group.css", ".shin-toggle-group-indicator"],
  ["packages/core/src/tree-view/tree-view.css", ".shin-tree-view-item"],
  ["packages/core/src/styles/base.css", ".shin-popover-content"],
];

function reducedBlock(css: string): string {
  const start = css.indexOf("@media (prefers-reduced-motion: reduce)");
  if (start === -1) return "";
  const open = css.indexOf("{", start);
  if (open === -1) return "";
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(start, i + 1);
    }
  }
  return "";
}

describe("reduced-motion regression contract", () => {
  test("every duration token collapses to 1ms and infinite loops cap at one iteration", () => {
    const tokens = read("packages/tokens/src/tokens.css");
    const block = reducedBlock(tokens);
    expect(block.length).toBeGreaterThan(0);
    const durationNames = [...tokens.matchAll(/--shin-duration-[a-z-]+\s*:/g)].map((match) =>
      match[0].replace(/\s*:$/, ""),
    );
    expect(durationNames.length).toBeGreaterThan(5);
    for (const name of new Set(durationNames)) {
      expect(block).toContain(`${name}: 1ms;`);
    }
    expect(block).toContain("--shin-animation-iteration: 1;");
  });

  test("composite transition tokens stay token-driven so reduced motion applies automatically", () => {
    const tokens = read("packages/tokens/src/tokens.css");
    for (const name of ["fast", "normal", "slow", "spatial"]) {
      const match = new RegExp(`--shin-transition-${name}:\\s*([^;]+);`).exec(tokens);
      expect(match?.[1]).toContain("var(--shin-duration-");
      expect(match?.[1]).toContain("var(--shin-ease-");
    }
  });

  test("overlay stylesheets keep a reduced-motion rule for their animated selectors", () => {
    for (const [file, selector] of REDUCED_OVERLAY_FILES) {
      const block = reducedBlock(read(file));
      expect(block, `${file} missing prefers-reduced-motion block`).not.toBe("");
      expect(block, `${file} reduced block missing ${selector}`).toContain(selector);
      expect(block, `${file} reduced block should disable animation or transition`).toMatch(
        /(animation|transition)\s*:\s*none\b/,
      );
    }
  });

  test("shared entrance utilities use motion tokens and keyframes exist", () => {
    const css = read("packages/core/src/styles/animations.css");
    expect(css).toContain("@keyframes shin-rise-in");
    expect(css).toMatch(/\.shin-fade-in\s*\{[^}]*var\(--shin-duration-fast\)/);
    expect(css).toMatch(/\.shin-rise-in\s*\{[^}]*var\(--shin-duration-normal\)/);
  });
});
