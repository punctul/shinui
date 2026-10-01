import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "../content/registry";

const PAGES = [
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/architecture",
  "/docs/principles",
  "/docs/performance",
  "/docs/theming",
  "/docs/cli",
  "/docs/accessibility",
  "/docs/comparison",
  "/docs/roadmap",
  "/docs/faq",
  "/docs/components",
  "/docs/hooks",
  "/docs/benchmarks",
  "/docs/motion",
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

  test("keyboard shortcuts dialog is accessible and focuses its close control", async ({
    page,
  }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.locator("h1").first().waitFor();
    await page.waitForTimeout(500);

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
