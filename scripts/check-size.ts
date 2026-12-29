/**
 * Keeps the gzip size of key `@punctul/core` entrypoints within budget. Each one is bundled with
 * everything it imports except React, which is what an app pays for it. Needs `bun run build`.
 */
import { resolve } from "node:path";

const DIST = resolve(import.meta.dirname, "../packages/core/dist");

/** Bytes, gzipped. Raise a budget only together with the feature that needs the room. */
const BUDGETS = {
  button: 1_600,
  table: 900,
  "table/query": 900,
  "table/data": 35_500,
  "virtual-list": 5_500,
  "line-chart": 16_000,
  "chart/interactive": 13_000,
  combobox: 20_000,
  modal: 6_800,
  "diff-viewer": 2_600,
  "log-viewer": 13_500,
} as const;

const failures: string[] = [];

for (const [entry, budget] of Object.entries(BUDGETS)) {
  const result = await Bun.build({
    entrypoints: [resolve(DIST, entry, "index.js")],
    minify: true,
    target: "browser",
    external: ["react", "react-dom", "react/jsx-runtime"],
    define: { "process.env.NODE_ENV": '"production"' },
  });
  if (!result.success) {
    failures.push(`${entry}: bundle failed\n${result.logs.join("\n")}`);
    continue;
  }
  const size = Bun.gzipSync(new Uint8Array(await result.outputs[0]!.arrayBuffer()), {
    level: 9,
  }).byteLength;
  console.log(`${entry.padEnd(20)} ${size} / ${budget} B`);
  if (size > budget) failures.push(`${entry}: ${size} B is over its ${budget} B budget`);
}

if (failures.length > 0) {
  console.error(`✖ check:size\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
