import { afterAll, afterEach, beforeAll, describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { addCommand } from "../commands/add";
import { diffCommand } from "../commands/diff";
import { initCommand } from "../commands/init";
import { listCommand } from "../commands/list";
import { getRegistryItem, listRegistryItems, resolveDependencies } from "../registry/registry";
import {
  DEFAULT_CONFIG,
  loadConfig,
  resolveAliases,
  resolveWithin,
  saveConfig,
} from "../utils/config";
import { normalizeImports } from "../utils/normalize";

// CLI commands communicate failure through `process.exitCode`; clear it after
// every test so a negative-path test cannot make the whole runner exit non-zero.
afterEach(() => {
  process.exitCode = 0;
});
afterAll(() => {
  // Negative-path CLI tests set `process.exitCode = 1`; do not let the test
  // runner inherit it.
  process.exitCode = 0;
});

describe("ShinUI CLI Tool", () => {
  let testDir: string;

  beforeAll(() => {
    testDir = mkdtempSync(join(tmpdir(), "shinui-test-"));
  });

  afterAll(() => {
    if (existsSync(testDir)) {
      rmSync(testDir, { recursive: true, force: true });
    }
  });

  test("registry contains all core components and hooks", () => {
    const items = listRegistryItems();
    expect(items.length).toBeGreaterThanOrEqual(20);

    const button = getRegistryItem("button");
    expect(button).toBeDefined();
    expect(button?.type).toBe("component");
    expect(button?.files.some((f) => f.name === "Button.tsx")).toBe(true);

    const list = getRegistryItem("list");
    expect(list).toBeDefined();
    expect(list?.files.some((f) => f.name === "List.tsx")).toBe(true);

    const virtualList = getRegistryItem("virtual-list");
    expect(virtualList).toBeDefined();
    expect(virtualList?.files.some((f) => f.name === "VirtualList.tsx")).toBe(true);

    const hook = getRegistryItem("use-virtual-list");
    expect(hook).toBeDefined();
    expect(hook?.type).toBe("hook");
  });

  test("resolveDependencies resolves transitive dependencies", () => {
    const resolved = resolveDependencies(["button", "use-debounce"]);
    const names = resolved.map((r) => r.name);

    expect(names).toContain("button");
    expect(names).toContain("cn");
    expect(names).toContain("use-debounce");
  });

  test("initCommand initializes shinui.json and directories", () => {
    initCommand(testDir);

    expect(existsSync(join(testDir, "shinui.json"))).toBe(true);
    expect(existsSync(join(testDir, "lib/utils.ts"))).toBe(true);
    expect(existsSync(join(testDir, "styles/tokens.css"))).toBe(true);

    const config = JSON.parse(readFileSync(join(testDir, "shinui.json"), "utf-8"));
    expect(config.style).toBe("default");
    expect(config.aliases.components).toBe("@/components/shinui");
  });

  test("initCommand discovers a Next.js src/app stylesheet entry", () => {
    const srcDir = mkdtempSync(join(tmpdir(), "shinui-src-init-"));
    try {
      mkdirSync(join(srcDir, "src/app"), { recursive: true });
      writeFileSync(join(srcDir, "src/app/globals.css"), '@import "tailwindcss";\n', "utf-8");

      initCommand(srcDir);

      const css = readFileSync(join(srcDir, "src/app/globals.css"), "utf-8");
      expect(css).toContain('@import "../../styles/tokens.css";');
      expect(css).toContain('@import "../../styles/base.css";');
      const config = JSON.parse(readFileSync(join(srcDir, "shinui.json"), "utf-8"));
      expect(config.tailwind.css).toBe("src/app/globals.css");
    } finally {
      rmSync(srcDir, { recursive: true, force: true });
    }
  });

  test("keeps @charset first and detects imports by rule instead of comment text", () => {
    const charsetDir = mkdtempSync(join(tmpdir(), "shinui-charset-init-"));
    try {
      mkdirSync(join(charsetDir, "app"), { recursive: true });
      writeFileSync(
        join(charsetDir, "app/globals.css"),
        '@charset "UTF-8";\n\n/* tokens.css is mentioned in a comment only */\nbody { color: red; }\n',
        "utf-8",
      );

      initCommand(charsetDir);
      const css = readFileSync(join(charsetDir, "app/globals.css"), "utf-8");
      expect(css).toMatch(
        /^@charset "UTF-8";\s*@import "\.\.\/styles\/tokens\.css";\n@import "\.\.\/styles\/base\.css";/,
      );
      expect(css).toContain("/* tokens.css is mentioned in a comment only */");
      expect(css).toContain("body { color: red; }");

      // A second init must not duplicate the imports.
      initCommand(charsetDir);
      const again = readFileSync(join(charsetDir, "app/globals.css"), "utf-8");
      expect(again).toBe(css);
    } finally {
      rmSync(charsetDir, { recursive: true, force: true });
    }
  });

  test("addCommand ejects components and hooks into project", () => {
    addCommand(["button", "use-virtual-list"], {}, testDir);

    expect(existsSync(join(testDir, "components/shinui/button/Button.tsx"))).toBe(true);
    expect(existsSync(join(testDir, "components/shinui/button/button.css"))).toBe(true);
    expect(existsSync(join(testDir, "hooks/shinui/use-virtual-list.ts"))).toBe(true);

    // Verify import rewrite in ejected code
    const buttonCode = readFileSync(join(testDir, "components/shinui/button/Button.tsx"), "utf-8");
    expect(buttonCode).toContain("@/lib/utils");
    expect(buttonCode).not.toContain("../utils/cn");
  });

  test("listCommand and diffCommand execute cleanly without error", () => {
    expect(() => listCommand()).not.toThrow();
    expect(() => diffCommand("button", testDir)).not.toThrow();
  });

  test("hardens config loading, path resolution, prototype lookups, and non-zero exit codes", () => {
    expect(() => resolveWithin(testDir, "../../etc/passwd")).toThrow();
    expect(getRegistryItem("__proto__")).toBeNull();
    expect(getRegistryItem("toString")).toBeNull();
    expect(getRegistryItem("constructor")).toBeNull();

    const badDir = mkdtempSync(join(tmpdir(), "shinui-badcfg-"));
    try {
      writeFileSync(join(badDir, "shinui.json"), "{ invalid json", "utf-8");
      expect(() => loadConfig(badDir)).toThrow();
    } finally {
      rmSync(badDir, { recursive: true, force: true });
    }

    const savedCode = process.exitCode;
    const readExitCode = () => process.exitCode as number | undefined;
    try {
      process.exitCode = 0;
      addCommand(["does-not-exist"], {}, testDir);
      expect(readExitCode()).toBe(1);

      process.exitCode = 0;
      diffCommand("does-not-exist", testDir);
      expect(readExitCode()).toBe(1);

      // Modify ejected Button.tsx so diff detects drift and exits 1.
      const btnFile = join(testDir, "components/shinui/button/Button.tsx");
      writeFileSync(btnFile, `${readFileSync(btnFile, "utf-8")}\n// drifted\n`, "utf-8");
      process.exitCode = 0;
      diffCommand("button", testDir);
      expect(readExitCode()).toBe(1);
    } finally {
      process.exitCode = savedCode;
    }
  });

  test("rejects mixed known and unknown names before writing files", () => {
    const unknownDir = mkdtempSync(join(tmpdir(), "shinui-unknown-"));
    try {
      process.exitCode = 0;
      addCommand(["button", "does-not-exist"], {}, unknownDir);

      expect(process.exitCode).toBe(1);
      expect(existsSync(join(unknownDir, "components/shinui/button/Button.tsx"))).toBe(false);
    } finally {
      rmSync(unknownDir, { recursive: true, force: true });
    }
  });

  test("normalizes trailing slashes, rejects root utils alias, handles absolute css entry, and flags uninstalled diff target", () => {
    const secDir = mkdtempSync(join(tmpdir(), "shinui-sec-"));
    try {
      writeFileSync(
        join(secDir, "shinui.json"),
        JSON.stringify({
          style: "default",
          aliases: {
            components: "@/components/ui///",
            hooks: "@/hooks/ui/",
            utils: "@/lib/utils/",
          },
        }),
        "utf-8",
      );
      const loaded = loadConfig(secDir);
      expect(loaded?.aliases).toEqual({
        components: "@/components/ui",
        hooks: "@/hooks/ui",
        utils: "@/lib/utils",
      });

      expect(() =>
        resolveAliases(
          {
            ...DEFAULT_CONFIG,
            aliases: { ...DEFAULT_CONFIG.aliases, utils: "." },
          },
          secDir,
        ),
      ).toThrow();
      expect(() =>
        resolveAliases(
          {
            ...DEFAULT_CONFIG,
            aliases: { ...DEFAULT_CONFIG.aliases, utils: "@/" },
          },
          secDir,
        ),
      ).toThrow();

      // Absolute tailwind.css inside cwd works and links relatively.
      const absCssDir = mkdtempSync(join(tmpdir(), "shinui-abs-css-"));
      try {
        mkdirSync(join(absCssDir, "app"), { recursive: true });
        const absCssPath = join(absCssDir, "app/globals.css");
        writeFileSync(absCssPath, '@import "tailwindcss";\n', "utf-8");
        saveConfig({ ...DEFAULT_CONFIG, tailwind: { css: absCssPath } }, absCssDir);
        initCommand(absCssDir);
        const css = readFileSync(absCssPath, "utf-8");
        expect(css).toContain('@import "../styles/tokens.css";');
        expect(css).toContain('@import "../styles/base.css";');
      } finally {
        rmSync(absCssDir, { recursive: true, force: true });
      }

      // Explicit diff of an uninstalled component must report failure.
      process.exitCode = 0;
      diffCommand("button", secDir);
      expect(process.exitCode as number | undefined).toBe(1);
    } finally {
      rmSync(secDir, { recursive: true, force: true });
    }
  });
});

describe("ShinUI CLI ejection fidelity", () => {
  let ejectDir: string;

  beforeAll(() => {
    ejectDir = mkdtempSync(join(tmpdir(), "shinui-eject-"));
    initCommand(ejectDir);
    addCommand(
      [
        "button",
        "modal",
        "use-form",
        "form",
        "dropdown-menu",
        "alert-dialog",
        "context-menu",
        "menubar",
        "codeblock",
        "tabs",
        "select",
        "chart",
        "area-chart",
        "bar-chart",
        "line-chart",
        "sparkline",
        "scatter-chart",
        "candlestick-chart",
        "calendar",
        "date-picker",
        "tooltip",
        "hover-card",
        "table",
      ],
      {},
      ejectDir,
    );
  });

  afterAll(() => {
    if (existsSync(ejectDir)) {
      rmSync(ejectDir, { recursive: true, force: true });
    }
  });

  test("ejected sources no longer import from the framework packages", () => {
    const ejectedFiles = [
      "components/shinui/modal/Modal.tsx",
      "components/shinui/button/Button.tsx",
      "hooks/shinui/use-form.ts",
      "hooks/shinui/use-controllable-state.ts",
    ];

    for (const file of ejectedFiles) {
      const content = readFileSync(join(ejectDir, file), "utf-8");
      expect(content).not.toContain('from "@punctul/');
    }
  });

  test("ejects hook sibling modules and rewrites primitive imports to ejected files", () => {
    for (const file of [
      "use-form.ts",
      "use-form-constraint-validation.ts",
      "use-form-standard-schema.ts",
      "use-form-types.ts",
    ]) {
      expect(existsSync(join(ejectDir, "hooks/shinui", file))).toBe(true);
    }

    const modal = readFileSync(join(ejectDir, "components/shinui/modal/Modal.tsx"), "utf-8");
    expect(modal).toContain('from "@/hooks/shinui/use-controllable-state"');
    expect(modal).toContain('from "@/lib/utils"');

    const form = readFileSync(join(ejectDir, "components/shinui/form/Form.tsx"), "utf-8");
    expect(form).toContain('from "@/hooks/shinui/use-form-constraint-validation"');
    // The shared validation engine + error store ship with the use-form hook item.
    expect(form).toContain("createFormErrorStore");
    expect(form).toContain("collectConstraintErrors");
    expect(form).not.toContain('from "@punctul/');
  });

  test("ejects the calendar with its calendar-system date utility", () => {
    expect(existsSync(join(ejectDir, "lib/shinui/date.ts"))).toBe(true);
    expect(existsSync(join(ejectDir, "lib/shinui/calendar-system.ts"))).toBe(true);

    const calendar = readFileSync(
      join(ejectDir, "components/shinui/calendar/Calendar.tsx"),
      "utf-8",
    );
    expect(calendar).toContain('from "@/lib/shinui/date"');
    expect(calendar).not.toContain('from "@punctul/');

    const date = readFileSync(join(ejectDir, "lib/shinui/date.ts"), "utf-8");
    expect(date).toContain('from "./calendar-system"');
  });

  test("ejects shared menu-core and render utils with rewritten imports", () => {
    const menuCore = readFileSync(join(ejectDir, "lib/shinui/menu-core.tsx"), "utf-8");
    expect(menuCore).toContain('from "@/hooks/shinui/use-roving-registry"');
    expect(menuCore).toContain('from "@/lib/utils"');
    expect(menuCore).not.toContain('from "@punctul/');

    // The roving registry links to the standalone use-roving-focus hook.
    const roving = readFileSync(join(ejectDir, "hooks/shinui/use-roving-registry.ts"), "utf-8");
    expect(roving).toContain('from "./use-roving-focus"');

    const renderTypes = readFileSync(join(ejectDir, "lib/shinui/render.ts"), "utf-8");
    expect(renderTypes).toContain("TriggerRender");

    const dropdown = readFileSync(
      join(ejectDir, "components/shinui/dropdown-menu/DropdownMenu.tsx"),
      "utf-8",
    );
    expect(dropdown).toContain('from "@/lib/shinui/menu-core"');
    expect(dropdown).toContain('from "@/lib/shinui/render-button-trigger"');

    const renderTrigger = readFileSync(join(ejectDir, "lib/shinui/render-trigger.tsx"), "utf-8");
    expect(renderTrigger).toContain('from "./slot"');
    expect(renderTrigger).not.toContain('from "@punctul/');

    const renderButtonTrigger = readFileSync(
      join(ejectDir, "lib/shinui/render-button-trigger.tsx"),
      "utf-8",
    );
    expect(renderButtonTrigger).toContain('from "./slot"');
    expect(renderButtonTrigger).toContain('from "@/components/shinui/button"');
    expect(renderButtonTrigger).not.toContain('from "@punctul/');

    const dropdownTypes = readFileSync(
      join(ejectDir, "components/shinui/dropdown-menu/types.ts"),
      "utf-8",
    );
    expect(dropdownTypes).toContain('from "@/lib/shinui/render"');
    expect(existsSync(join(ejectDir, "hooks/shinui/use-roving-focus.ts"))).toBe(true);
    expect(existsSync(join(ejectDir, "hooks/shinui/use-roving-registry-use-roving-focus.ts"))).toBe(
      false,
    );
  });

  test("ejects the shared hover close timer and split DataTable modules", () => {
    expect(existsSync(join(ejectDir, "lib/shinui/use-delayed-close.ts"))).toBe(true);
    expect(existsSync(join(ejectDir, "lib/shinui/use-hover-surface.ts"))).toBe(true);

    const tooltip = readFileSync(join(ejectDir, "components/shinui/tooltip/Tooltip.tsx"), "utf-8");
    expect(tooltip).toContain('from "@/lib/shinui/use-hover-surface"');
    expect(tooltip).not.toContain('from "@punctul/');

    expect(existsSync(join(ejectDir, "components/shinui/table/parts/DataTableRow.tsx"))).toBe(true);
    expect(
      existsSync(join(ejectDir, "components/shinui/table/parts/VirtualizedTableBody.tsx")),
    ).toBe(true);
    expect(existsSync(join(ejectDir, "components/shinui/table/data-table-types.ts"))).toBe(true);

    const table = readFileSync(join(ejectDir, "components/shinui/table/DataTable.tsx"), "utf-8");
    expect(table).toContain('from "./parts/DataTableRow"');
    expect(table).toContain('from "./parts/VirtualizedTableBody"');
    expect(table).toContain('from "./data-table-types"');
  });

  test("ejects cross-component dependencies and the native dialog util", () => {
    // AlertDialog composes Modal internals via a relative sibling import.
    expect(existsSync(join(ejectDir, "components/shinui/modal/Modal.tsx"))).toBe(true);
    const alertDialog = readFileSync(
      join(ejectDir, "components/shinui/alert-dialog/AlertDialog.tsx"),
      "utf-8",
    );
    expect(alertDialog).toContain('from "../modal/Modal"');
    expect(alertDialog).not.toContain('from "@punctul/');

    // Modal reuses the shared native-dialog sync util.
    expect(existsSync(join(ejectDir, "hooks/shinui/use-native-dialog.ts"))).toBe(true);
    const modal = readFileSync(join(ejectDir, "components/shinui/modal/Modal.tsx"), "utf-8");
    expect(modal).toContain('from "@/hooks/shinui/use-native-dialog"');
    expect(modal).toContain('from "@/lib/shinui/render-button-trigger"');

    // ContextMenu reuses the menu core and floating engine.
    const contextMenu = readFileSync(
      join(ejectDir, "components/shinui/context-menu/ContextMenu.tsx"),
      "utf-8",
    );
    expect(contextMenu).toContain('from "@/lib/shinui/menu-core"');
    expect(contextMenu).toContain('from "@/hooks/shinui/use-floating-overlay"');
    expect(contextMenu).not.toContain('from "@punctul/');

    // Menubar pulls the Popover component it anchors its menus to.
    expect(existsSync(join(ejectDir, "components/shinui/popover/Popover.tsx"))).toBe(true);
    const menubar = readFileSync(join(ejectDir, "components/shinui/menubar/Menubar.tsx"), "utf-8");
    expect(menubar).toContain('from "../popover/Popover"');
    expect(menubar).toContain('from "@/lib/shinui/menu-core"');
    expect(menubar).not.toContain('from "@punctul/');
  });

  test("ejected files match the normalized registry (diff round-trip)", () => {
    const button = getRegistryItem("button");
    expect(button).toBeDefined();

    for (const file of button?.files ?? []) {
      const local = readFileSync(join(ejectDir, "components/shinui/button", file.name), "utf-8");
      expect(local).toBe(normalizeImports(file.content));
    }
  });

  test("preserves local edits unless overwrite is requested", () => {
    const target = join(ejectDir, "components/shinui/button/Button.tsx");
    const original = readFileSync(target, "utf-8");
    writeFileSync(target, "// locally customized\n", "utf-8");

    addCommand(["button"], {}, ejectDir);
    expect(readFileSync(target, "utf-8")).toBe("// locally customized\n");

    addCommand(["button"], { overwrite: true }, ejectDir);
    expect(readFileSync(target, "utf-8")).toBe(original);
  });

  test("ejects chart family with no dangling relative imports", () => {
    expect(existsSync(join(ejectDir, "components/shinui/chart/parts/ChartGrid.tsx"))).toBe(true);
    expect(existsSync(join(ejectDir, "components/shinui/line-chart/LineChart.tsx"))).toBe(true);

    const areaChart = readFileSync(
      join(ejectDir, "components/shinui/area-chart/AreaChart.tsx"),
      "utf-8",
    );
    expect(areaChart).not.toContain('from "@punctul/');
    expect(areaChart).toContain('from "../line-chart/LineChartBase"');

    const walk = (dir: string, out: string[] = []): string[] => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) walk(full, out);
        else out.push(full);
      }
      return out;
    };

    const dangling: string[] = [];
    for (const file of walk(join(ejectDir, "components/shinui"))) {
      if (!/\.(ts|tsx)$/.test(file)) continue;
      const content = readFileSync(file, "utf-8");
      for (const match of content.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
        const specifier = match[1];
        if (!specifier) continue;
        const base = resolve(dirname(file), specifier);
        const candidates = [
          base,
          `${base}.ts`,
          `${base}.tsx`,
          resolve(base, "index.ts"),
          resolve(base, "index.tsx"),
        ];
        if (!candidates.some((candidate) => existsSync(candidate))) {
          dangling.push(`${file.replace(ejectDir, "")} -> ${specifier}`);
        }
      }
    }
    expect(dangling).toEqual([]);
  });

  test("registry records npm and sibling dependencies for cross-importing items", () => {
    // Sibling imports without a trailing path segment must still register.
    // AreaChart now shares the line engine, so its direct sibling dep is line-chart
    // (which in turn depends on chart).
    expect(getRegistryItem("area-chart")?.registryDependencies).toContain("line-chart");
    expect(getRegistryItem("bar-chart")?.registryDependencies).toContain("chart");
    expect(getRegistryItem("sparkline")?.registryDependencies).toContain("chart");
    expect(getRegistryItem("line-chart")?.registryDependencies).toContain("chart");
    expect(getRegistryItem("form")?.registryDependencies).toContain("button");

    // npm dependencies propagate transitively (menubar -> popover -> @floating-ui/dom).
    expect(getRegistryItem("menubar")?.dependencies).toContain("@floating-ui/dom");
    expect(getRegistryItem("context-menu")?.dependencies).toContain("@floating-ui/dom");
  });

  test("ejects nested client-island entries with rewritten imports", () => {
    expect(existsSync(join(ejectDir, "components/shinui/button/interactive/index.ts"))).toBe(true);
    expect(existsSync(join(ejectDir, "components/shinui/codeblock/copy/index.ts"))).toBe(true);

    const codeBlock = readFileSync(
      join(ejectDir, "components/shinui/codeblock/CodeBlock.tsx"),
      "utf-8",
    );
    expect(codeBlock).toContain('from "@/components/shinui/codeblock/copy"');
    expect(codeBlock).not.toContain('from "@punctul/');

    const codeBlockIndex = readFileSync(
      join(ejectDir, "components/shinui/codeblock/index.ts"),
      "utf-8",
    );
    expect(codeBlockIndex).not.toContain("CopyButton");
  });

  test("ejects the shared roving registry for tabs and selects", () => {
    expect(existsSync(join(ejectDir, "hooks/shinui/use-roving-registry.ts"))).toBe(true);

    const tabs = readFileSync(join(ejectDir, "components/shinui/tabs/Tabs.tsx"), "utf-8");
    expect(tabs).toContain('from "@/hooks/shinui/use-roving-registry"');
    expect(tabs).not.toContain('from "@punctul/');

    const select = readFileSync(join(ejectDir, "components/shinui/select/Select.tsx"), "utf-8");
    expect(select).toContain('from "@/hooks/shinui/use-roving-registry"');

    const roving = readFileSync(join(ejectDir, "hooks/shinui/use-roving-registry.ts"), "utf-8");
    expect(roving).toContain('from "./use-roving-focus"');
  });

  test("honors custom shinui.json aliases when ejecting", () => {
    const aliasDir = mkdtempSync(join(tmpdir(), "shinui-alias-"));
    try {
      saveConfig(
        {
          ...DEFAULT_CONFIG,
          aliases: {
            components: "@/ui",
            hooks: "@/ui/hooks",
            utils: "@/ui/lib/utils",
          },
        },
        aliasDir,
      );

      addCommand(["button", "use-debounce"], {}, aliasDir);

      expect(existsSync(join(aliasDir, "ui/button/Button.tsx"))).toBe(true);
      expect(existsSync(join(aliasDir, "ui/hooks/use-debounce.ts"))).toBe(true);
      expect(existsSync(join(aliasDir, "ui/lib/utils.ts"))).toBe(true);

      const button = readFileSync(join(aliasDir, "ui/button/Button.tsx"), "utf-8");
      expect(button).toContain('from "@/ui/lib/utils"');
    } finally {
      rmSync(aliasDir, { recursive: true, force: true });
    }
  });
});

