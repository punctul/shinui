import { expect, test } from "@playwright/test";

test.describe("virtualization performance", () => {
  test("virtual list keeps a bounded DOM while scrolling 1,000 rows", async ({ page }) => {
    await page.goto("/docs/components/virtual-list");
    // Let hydration settle: the playground remounts during the client boundary
    // handoff and the SSR node is not the one the virtualizer ultimately owns.
    await page.waitForTimeout(500);

    const list = page.locator(".shin-virtual-list").first();
    await expect(list).toBeVisible();
    await list.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const initialCount = await list.locator(".shin-virtual-item").count();
    expect(initialCount).toBeGreaterThan(0);
    expect(initialCount).toBeLessThan(40);

    await list.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(page.getByText("Virtual Record #1000")).toBeVisible();

    const finalCount = await list.locator(".shin-virtual-item").count();
    expect(finalCount).toBeGreaterThan(0);
    expect(finalCount).toBeLessThan(40);
  });

  test("infinite list loads more records on scroll", async ({ page }) => {
    await page.goto("/docs/components/virtual-list");

    const label = page.getByText(/InfiniteList — \d+ \/ 120 loaded/);
    await expect(label).toContainText("30 / 120");

    const infinite = page.locator(".shin-virtual-list").nth(1);
    await expect(infinite).toBeVisible();
    await page.waitForTimeout(300);
    await infinite.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });

    await expect(label).toContainText("60 / 120", { timeout: 15_000 });
  });

  test("virtual table keeps a bounded row count with 120 rows", async ({ page }) => {
    await page.goto("/docs/components/data-table");

    const container = page.locator(".shin-table-virtual-container");
    await expect(container).toBeVisible();

    // Spacer rows are included; the real row count stays bounded by the window.
    const initialRows = await container.locator("tbody tr").count();
    expect(initialRows).toBeGreaterThan(0);
    expect(initialRows).toBeLessThan(60);

    await container.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(container.getByText("Search Node #20")).toBeVisible();

    const finalRows = await container.locator("tbody tr").count();
    expect(finalRows).toBeGreaterThan(0);
    expect(finalRows).toBeLessThan(60);
  });
});
