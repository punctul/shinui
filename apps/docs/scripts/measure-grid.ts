/**
 * Measures the DataTable on a production build of the docs app, in headless Chromium.
 *
 *   bun run build && bun run --cwd apps/docs build && bun run --cwd apps/docs start
 *   bun run apps/docs/scripts/measure-grid.ts http://localhost:3000
 */
import { cpus } from "node:os";
import { chromium, type Page } from "@playwright/test";

const BASE = process.argv[2] ?? "http://localhost:3000";
const RUNS = 7;

const median = (values: number[]): number => values.toSorted((a, b) => a - b)[values.length >> 1]!;

/** Click to the next painted frame, measured inside the page. */
const clickToPaint = (page: Page, label: string): Promise<number> =>
  page.getByRole("button", { name: label }).evaluate(
    (button: HTMLElement) =>
      new Promise<number>((done) => {
        const started = performance.now();
        button.click();
        requestAnimationFrame(() => setTimeout(() => done(performance.now() - started)));
      }),
  );

/** Scrolls steadily for 120 frames and returns the frame intervals. */
const scrollFrames = (page: Page, region: string): Promise<number[]> =>
  page.getByRole("region", { name: region }).evaluate(
    (element) =>
      new Promise<number[]>((done) => {
        const intervals: number[] = [];
        let previous = performance.now();
        const step = (now: number) => {
          intervals.push(now - previous);
          previous = now;
          element.scrollTop += 400;
          if (intervals.length < 120) requestAnimationFrame(step);
          else done(intervals.slice(1));
        };
        requestAnimationFrame(step);
      }),
  );

const report = (label: string, frames: number[]) => {
  const slow = frames.filter((ms) => ms > 20).length;
  console.log(
    `${label}: median frame ${median(frames).toFixed(1)} ms, ${slow}/${frames.length} over 20 ms`,
  );
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
console.log(`${cpus()[0]?.model}, Chromium ${browser.version()}`);

// 1x is this machine; 4x is Chromium's CPU throttle, closer to a mid-range laptop.
const cdp = await page.context().newCDPSession(page);
for (const rate of [1, 4]) {
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  console.log(`CPU ${rate}x slowdown`);

  const sorts: number[] = [];
  for (let run = 0; run < RUNS; run++) {
    await page.goto(`${BASE}/docs/benchmarks`, { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Table/ }).click();
    sorts.push(await clickToPaint(page, "Sort by Customer"));
  }
  console.log(`  sort 5,000 rows, click to paint: median ${median(sorts).toFixed(1)} ms`);
  report("  scroll 5,000 local rows", await scrollFrames(page, "Scrollable table"));

  await page.goto(`${BASE}/docs/recipes/server-grid`, { waitUntil: "networkidle" });
  await page.getByRole("region", { name: "250,000 events" }).scrollIntoViewIfNeeded();
  report("  scroll 250,000 server rows", await scrollFrames(page, "250,000 events"));
}

const tallest = await page.evaluate(() => {
  const probe = document.createElement("div");
  probe.style.height = "100000000px";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height;
});
console.log(`tallest element: ${tallest} px`);

await browser.close();
