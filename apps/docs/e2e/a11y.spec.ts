import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "../content/registry";
import { waitForHydration } from "./helpers";

const PAGES = [
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/architecture",
  "/docs/principles",
  "/docs/foundations",
  "/docs/states",
  "/docs/recipes",
  "/docs/recipes/server-grid",
  "/docs/articles/url-state",
  "/docs/articles/scrolling-250k",
  "/docs/articles/measuring-the-grid",
  "/docs/recipes/deployments",
  "/docs/recipes/dashboard",
  "/docs/recipes/settings-form",
  "/docs/recipes/observability",
  "/docs/recipes/upload",
  "/docs/composition",
  "/docs/performance",
  "/docs/theming",
  "/docs/cli",
  "/docs/accessibility",
  "/docs/comparison",
  "/docs/roadmap",
  "/docs/changelog",
  "/docs/faq",
  "/docs/components",
  "/docs/hooks",
  "/docs/benchmarks",
  "/docs/motion",
  "/docs/theme-studio",
  ...COMPONENT_REGISTRY.map((entry) => `/docs/components/${entry.slug}`),
  ...HOOK_REGISTRY.map((entry) => `/docs/hooks/${entry.slug}`),
];

test.describe("docs accessibility (axe)", () => {
  for (const path of PAGES) {
    test(`has no serious violations: ${path}`, async ({ page }) => {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.locator("h1").first().waitFor();
      await page.waitForLoadState("networkidle");
      // Let React effects settle (ARIA collections register in effects).
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const serious = results.violations
        .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
        .map((violation) => {
          const targets = violation.nodes
            .slice(0, 3)
            .map((node) => node.target.join(" "))
            .join(" | ");
          return `${violation.id} (${violation.impact}): ${violation.nodes.length} node(s) — ${violation.help} — targets: ${targets}`;
        });

      expect(serious).toEqual([]);
    });
  }

  test("visible chart data table region is accessible", async ({ page }) => {
    await page.goto("/docs/components/heatmap-chart?showDataTable=true", {
      waitUntil: "domcontentloaded",
    });
    await page.locator("h1").first().waitFor();
    await page.waitForLoadState("networkidle");
    const wrapper = page.locator(".shin-chart-data-table-scroll").first();
    await expect(wrapper).toBeVisible();
    await expect(wrapper).toHaveAttribute("role", "region");
    await expect(wrapper).toHaveAttribute("tabindex", "0");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations
      .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
      .map((violation) => `${violation.id}: ${violation.help}`);
    expect(serious).toEqual([]);
  });

  test("keyboard shortcuts dialog is accessible and focuses its close control", async ({
    page,
  }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.locator("h1").first().waitFor();
    await waitForHydration(page);

    await page.keyboard.press("Shift+Slash");
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close keyboard shortcuts" })).toBeFocused();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const serious = results.violations.filter(
      (violation) => violation.impact === "serious" || violation.impact === "critical",
    );
    expect(serious).toEqual([]);
  });
});

test.describe("accessibility resilience", () => {
  test("reflow at 320px has no page-level horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const routes = [
      "/",
      "/docs/getting-started",
      "/docs/foundations",
      "/docs/recipes/server-grid",
      "/docs/recipes/dashboard",
      "/docs/recipes/observability",
      "/docs/components/button",
      "/docs/components/data-table",
      "/docs/theme-studio",
    ];

    const overflows: string[] = [];
    for (const path of routes) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.locator("h1").first().waitFor();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
      const metrics = await page.evaluate(() => {
        const limit = window.innerWidth + 1;
        const offenders = [...document.querySelectorAll<HTMLElement>("body *")]
          .filter((node) => node.getBoundingClientRect().right > limit)
          .slice(0, 3)
          .map((node) => {
            const className = typeof node.className === "string" ? node.className : "";
            return `${node.tagName.toLowerCase()}${className ? `.${className.split(/\s+/).join(".")}` : ""}@${Math.round(node.getBoundingClientRect().right)}`;
          });
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          offenders,
        };
      });
      if (metrics.scrollWidth > metrics.innerWidth + 1) {
        overflows.push(
          `${path} (${metrics.scrollWidth} > ${metrics.innerWidth}; ${metrics.offenders.join(", ")})`,
        );
      }
    }
    expect(overflows).toEqual([]);
  });

  test("text spacing overrides keep content visible without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const path of ["/docs/getting-started", "/docs/theming"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.locator("h1").first().waitFor();
      await page.addStyleTag({
        content:
          "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }",
      });
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
      await expect(page.locator("h1").first()).toBeVisible();
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        metrics.scrollWidth,
        `${path} overflows horizontally with text spacing overrides`,
      ).toBeLessThanOrEqual(metrics.innerWidth + 1);
    }
  });

  test("prefers-contrast more strengthens muted foreground tokens", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.locator("h1").first().waitFor();
    const readToken = () =>
      page.evaluate(() => ({
        matches: window.matchMedia("(prefers-contrast: more)").matches,
        fgMuted: getComputedStyle(document.documentElement)
          .getPropertyValue("--shin-fg-muted")
          .trim(),
      }));

    const baseline = await readToken();
    expect(baseline.matches).toBe(false);
    await page.emulateMedia({ contrast: "more" });
    const strengthened = await readToken();
    expect(strengthened.matches).toBe(true);
    expect(strengthened.fgMuted.length).toBeGreaterThan(0);
    expect(strengthened.fgMuted).not.toBe(baseline.fgMuted);
  });
});
