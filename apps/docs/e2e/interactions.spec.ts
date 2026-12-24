import { expect, test } from "@playwright/test";

test.describe("overlay interactions", () => {
  test("scatter chart renders axis titles, series legend, and bubble-size legend", async ({
    page,
  }) => {
    await page.goto("/docs/components/scatter-chart", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const axisLabels = page.locator(".shin-scatter-chart-axis-label");
    await expect(axisLabels).toHaveCount(2);
    await expect(axisLabels.filter({ hasText: "Memory footprint" })).toBeVisible();
    await expect(axisLabels.filter({ hasText: "Speed score" })).toBeVisible();

    await expect(page.locator(".shin-chart-legend-item")).toHaveCount(3);
    await expect(page.locator(".shin-scatter-chart-size-legend-item")).toHaveCount(3);
  });

  test("donut and radial charts render the shared chart legend", async ({ page }) => {
    await page.goto("/docs/components/donut-chart", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    const donutLegend = page.locator(".shin-donut-chart-container .shin-chart-legend");
    await expect(donutLegend).toBeVisible();
    await expect(donutLegend.locator(".shin-chart-legend-item")).toHaveCount(4);
    await expect(donutLegend.getByText("Engineering")).toBeVisible();
    await expect(donutLegend.getByText("45%")).toBeVisible();

    await page.goto("/docs/components/radial-bar-chart", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    const radialLegend = page.locator(".shin-radial-bar-chart-container .shin-chart-legend");
    await expect(radialLegend).toBeVisible();
    await expect(radialLegend.locator(".shin-chart-legend-item")).toHaveCount(4);
    await expect(radialLegend.getByText("Move (Active Calories)")).toBeVisible();
    await expect(radialLegend.getByText("87%")).toBeVisible();
  });

  test("navbar hides on scroll down on landing, reveals on scroll up, and stays pinned on docs", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const navbar = page.locator("header.shin-navbar");
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");

    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(navbar).toHaveAttribute("data-hidden", "true");
    await expect(navbar).toHaveAttribute("inert", "");

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");
    await expect(navbar).not.toHaveAttribute("inert", "");

    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");
  });

  test("modal opens modally, closes on Escape and backdrop click", async ({ page }) => {
    await page.goto("/docs/components/modal");

    const trigger = page.getByRole("button", { name: "Open Modal" });
    await trigger.click();

    const dialog = page.locator("dialog.shin-modal[open]");
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Confirm Action" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.shin-modal[open]")).toHaveCount(0);

    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(8, 8);
    await expect(page.locator("dialog.shin-modal[open]")).toHaveCount(0);
  });

  test("popover opens anchored and light-dismisses on Escape and outside click", async ({
    page,
  }) => {
    await page.goto("/docs/components/popover");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("button", { name: "Open Popover Info" });
    await trigger.click();
    const popover = page.locator(".shin-popover-content");
    await expect(popover.getByRole("heading", { name: "Anchored Floating" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);

    await trigger.click();
    await expect(popover.getByRole("heading", { name: "Anchored Floating" })).toBeVisible();
    await page.mouse.click(8, 8);
    await expect(popover).toHaveCount(0);
  });

  test("dropdown menu roves focus with the keyboard and closes on Escape", async ({ page }) => {
    await page.goto("/docs/components/dropdown-menu");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "Actions Menu" }).click();
    await expect(page.getByRole("menu")).toBeVisible();

    const items = page.getByRole("menuitem");
    await expect(items.first()).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(items.nth(1)).toBeFocused();

    await page.keyboard.press("End");
    await expect(items.last()).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  });

  test("select opens, selects an option, and updates the trigger", async ({ page }) => {
    await page.goto("/docs/components/select");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("combobox").first();
    await trigger.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.getByRole("option", { name: "Singapore (ap-southeast-1)" }).click();

    await expect(trigger).toContainText("Singapore (ap-southeast-1)");
  });

  test("combobox filters options and updates the selected value", async ({ page }) => {
    await page.goto("/docs/components/combobox");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("combobox").first();
    await trigger.click();
    await expect(page.getByRole("group", { name: "Frameworks" })).toBeVisible();
    await expect(page.getByRole("group", { name: "Runtimes" })).toBeVisible();
    const search = page.getByPlaceholder("Search framework...");
    await search.fill("vite");

    await expect(page.getByRole("option", { name: "Vite 6" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Next.js 16 (App Router)" })).toHaveCount(0);

    await page.getByRole("option", { name: "Vite 6" }).click();
    await expect(trigger).toContainText("Vite 6");
  });

  test("date picker opens a calendar and applies a day selection", async ({ page }) => {
    await page.goto("/docs/components/date-picker");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("button", { name: "Target date picker" });
    const before = (await trigger.textContent()) ?? "";

    await trigger.click();
    await expect(page.locator(".shin-calendar-grid")).toBeVisible();

    const today = new Date().getDate();
    const targetDay = today === 1 ? "2" : "1";
    await page
      .locator('.shin-calendar-day:not([data-outside="true"])')
      .filter({ hasText: new RegExp(`^${targetDay}$`) })
      .first()
      .click();

    await expect(page.locator(".shin-calendar-grid")).toHaveCount(0);
    await expect(trigger).not.toHaveText(before);
  });

  test("date time picker keeps the popover open and applies a time", async ({ page }) => {
    await page.goto("/docs/components/date-time-picker");
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("button", { name: "Event date and time" });
    const before = (await trigger.textContent()) ?? "";

    await trigger.click();
    await expect(page.locator(".shin-calendar-grid")).toBeVisible();

    const today = new Date().getDate();
    const targetDay = today === 1 ? "2" : "1";
    await page
      .locator('.shin-calendar-day:not([data-outside="true"])')
      .filter({ hasText: new RegExp(`^${targetDay}$`) })
      .first()
      .click();

    // The popover must stay open until the time is set and Done is pressed.
    await expect(page.locator(".shin-calendar-grid")).toBeVisible();

    await page.getByLabel("Time", { exact: true }).fill("14:30");
    await page.getByRole("button", { name: "Done" }).click();

    await expect(page.locator(".shin-calendar-grid")).toHaveCount(0);
    await expect(trigger).not.toHaveText(before);
    await expect(trigger).toContainText("2:30");
  });

  test("mobile navigation dialog opens, focuses, and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/components/button", {
      waitUntil: "domcontentloaded",
    });
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("button", {
      name: "Open documentation navigation",
    });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", {
      name: "Documentation",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Button" })).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close documentation navigation" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.shin-docs-mobile-nav[open]")).toHaveCount(0);
    await expect(dialog.getByRole("link", { name: "Button" })).toHaveCount(0);
  });

  test("mobile site navigation opens on overview routes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Allow hydration to attach the trigger handler before clicking.
    await page.waitForTimeout(500);

    const trigger = page.getByRole("button", {
      name: "Open site navigation",
    });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-controls", "site-mobile-nav");
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Navigation" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Docs" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.shin-docs-mobile-nav[open]")).toHaveCount(0);
  });

  test("segmented RadioGroup variants keep native radio semantics", async ({ page }) => {
    await page.goto("/docs/components/radio-group", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(500);

    const variantControl = page.getByRole("radiogroup", { name: "variant" });
    await expect(variantControl).toBeVisible();
    await variantControl.getByRole("radio", { name: "soft" }).check();

    const preview = page
      .locator('.shin-radio-group[data-variant="soft"]')
      .filter({ hasText: "Light theme" });
    await expect(preview).toBeVisible();
    await expect(preview.locator(".shin-radio-circle").first()).toBeHidden();
    await expect(preview.locator(".shin-radio-indicator")).toHaveCSS("opacity", "1");
    await expect(preview.getByRole("radio", { name: "System preference" })).toBeChecked();

    await preview.getByRole("radio", { name: "Dark theme" }).check();
    await expect(preview.getByRole("radio", { name: "Dark theme" })).toBeChecked();

    await variantControl.getByRole("radio", { name: "outline" }).check();
    const outline = page
      .locator('.shin-radio-group[data-variant="outline"]')
      .filter({ hasText: "Light theme" });
    await expect(outline).toBeVisible();
    await expect(outline.locator(".shin-radio-indicator")).toHaveCount(0);
    await expect(outline.getByRole("radio", { name: "System preference" })).toBeChecked();
  });

  test("command palette opens with the hotkey, filters, and closes", async ({ page }) => {
    await page.goto("/docs/components/button");

    // useHotkey resolves "mod" via userAgentData.platform (falling back to
    // navigator.platform), so detect the same way the hook does.
    const isMac = await page.evaluate(() => {
      const nav = navigator as Navigator & {
        userAgentData?: { platform?: string };
      };
      return /mac/i.test(nav.userAgentData?.platform || nav.platform || "");
    });
    const hotkey = isMac ? "Meta+k" : "Control+k";

    const input = page.getByPlaceholder("Search components, hooks, or guides...");
    await expect(async () => {
      await page.keyboard.press(hotkey);
      await expect(input).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });

    await input.fill("virtual list");
    await expect(page.getByRole("option", { name: /VirtualList/ }).first()).toBeVisible();

    await page.keyboard.press("Escape");
    // The dialog stays mounted (native <dialog> exit animation), so assert the
    // closed state instead of an unmount.
    await expect(page.locator("dialog.shin-command-modal[open]")).toHaveCount(0);
    await expect(input).toBeHidden();
  });

  test("theme toggle switches modes and persists across reloads", async ({ page }) => {
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Switch to dark mode" });
    await toggle.click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("toast renders exactly once per dispatch", async ({ page }) => {
    await page.goto("/docs/components/toast");
    // Allow hydration to attach the dispatch handler before clicking.
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: "Success Toast" }).click();
    await expect(page.getByText("Action completed").first()).toBeVisible();
    await expect(
      page.getByText("safely saved to the cloud", { exact: false }).first(),
    ).toBeVisible();

    // One dispatch = one deck = one card: duplicate Toaster mounts must not paint twice.
    await expect(page.locator(".shin-toaster")).toHaveCount(1);
    await expect(page.locator(".shin-toast")).toHaveCount(1);
  });

  test("playground state is mirrored in the URL, restored on reload, and cleared by Reset", async ({
    page,
  }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const density = page.getByRole("radiogroup", { name: "density" });
    await density.getByRole("radio", { name: "compact" }).check();
    await expect(page).toHaveURL(/density=compact/);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(density.getByRole("radio", { name: "compact" })).toBeChecked();

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page).not.toHaveURL(/density=/);
    await expect(density.getByRole("radio", { name: "default" })).toBeChecked();
  });

  test("copy page action copies a Markdown reference", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const copyButton = page.getByTestId("copy-page-markdown");
    await copyButton.click();
    await expect(copyButton).toContainText("Copied");

    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("# Button");
    expect(copied).toContain("## Props");
  });

  test("playground share button copies the current configuration link", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    await page
      .getByRole("radiogroup", { name: "density" })
      .getByRole("radio", { name: "compact" })
      .check();
    await expect(page).toHaveURL(/density=compact/);

    await page.getByTestId("playground-share").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("/docs/components/button?density=compact");
    await expect(page.getByTestId("playground-share")).toHaveAttribute(
      "aria-label",
      "Playground link copied",
    );
  });

  test("command palette matches capabilities, not only titles", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });

    const isMac = await page.evaluate(() => {
      const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
      return /mac/i.test(nav.userAgentData?.platform || nav.platform || "");
    });

    const input = page.getByPlaceholder("Search components, hooks, or guides...");
    await expect(async () => {
      await page.keyboard.press(isMac ? "Meta+k" : "Control+k");
      await expect(input).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });

    await input.fill("validation");
    await expect(page.getByRole("option", { name: /Form & Validation/ })).toBeVisible();

    await input.fill("virtualization");
    await expect(page.getByRole("option", { name: /VirtualList/ }).first()).toBeVisible();
  });

  test("recently visited pages appear in the command palette", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const isMac = await page.evaluate(() => {
      const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
      return /mac/i.test(nav.userAgentData?.platform || nav.platform || "");
    });
    await page.keyboard.press(isMac ? "Meta+k" : "Control+k");

    const recentGroup = page.getByRole("group", { name: "Recently visited" });
    await expect(recentGroup).toBeVisible({ timeout: 15_000 });
    await expect(recentGroup.getByRole("option", { name: "Button" })).toBeVisible();
  });

  test("opens search with / and the shortcut reference with ?", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);

    await page.keyboard.press("/");
    const input = page.getByPlaceholder("Search components, hooks, or guides...");
    await expect(input).toBeVisible();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);

    await page.keyboard.press("Shift+Slash");
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("opens keyboard shortcuts from the command palette after it closes", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: /Search docs/ }).click();
    const input = page.getByPlaceholder("Search components, hooks, or guides...");
    await expect(input).toBeVisible();
    await input.fill("keyboard");
    await page.getByRole("option", { name: /Keyboard shortcuts/ }).click();

    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(dialog).toBeVisible();
    await expect(page.locator("dialog.shin-command-modal[open]")).toHaveCount(0);
  });

  test("data table column visibility popover hides a column", async ({ page }) => {
    await page.goto("/docs/components/data-table", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    await page.getByRole("button", { name: /Columns/ }).click();
    await page.getByRole("checkbox", { name: "Region" }).click();
    await expect(page.getByRole("columnheader", { name: "Region" })).toHaveCount(0);
    await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
  });

  test("benchmark list reports live DOM rows and exposes the item-count state", async ({
    page,
  }) => {
    await page.goto("/docs/benchmarks", { waitUntil: "domcontentloaded" });

    await expect(page.getByText("DOM rows")).toBeVisible();
    // Allow hydration to attach the toggle handlers before clicking.
    await page.waitForTimeout(500);
    await expect
      .poll(async () => page.locator(".shin-virtual-track [data-index]").count())
      .toBeGreaterThan(0);

    const rendered = await page.locator(".shin-virtual-track [data-index]").count();
    expect(rendered).toBeLessThan(200);

    const tenThousand = page.getByRole("button", { name: "10,000" });
    await tenThousand.click();
    await expect(tenThousand).toHaveAttribute("aria-pressed", "true");
  });
});
