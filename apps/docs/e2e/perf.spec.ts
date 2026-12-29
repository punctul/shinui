import { expect, test } from "@playwright/test";
import { waitForHydration } from "./helpers";

test.describe("virtualization performance", () => {
  test("virtual list keeps a bounded DOM while scrolling 1,000 rows", async ({ page }) => {
    await page.goto("/docs/components/virtual-list");
    await waitForHydration(page);

    const list = page.locator(".shin-virtual-list").first();
    await expect(list).toBeVisible();
    await list.scrollIntoViewIfNeeded();
    await expect.poll(async () => list.locator(".shin-virtual-item").count()).toBeGreaterThan(0);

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
    await waitForHydration(page);

    const label = page.getByText(/InfiniteList — \d+ \/ 120 loaded/);
    await expect(label).toContainText("30 / 120");

    const infinite = page.locator(".shin-virtual-list").nth(1);
    await expect(infinite).toBeVisible();
    await infinite.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });

    await expect(label).toContainText("60 / 120", { timeout: 15_000 });
  });

  test("virtual table keeps a bounded row count with 120 rows", async ({ page }) => {
    await page.goto("/docs/components/data-table");
    await waitForHydration(page);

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

  test("virtual table rows do not jump while scrolling", async ({ page }) => {
    await page.goto("/docs/components/data-table");
    await waitForHydration(page);

    const container = page.locator(".shin-table-virtual-container");
    await container.scrollIntoViewIfNeeded();

    // Distance of the first visible row from where a constant row height puts it.
    const offsetAt = (scrollTop: number) =>
      container.evaluate(async (element, top) => {
        element.scrollTop = top;
        await new Promise((resolve) => setTimeout(resolve, 100));
        const row = [...element.querySelectorAll<HTMLElement>("tbody tr[data-row-id]")].find(
          (node) => node.getBoundingClientRect().bottom > element.getBoundingClientRect().top + 40,
        );
        if (!row) return Number.NaN;
        const { top: rowTop, height } = row.getBoundingClientRect();
        const index = Number(row.dataset.index);
        return rowTop - element.getBoundingClientRect().top - (index * height - element.scrollTop);
      }, scrollTop);

    const baseline = await offsetAt(200);
    for (const top of [400, 900, 1800, 900, 400]) {
      expect(Math.abs((await offsetAt(top)) - baseline)).toBeLessThan(2);
    }
  });

  test("a 250,000 row server grid keeps a bounded DOM and loads the end", async ({ page }) => {
    await page.goto("/docs/recipes/server-grid");
    await waitForHydration(page);

    const container = page.getByRole("region", { name: "250,000 events" });
    await container.scrollIntoViewIfNeeded();
    await expect(container.getByRole("cell", { name: "1", exact: true })).toBeVisible();

    await container.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(container.getByRole("cell", { name: "250000", exact: true })).toBeVisible();
    expect(await container.locator("tbody tr").count()).toBeLessThan(60);
  });
});
