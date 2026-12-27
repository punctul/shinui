import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { addCommand } from "./commands/add";
import { diffCommand } from "./commands/diff";
import { initCommand } from "./commands/init";
import { listCommand } from "./commands/list";
import { logger } from "./utils/logger";

const CLI_DIR = dirname(fileURLToPath(import.meta.url));

function readVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(join(CLI_DIR, "..", "package.json"), "utf-8")) as {
      version?: unknown;
    };
    return typeof pkg.version === "string" ? pkg.version : "0.0.0";
  } catch {
    return "0.0.0";
  }
}

const VERSION = readVersion();

const HELP_TEXT = `
${logger.bold("ShinUI CLI")} - Zero-Dependency Component & Hook Ejection Tool (v${VERSION})

${logger.bold("USAGE:")}
  $ shinui <command> [options]

${logger.bold("COMMANDS:")}
  init                  Initialize shinui.json configuration and design tokens
  add <names...>        Eject component or hook source code into your project
  list                  List all available components, charts, tables, and hooks
  diff [name]           Compare local code against the latest registry version

${logger.bold("OPTIONS:")}
  -y, --overwrite       Overwrite existing files
  -a, --all             Eject all components and hooks into your project
  -v, --version         Display CLI version
  -h, --help            Display this help message

${logger.bold("EXAMPLES:")}
  $ npx shinui init
  $ npx shinui add button modal
  $ npx shinui add virtual-list table line-chart
  $ npx shinui add use-debounce use-virtual-list
`;

export function runCLI(argv = process.argv.slice(2)): void {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      options: {
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
        overwrite: { type: "boolean", short: "y" },
        all: { type: "boolean", short: "a" },
      },
      allowPositionals: true,
    });

    if (values.version) {
      console.log(`v${VERSION}`);
      return;
    }

    if (values.help || positionals.length === 0) {
      console.log(HELP_TEXT);
      return;
    }

    const command = positionals[0]?.toLowerCase();
    const args = positionals.slice(1);

    switch (command) {
      case "init":
        initCommand(process.cwd(), { overwrite: values.overwrite });
        break;
      case "add":
        addCommand(args, { overwrite: values.overwrite, all: values.all });
        break;
      case "list":
        listCommand();
        break;
      case "diff":
        diffCommand(args[0]);
        break;
      default:
        logger.error(`Unknown command: "${command}"`);
        console.log(`Run ${logger.bold("shinui --help")} to see the list of supported commands.\n`);
        process.exitCode = 1;
        break;
    }
  } catch (err: unknown) {
    logger.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  }
}
