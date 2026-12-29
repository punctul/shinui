import { expect, test } from "@playwright/test";
import { waitForHydration } from "./helpers";

test.describe("overlay interactions", () => {
  test("horizontal ScrollArea keeps a visible scrollbar affordance when content overflows", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/components/scatter-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const area = page.locator('.shin-scroll-area[data-orientation="horizontal"]').first();
    await expect(area).toBeVisible();
    const metrics = await area.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        overflows: node.scrollWidth > node.clientWidth,
        scrollbarColor: style.scrollbarColor,
        maskImage: style.maskImage,
      };
    });
    expect(metrics.overflows).toBe(true);
    expect(metrics.scrollbarColor).not.toBe("transparent transparent");
    // Playwright's shared config runs with reduced motion, which disables the scroll fade.
    expect(metrics.maskImage).toBe("none");
  });

  test("horizontal ScrollArea fades clipped inline edges when motion is allowed", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/components/scatter-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const area = page.locator('.shin-scroll-area[data-orientation="horizontal"]').first();
    await expect(area).toBeVisible();
    const style = await area.evaluate((node) => {
      const computed = getComputedStyle(node);
      return {
        maskImage: computed.maskImage,
        animationName: computed.animationName,
        animationTimeline: computed.animationTimeline,
      };
    });
    expect(style.maskImage).toContain("linear-gradient");
    expect(style.animationName).toContain("shin-scroll-fade-start-in");
    expect(style.animationName).toContain("shin-scroll-fade-end-out");
    expect(style.animationTimeline).toContain("scroll");

    const before = await area.evaluate((node) => {
      const computed = getComputedStyle(node);
      return {
        start: computed.getPropertyValue("--shin-scroll-fade-start"),
        end: computed.getPropertyValue("--shin-scroll-fade-end"),
      };
    });
    await area.evaluate((node) => {
      node.scrollLeft = node.scrollWidth;
    });
    await expect
      .poll(async () =>
        Number.parseFloat(
          await area.evaluate((node) =>
            getComputedStyle(node).getPropertyValue("--shin-scroll-fade-start"),
          ),
        ),
      )
      .toBeGreaterThan(0);
    const after = await area.evaluate((node) => {
      const computed = getComputedStyle(node);
      return {
        start: computed.getPropertyValue("--shin-scroll-fade-start"),
        end: computed.getPropertyValue("--shin-scroll-fade-end"),
      };
    });
    expect(Number.parseFloat(before.start)).toBe(0);
    expect(Number.parseFloat(before.end)).toBeGreaterThan(0);
    expect(Number.parseFloat(after.start)).toBeGreaterThan(0);
    expect(Number.parseFloat(after.end)).toBeLessThan(Number.parseFloat(before.end));
  });

  test("visible chart data tables scroll inside their wrapper on narrow screens", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto("/docs/components/heatmap-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const baselineWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    await page.goto("/docs/components/heatmap-chart?showDataTable=true", {
      waitUntil: "domcontentloaded",
    });
    await waitForHydration(page);
    const wrapper = page.locator(".shin-chart-data-table-scroll").first();
    await expect(wrapper).toBeVisible();
    const metrics = await wrapper.evaluate((node) => ({
      overflowX: getComputedStyle(node).overflowX,
      scrollWidth: node.scrollWidth,
      clientWidth: node.clientWidth,
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }));
    expect(metrics.overflowX).toBe("auto");
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
    expect(metrics.pageWidth).toBeLessThanOrEqual(
      Math.max(baselineWidth, metrics.viewportWidth) + 1,
    );
    await expect(wrapper).toHaveAttribute("role", "region");
    await expect(wrapper).toHaveAttribute("tabindex", "0");
    await wrapper.focus();
    await expect(wrapper).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => wrapper.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  });

  test("scatter chart renders marker shapes, patterns, axis titles, series legend, and bubble-size legend", async ({
    page,
  }) => {
    await page.goto("/docs/components/scatter-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const axisLabels = page.locator(".shin-scatter-chart-axis-label");
    await expect(axisLabels).toHaveCount(2);
    await expect(axisLabels.filter({ hasText: "Memory footprint" })).toBeVisible();
    await expect(axisLabels.filter({ hasText: "Speed score" })).toBeVisible();

    await expect(page.locator(".shin-chart-legend-item")).toHaveCount(3);
    await expect(page.locator(".shin-scatter-chart-size-legend-item")).toHaveCount(3);
    await expect(page.locator(".shin-scatter-chart-dot[data-shape='circle']")).not.toHaveCount(0);
    await expect(page.locator(".shin-scatter-chart-dot[data-shape='square']")).not.toHaveCount(0);
    await expect(page.locator(".shin-scatter-chart-dot[data-shape='diamond']")).not.toHaveCount(0);
    await expect(page.locator(".shin-scatter-chart-dot[data-pattern='4']")).not.toHaveCount(0);
  });

  test("donut and radial charts render the shared chart legend", async ({ page }) => {
    await page.goto("/docs/components/donut-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const donutLegend = page.locator(".shin-donut-chart-container .shin-chart-legend");
    await expect(donutLegend).toBeVisible();
    await expect(donutLegend.locator(".shin-chart-legend-item")).toHaveCount(4);
    await expect(donutLegend.getByText("Engineering")).toBeVisible();
    await expect(donutLegend.getByText("45%")).toBeVisible();

    await page.goto("/docs/components/radial-bar-chart", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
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
    await waitForHydration(page);

    const navbar = page.locator("header.shin-navbar");
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");

    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(navbar).toHaveAttribute("data-hidden", "true");
    await expect(navbar).toHaveAttribute("inert", "");

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");
    await expect(navbar).not.toHaveAttribute("inert", "");

    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await page.evaluate(() => window.scrollTo(0, 1000));
    await expect(navbar).not.toHaveAttribute("data-hidden", "true");
  });

  test("modal opens modally, closes on Escape and backdrop click", async ({ page }) => {
    await page.goto("/docs/components/modal", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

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
    await waitForHydration(page);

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
    await waitForHydration(page);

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
    await waitForHydration(page);

    const trigger = page.getByRole("combobox").first();
    await trigger.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await page.getByRole("option", { name: "Singapore (ap-southeast-1)" }).click();

    await expect(trigger).toContainText("Singapore (ap-southeast-1)");
  });

  test("combobox filters options and updates the selected value", async ({ page }) => {
    await page.goto("/docs/components/combobox");
    // Allow hydration to attach the trigger handler before clicking.
    await waitForHydration(page);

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
    await waitForHydration(page);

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
    await waitForHydration(page);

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
    await waitForHydration(page);

    const trigger = page.getByRole("button", {
      name: "Open documentation navigation",
    });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", {
      name: "Documentation",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: /^Button(?:\s+RSC)?$/ })).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Close documentation navigation" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(dialog.getByRole("link", { name: /^Button(?:\s+RSC)?$/ })).toHaveCount(0);
  });

  test("mobile site navigation opens on overview routes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Allow hydration to attach the trigger handler before clicking.
    await waitForHydration(page);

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
    await expect(dialog).toBeHidden();
  });

  test("unknown docs route falls back to the site mobile navigation", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/docs/not-a-real-route", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBe(404);
    await waitForHydration(page);

    const trigger = page.getByRole("button", { name: "Open site navigation" });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-controls", "site-mobile-nav");
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Navigation" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Docs" })).toBeVisible();
  });

  test("segmented RadioGroup variants keep native radio semantics", async ({ page }) => {
    await page.goto("/docs/components/radio-group", {
      waitUntil: "domcontentloaded",
    });
    await waitForHydration(page);

    const variantControl = page.locator('.shin-toggle-group[aria-label="variant"]');
    await expect(variantControl).toBeVisible();
    await variantControl.getByRole("button", { name: "soft" }).click();

    const preview = page
      .locator('.shin-radio-group[data-variant="soft"]')
      .filter({ hasText: "Light theme" });
    await expect(preview).toBeVisible();
    await expect(preview.locator(".shin-radio-circle").first()).toBeHidden();
    await expect(preview.locator(".shin-radio-indicator")).toHaveCSS("opacity", "1");
    await expect(preview.getByRole("radio", { name: "System preference" })).toBeChecked();

    await preview.getByRole("radio", { name: "Dark theme" }).check();
    await expect(preview.getByRole("radio", { name: "Dark theme" })).toBeChecked();

    await variantControl.getByRole("button", { name: "outline" }).click();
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
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const trigger = page.getByRole("button", { name: /^Theme: System\./ });
    await trigger.click();
    await page.getByRole("menuitemradio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem("shinui-theme"))).toBe("dark");

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: /^Theme: Dark\./ })).toBeVisible();

    await page.getByRole("button", { name: /^Theme: Dark\./ }).click();
    await page.getByRole("menuitemradio", { name: "Light" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem("shinui-theme"))).toBe("light");

    await page.emulateMedia({ colorScheme: "dark" });
    await page.getByRole("button", { name: /^Theme: Light\./ }).click();
    await page.getByRole("menuitemradio", { name: "System" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.getItem("shinui-theme"))).toBe("system");
    await expect(page.getByRole("button", { name: /^Theme: System\./ })).toBeVisible();
  });

  test("toast renders exactly once per dispatch", async ({ page }) => {
    await page.goto("/docs/components/toast");
    // Allow hydration to attach the dispatch handler before clicking.
    await waitForHydration(page);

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
    await waitForHydration(page);

    const density = page.getByRole("group", { name: "density" });
    await density.getByRole("button", { name: "compact" }).click();
    await expect(page).toHaveURL(/density=compact/);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(density.getByRole("button", { name: "compact" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page).not.toHaveURL(/density=/);
    await expect(density.getByRole("button", { name: "default" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("copy page action copies a Markdown reference", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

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
    await waitForHydration(page);

    await page
      .getByRole("group", { name: "density" })
      .getByRole("button", { name: "compact" })
      .click();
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
    await waitForHydration(page);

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
    await waitForHydration(page);

    await page.keyboard.press("/");
    const input = page.getByPlaceholder("Search components, hooks, or guides...");
    await expect(input).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(input).toBeHidden();

    await page.keyboard.press("Shift+Slash");
    const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("opens keyboard shortcuts from the command palette after it closes", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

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
    await waitForHydration(page);

    await page.getByRole("button", { name: /Columns/ }).click();
    await page.getByRole("checkbox", { name: "Region" }).click();
    await expect(page.getByRole("columnheader", { name: "Region" })).toHaveCount(0);
    await expect(page.getByRole("columnheader", { name: "Status" })).toBeVisible();
  });

  test("data table server mode pages through rows it does not hold", async ({ page }) => {
    await page.goto("/docs/components/data-table", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const pagination = page.getByRole("navigation", { name: "Table pagination" });
    await expect(page.getByText("Page 1 of 200 (1000 results)")).toBeVisible();
    await pagination.getByRole("button", { name: "Next page" }).click();
    await expect(page.getByText("Page 2 of 200 (1000 results)")).toBeVisible();
    const demo = page.locator(".shin-data-table-wrapper").filter({ has: pagination });
    await expect(demo.getByRole("cell", { name: "Search Node", exact: true })).toBeVisible();
  });

  test("server grid keeps sort, search, and page in the URL", async ({ page }) => {
    await page.goto("/docs/recipes/server-grid", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const orders = page.getByRole("table").first();
    const rows = orders.locator("tbody tr");
    const header = orders.getByRole("columnheader", { name: /Amount/ });

    await page.getByRole("button", { name: "Sort by Amount" }).click();
    await expect(page).toHaveURL(/\?sort=amount$/);
    await page.getByRole("button", { name: "Next page" }).click();
    await expect(page).toHaveURL(/page=2&sort=amount$/);

    await page.reload();
    await waitForHydration(page);
    await expect(header).toHaveAttribute("aria-sort", "ascending");
    await expect(page.getByText("Page 2 of 100 (1000 results)")).toBeVisible();
    await expect(rows).toHaveCount(10);

    await page.goBack();
    await expect(page.getByText("Page 1 of 100 (1000 results)")).toBeVisible();

    await page.getByRole("searchbox", { name: "Search orders" }).fill("da nang");
    await expect(page).toHaveURL(/sort=amount&q=da\+nang$/);
    await expect(rows.first()).toContainText("Đà Nẵng Foods");
  });

  test("data table groups collapse from the keyboard", async ({ page }) => {
    await page.goto("/docs/components/data-table", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const group = page.getByRole("button", { name: "Team: Platform (2)" });
    await expect(page.getByRole("cell", { name: "Build farm" })).toBeVisible();
    await group.press("Enter");
    await expect(group).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("cell", { name: "Build farm" })).toHaveCount(0);
  });

  test("server grid reports a failed load and recovers on retry", async ({ page }) => {
    await page.goto("/docs/recipes/server-grid", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    await page.getByRole("button", { name: "Simulate a failure" }).click();
    const alert = page.getByRole("alert").filter({ hasText: "did not respond" });
    await expect(alert).toBeVisible();
    await alert.getByRole("button", { name: "Retry" }).click();
    await expect(alert).toHaveCount(0);
  });

  test("deployment row opens its log and configuration diff", async ({ page }) => {
    await page.goto("/docs/recipes/deployments?q=failed", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    await page.getByRole("button", { name: "Expand row" }).first().click();
    await expect(page.getByRole("list", { name: "Log output" })).toContainText("failed after");
    const diff = page.getByRole("region", { name: "File changes" });
    await expect(diff).toContainText("replicas: 4");
  });

  test("benchmark list reports live DOM rows and exposes the item-count state", async ({
    page,
  }) => {
    await page.goto("/docs/benchmarks", { waitUntil: "domcontentloaded" });

    await expect(page.getByText("DOM rows")).toBeVisible();
    // Allow hydration to attach the toggle handlers before clicking.
    await waitForHydration(page);
    await expect
      .poll(async () => page.locator(".shin-virtual-track [data-index]").count())
      .toBeGreaterThan(0);

    const rendered = await page.locator(".shin-virtual-track [data-index]").count();
    expect(rendered).toBeLessThan(200);

    const tenThousand = page.getByRole("button", { name: "10,000" });
    await tenThousand.click();
    await expect(tenThousand).toHaveAttribute("aria-pressed", "true");
  });

  test("theme studio applies presets and density to the preview and exported CSS", async ({
    page,
  }) => {
    await page.goto("/docs/theme-studio", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const preview = page.getByTestId("theme-studio-preview");
    await expect(preview).toHaveAttribute("data-density", "default");

    await page.getByRole("button", { name: "Violet" }).click();
    await expect
      .poll(() =>
        preview.evaluate((node) =>
          (node as HTMLElement).style.getPropertyValue("--shin-primary").trim(),
        ),
      )
      .toBe("oklch(0.52 0.20 285)");

    const density = page.getByRole("group", { name: "Density" });
    await density.getByRole("button", { name: "Compact" }).click();
    await expect(preview).toHaveAttribute("data-density", "compact");

    const cssCode = page.locator(".shin-codeblock").first();
    await expect(cssCode).toContainText("--shin-primary: oklch(0.52 0.20 285);");
    await expect(cssCode).toContainText("--shin-radius-md: 10px;");
  });

  test("observability recipe filters logs by level and search", async ({ page }) => {
    await page.goto("/docs/recipes/observability", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const status = page.getByRole("status").filter({ hasText: "Showing" });
    await expect(status).toHaveText("Showing 5,000 of 5,000 events");

    const levelFilter = page.getByRole("group", { name: "Filter by level" });
    await levelFilter.getByRole("button", { name: "Error", exact: true }).click();
    await expect(status).not.toHaveText("Showing 5,000 of 5,000 events");

    const filteredText = (await status.textContent()) ?? "";
    const match = filteredText.match(/Showing ([\d,]+) of 5,000 events/);
    expect(match).not.toBeNull();
    const filteredCount = Number((match?.[1] ?? "0").replace(/,/g, ""));
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(5000);

    const rows = page.locator(".shin-docs-log-row[data-level]");
    await expect(rows.first()).toBeVisible();
    const nonErrorRows = await rows.evaluateAll(
      (nodes) => nodes.filter((node) => node.getAttribute("data-level") !== "error").length,
    );
    expect(nonErrorRows).toBe(0);

    await page.getByLabel("Search log messages").fill("zzzz-no-such-event");
    await expect(status).toHaveText("Showing 0 of 5,000 events");
    await expect(page.getByText("No matching events")).toBeVisible();
  });

  test("playground snippet toggles between package and CLI formats", async ({ page }) => {
    await page.goto("/docs/components/badge", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const codeBlock = page.locator(".shin-codeblock").first();
    await expect(codeBlock).toContainText('import { Badge } from "@punctul/core/badge";');

    const format = page.getByRole("group", { name: "Snippet format" });
    await format.getByRole("button", { name: "CLI" }).click();
    await expect(codeBlock).toContainText("bunx shinui add badge");
    await expect(codeBlock).not.toContainText('import { Badge } from "@punctul/core/badge";');

    await format.getByRole("button", { name: "Package" }).click();
    await expect(codeBlock).toContainText('import { Badge } from "@punctul/core/badge";');
  });

  test("playground per-control reset restores a single prop and URL", async ({ page }) => {
    await page.goto("/docs/components/button", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const variant = page.getByRole("group", { name: "variant" });
    await variant.getByRole("button", { name: "outline" }).click();
    await expect(page).toHaveURL(/variant=outline/);
    await expect(variant.getByRole("button", { name: "outline" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const restore = page.getByRole("button", { name: "Restore variant to default" });
    await expect(restore).toBeVisible();
    await restore.click();

    await expect(variant.getByRole("button", { name: "solid" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(variant.getByRole("button", { name: "outline" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(restore).toHaveCount(0);
    await expect(page).not.toHaveURL(/variant=/);
  });

  test("theme studio accent token and display font follow presets and tokens", async ({ page }) => {
    await page.goto("/docs/theme-studio", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    const cssCode = page.locator(".shin-codeblock").first();
    await expect(cssCode).toContainText("--shin-accent: oklch(0.52 0.22 322);");

    await page.getByRole("button", { name: "Violet" }).click();
    await expect(cssCode).toContainText("--shin-accent: oklch(0.52 0.22 345);");

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    const fontFamily = await page
      .locator("h1")
      .first()
      .evaluate((node) => getComputedStyle(node).fontFamily);
    expect(fontFamily).toContain("Space Grotesk");
  });

  test("RangeSlider keyboard arrows move thumbs and enforce minGap", async ({ page }) => {
    await page.goto("/docs/components/slider", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    await page
      .locator(".shin-switch", { has: page.getByRole("switch", { name: "range" }) })
      .click();
    await expect(page.getByRole("switch", { name: "range" })).toBeChecked();
    const range = page.getByRole("group", { name: "Master volume" });
    await expect(range.getByRole("slider")).toHaveCount(2);
    const low = range.getByRole("slider", { name: "Minimum value" });
    const high = range.getByRole("slider", { name: "Maximum value" });

    const beforeLow = Number(await low.inputValue());
    const beforeHigh = Number(await high.inputValue());
    expect(beforeHigh - beforeLow).toBeGreaterThanOrEqual(10);

    await low.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => Number(await low.inputValue())).toBe(beforeLow + 1);

    await high.focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(async () => Number(await high.inputValue())).toBe(beforeHigh - 1);

    for (let index = 0; index < 40; index += 1) {
      await page.keyboard.press("ArrowLeft");
    }
    const lowAfter = Number(await low.inputValue());
    const highAfter = Number(await high.inputValue());
    expect(highAfter - lowAfter).toBe(10);
  });

  test("RTL playground popover stays inside the viewport and closes on Escape", async ({
    page,
  }) => {
    await page.goto("/docs/components/popover", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    await page.getByRole("button", { name: "LTR preview direction" }).click();
    await expect(page.locator('[data-testid="playground-card"] [dir="rtl"]')).toHaveCount(1);

    await page.getByRole("button", { name: "Open Popover Info" }).click();
    const popover = page.locator(".shin-popover-content");
    await expect(popover).toBeVisible();

    const box = await popover.boundingBox();
    expect(box).not.toBeNull();
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    if (box && viewport) {
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
    }

    await page.keyboard.press("Escape");
    await expect(popover).toHaveCount(0);
  });

  test("RTL playground tabs switch selection with RTL arrow keys", async ({ page }) => {
    await page.goto("/docs/components/tabs", { waitUntil: "domcontentloaded" });
    await waitForHydration(page);

    await page.getByRole("button", { name: "LTR preview direction" }).click();
    const preview = page.locator('[data-testid="playground-card"] [dir="rtl"]');
    await expect(preview).toHaveCount(1);

    const account = preview.getByRole("tab", { name: "Account" });
    const password = preview.getByRole("tab", { name: "Password" });
    await account.click();
    await expect(account).toHaveAttribute("aria-selected", "true");

    await account.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(password).toHaveAttribute("aria-selected", "true");
    await expect(account).toHaveAttribute("aria-selected", "false");
    await expect(preview).toHaveAttribute("dir", "rtl");
  });
});