describe("ShinUI CLI base styles ejection", () => {
  let baseDir: string;

  beforeAll(() => {
    baseDir = mkdtempSync(join(tmpdir(), "shinui-base-"));
    initCommand(baseDir);
    addCommand(["skeleton", "table"], {}, baseDir);
  });

  afterAll(() => {
    if (existsSync(baseDir)) {
      rmSync(baseDir, { recursive: true, force: true });
    }
  });

  test("ejects styles/base.css alongside tokens and components", () => {
    expect(existsSync(join(baseDir, "styles/tokens.css"))).toBe(true);
    expect(existsSync(join(baseDir, "styles/base.css"))).toBe(true);

    const base = readFileSync(join(baseDir, "styles/base.css"), "utf-8");
    expect(base).toContain("prefers-reduced-motion");
  });

  test("keeps keyframes colocated so ejected animations work standalone", () => {
    const skeleton = readFileSync(
      join(baseDir, "components/shinui/skeleton/skeleton.css"),
      "utf-8",
    );
    expect(skeleton).toContain("@keyframes shin-shimmer");
    expect(skeleton).toContain("shin-shimmer");

    const tokens = readFileSync(join(baseDir, "styles/tokens.css"), "utf-8");
    expect(tokens).toContain("--shin-transition-fast");
  });

  test("resolves base as a registry dependency of every component", () => {
    expect(getRegistryItem("base")?.type).toBe("util");
    expect(getRegistryItem("skeleton")?.registryDependencies).toContain("base");
    expect(getRegistryItem("table")?.registryDependencies).toContain("base");
  });
});

