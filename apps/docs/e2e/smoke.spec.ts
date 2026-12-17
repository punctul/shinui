import { expect, test } from "@playwright/test";
import { COMPONENT_REGISTRY, HOOK_REGISTRY } from "../content/registry";

const PAGES = [
  { path: "/", title: "ShinUI — Server-first UI for data-dense React applications" },
  { path: "/docs", title: "Introduction" },
  { path: "/docs/getting-started", title: "Getting Started" },
  { path: "/docs/architecture", title: "Architecture" },
  { path: "/docs/principles", title: "Design Principles" },
  { path: "/docs/performance", title: "Performance" },
  { path: "/docs/theming", title: "Theming & Tokens" },
  { path: "/docs/cli", title: "CLI & Distribution" },
  { path: "/docs/accessibility", title: "Accessibility" },
  { path: "/docs/comparison", title: "Comparison" },
  { path: "/docs/roadmap", title: "Roadmap" },
  { path: "/docs/faq", title: "FAQ" },
  { path: "/docs/components", title: "Component Catalog" },
  { path: "/docs/hooks", title: "Hook Catalog" },
  { path: "/docs/benchmarks", title: "Benchmarks" },
  { path: "/docs/motion", title: "Motion System" },
  ...COMPONENT_REGISTRY.map((entry) => ({
    path: `/docs/components/${entry.slug}`,
    title: entry.title,
  })),
  ...HOOK_REGISTRY.map((entry) => ({
    path: `/docs/hooks/${entry.slug}`,
    title: entry.title,
  })),
];

// Known-benign console noise that should not fail the smoke suite
const IGNORED_CONSOLE_PATTERNS = [
  /favicon/i,
  /Download the React DevTools/i,
  /_next\/hmr/i,
  /WebSocket/i,
];

test.describe("docs smoke", () => {
  for (const [index, entry] of PAGES.entries()) {
    test(`renders ${entry.path}`, async ({ page }) => {
      // Keep the mobile project lightweight: check a representative sample of pages.
      if (test.info().project.name === "mobile-chromium" && index >= 6) {
        test.skip();
      }

      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(String(error)));

      const response = await page.goto(entry.path, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.ok()).toBe(true);

      const heading = page.locator("h1").first();
      await expect(heading).toBeVisible();
      await expect(heading).not.toBeEmpty();

      // Give hydration a moment to finish and surface any mismatch errors.
      await page.waitForTimeout(250);

      const relevant = errors.filter(
        (text) => !IGNORED_CONSOLE_PATTERNS.some((pattern) => pattern.test(text)),
      );
      expect(relevant).toEqual([]);
    });
  }

  test("motion page TOC is generated from its sections", async ({ page }) => {
    test.skip(test.info().project.name !== "desktop-chromium");

    await page.goto("/docs/motion", { waitUntil: "domcontentloaded" });
    const toc = page.getByRole("navigation", { name: "On this page" });
    await expect(toc).toBeVisible();
    await expect(toc.getByRole("link", { name: "Reduced motion" })).toBeVisible();
    await expect(toc.getByRole("link", { name: "Live demos" })).toBeVisible();
  });

  test("component page TOC is generated from DocArticle sections", async ({ page }) => {
    test.skip(test.info().project.name !== "desktop-chromium");

    await page.goto("/docs/components/button", {
      waitUntil: "domcontentloaded",
    });
    const toc = page.getByRole("navigation", { name: "On this page" });
    await expect(toc).toBeVisible();
    await expect(toc.getByRole("link", { name: "Installation" })).toBeVisible();
    await expect(toc.getByRole("link", { name: "Props API" })).toBeVisible();
  });

  test("TOC links keep native hash navigation", async ({ page }) => {
    test.skip(test.info().project.name !== "desktop-chromium");

    await page.goto("/docs/components/button", {
      waitUntil: "domcontentloaded",
    });
    const toc = page.getByRole("navigation", { name: "On this page" });
    await toc.getByRole("link", { name: "Installation" }).click();
    await expect(page).toHaveURL(/#installation$/);
    await expect(page.locator("#installation")).toBeInViewport();
  });

  test("serves Markdown references and the llms.txt index", async ({ request }) => {
    const markdown = await request.get("/md/components/button");
    expect(markdown.ok()).toBe(true);
    expect(markdown.headers()["content-type"]).toContain("text/markdown");
    const markdownBody = await markdown.text();
    expect(markdownBody).toContain("# Button");
    expect(markdownBody).toContain("(/docs/components/button)");

    const index = await request.get("/llms.txt");
    expect(index.ok()).toBe(true);
    expect(index.headers()["content-type"]).toContain("text/plain");
    const indexBody = await index.text();
    expect(indexBody).toContain("/md/components/button");
    expect(indexBody).toContain("npx skills add punctul/shinui --skill shinui");
    expect(indexBody).not.toMatch(/https?:\/\//);

    const missing = await request.get("/md/components/not-a-real-component");
    expect(missing.status()).toBe(404);
  });

  test("serves brand icons, manifest, and metadata links", async ({ page, request }) => {
    test.skip(test.info().project.name !== "desktop-chromium");

    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator('head link[rel="icon"][href*="favicon.ico"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="mask-icon"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="manifest"]')).toHaveCount(1);

    await expect(page.locator("header .shin-docs-brand-mark svg")).toHaveCount(1);
    await expect(page.locator("footer .shin-docs-brand-mark svg")).toHaveCount(1);

    const faviconResponse = await request.get("/favicon.ico");
    expect(faviconResponse.ok()).toBe(true);

    const manifestResponse = await request.get("/manifest.webmanifest");
    expect(manifestResponse.ok()).toBe(true);
    const manifestJson = (await manifestResponse.json()) as {
      name: string;
      icons: Array<{ src: string }>;
    };
    expect(manifestJson.name).toBe("ShinUI");
    expect(manifestJson.icons.some((icon) => icon.src === "/icons/icon-192x192.png")).toBe(true);

    for (const [assetPath, expectedContentType] of [
      ["/icons/icon-192x192.png", "image/png"],
      ["/icons/icon-512x512.png", "image/png"],
      ["/icons/logo-dark.svg", "image/svg+xml"],
      ["/icons/logo-transparent-flat.svg", "image/svg+xml"],
    ] as const) {
      const response = await request.get(assetPath);
      expect(response.ok(), `Expected 200 OK for ${assetPath}`).toBe(true);
      expect(response.headers()["content-type"]).toContain(expectedContentType);
    }
  });
});
