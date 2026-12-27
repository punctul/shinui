import { expect, type Page } from "@playwright/test";

/**
 * Waits for the root layout's hydration marker so tests can interact with
 * client components without arbitrary sleeps.
 */
export async function waitForHydration(page: Page): Promise<void> {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}