describe("ShinUI CLI isolated per-component ejection", () => {
  const isolatedComponents = [
    "popover",
    "dropdown-menu",
    "context-menu",
    "menubar",
    "modal",
    "alert-dialog",
    "command",
    "select",
    "combobox",
    "table",
    "date-picker",
    "date-time-picker",
    "toast",
  ] as const;

  const walkFiles = (dir: string, out: string[] = []): string[] => {
    if (!existsSync(dir)) return out;
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walkFiles(full, out);
      else out.push(full);
    }
    return out;
  };

  const resolveEjectedTarget = (base: string): boolean => {
    const candidates = [
      base,
      `${base}.ts`,
      `${base}.tsx`,
      resolve(base, "index.ts"),
      resolve(base, "index.tsx"),
    ];
    return candidates.some((candidate) => existsSync(candidate));
  };

  test("each component ejects standalone with zero unresolved imports and complete styles", () => {
    for (const comp of isolatedComponents) {
      const isoDir = mkdtempSync(join(tmpdir(), `shinui-iso-${comp}-`));
      try {
        initCommand(isoDir);
        addCommand([comp], {}, isoDir);

        expect(existsSync(join(isoDir, "styles/animations.css"))).toBe(true);
        const baseCss = readFileSync(join(isoDir, "styles/base.css"), "utf-8");
        for (const match of baseCss.matchAll(/@import\s+["'](\.[^"']+)["']/g)) {
          const cssTarget = resolve(join(isoDir, "styles"), match[1] as string);
          expect(existsSync(cssTarget)).toBe(true);
        }

        const missing: string[] = [];
        for (const file of walkFiles(isoDir)) {
          if (!/\.(ts|tsx)$/.test(file)) continue;
          const content = readFileSync(file, "utf-8");
          expect(content).not.toContain('from "@punctul/');

          for (const match of content.matchAll(/from\s+["']([^"']+)["']/g)) {
            const spec = match[1];
            if (!spec) continue;
            let targetBase: string | null = null;
            if (spec.startsWith("@/hooks/shinui/")) {
              targetBase = join(isoDir, "hooks/shinui", spec.slice("@/hooks/shinui/".length));
            } else if (spec.startsWith("@/lib/")) {
              targetBase = join(isoDir, "lib", spec.slice("@/lib/".length));
            } else if (spec.startsWith("@/components/shinui/")) {
              targetBase = join(
                isoDir,
                "components/shinui",
                spec.slice("@/components/shinui/".length),
              );
            } else if (spec.startsWith(".")) {
              targetBase = resolve(dirname(file), spec);
            }
            if (targetBase && !resolveEjectedTarget(targetBase)) {
              missing.push(`${comp}: ${file.replace(isoDir, "")} -> ${spec}`);
            }
          }
        }
        expect(missing).toEqual([]);
      } finally {
        rmSync(isoDir, { recursive: true, force: true });
      }
    }
  });

  test("inlines menu.css into menu-core consumers and maps canonical hooks cleanly", () => {
    const isoDir = mkdtempSync(join(tmpdir(), "shinui-menu-hook-"));
    try {
      initCommand(isoDir);
      addCommand(["dropdown-menu", "select", "command", "toast"], {}, isoDir);

      for (const comp of ["dropdown-menu", "select", "command"]) {
        const css = readFileSync(join(isoDir, "components/shinui", comp, `${comp}.css`), "utf-8");
        expect(css).toContain(".shin-menu-separator");
      }

      expect(existsSync(join(isoDir, "styles/menu.css"))).toBe(false);

      const toaster = readFileSync(join(isoDir, "components/shinui/toast/Toaster.tsx"), "utf-8");
      expect(toaster).not.toContain("use-reduced-motion-use-media-query");
      if (toaster.includes("useMediaQuery")) {
        expect(toaster).toContain('from "@/hooks/shinui/use-media-query"');
        expect(existsSync(join(isoDir, "hooks/shinui/use-media-query.ts"))).toBe(true);
      }
    } finally {
      rmSync(isoDir, { recursive: true, force: true });
    }
  });
});
