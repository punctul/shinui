import { expect, type Page, test } from "@playwright/test";

// Visual regression is opt-in via VISUAL=1. Baselines should be generated in the
// CI Playwright container (Linux, matching the CI runner) and committed:
//   bunx playwright test visual.spec.ts --update-snapshots
const SHOTS = [
  "button",
  "card",
  "data-table",
  "line-chart",
  "area-chart",
  "bar-chart",
  "scatter-chart",
  "candlestick-chart",
  "donut-chart",
  "radial-bar-chart",
  "gauge-chart",
  "heatmap-chart",
  "funnel-chart",
  "treemap-chart",
  "radar-chart",
  "sparkline",
];

async function setDarkTheme(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.localStorage.setItem("shinui-theme", "dark");
  });
}

test.describe("visual regression (playgrounds)", () => {
  for (const slug of SHOTS) {
    test(`light: ${slug}`, async ({ page }) => {
      await page.goto(`/docs/components/${slug}`);
      const card = page.getByTestId("playground-card").first();
      await expect(card).toBeVisible();
      await expect(card).toHaveScreenshot(`${slug}-light.png`, {
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.02,
      });
    });

    test(`dark: ${slug}`, async ({ page }) => {
      await setDarkTheme(page);
      await page.goto(`/docs/components/${slug}`);
      const card = page.getByTestId("playground-card").first();
      await expect(card).toBeVisible();
      await expect(card).toHaveScreenshot(`${slug}-dark.png`, {
        animations: "disabled",
        caret: "hide",
        maxDiffPixelRatio: 0.02,
      });
    });
  }

  test("mobile: horizontal ScrollArea affordance", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/components/scatter-chart");
    const area = page.locator('.shin-scroll-area[data-orientation="horizontal"]').first();
    await expect(area).toBeVisible();
    await expect(area).toHaveScreenshot("scroll-area-horizontal-mobile.png", {
      caret: "hide",
      maxDiffPixelRatio: 0.02,
    });
  });

  test("mobile: visible chart data table scrolls inside its wrapper", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto("/docs/components/heatmap-chart?showDataTable=true");
    const table = page.locator(".shin-chart-data-table-scroll").first();
    await expect(table).toBeVisible();
    await expect(table).toHaveScreenshot("chart-data-table-mobile.png", {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.02,
    });
  });
});
