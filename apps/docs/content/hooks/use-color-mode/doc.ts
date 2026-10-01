import type { DocItem } from "../../types";

export const doc = {
  slug: "use-color-mode",
  title: "useColorMode",
  description:
    "Headless color-mode state: persists the user choice, follows prefers-color-scheme while unstored or set to system, and resolves to a concrete light/dark value. Built on useLocalStorage + useMediaQuery.",
  rsc: false,
  npmImport: 'import { useColorMode } from "@punctul/primitives/sensors";',
  props: [
    {
      name: "options.storageKey",
      type: "string",
      defaultValue: '"shinui-color-mode"',
      description: "Storage key for the persisted choice (plain-string values)",
    },
    {
      name: "options.defaultMode",
      type: "'light' | 'dark' | 'system'",
      defaultValue: "'system'",
      description: "Choice assumed when nothing is stored",
    },
  ],
  returnType: "{ mode, resolvedMode, setMode }",
  returns: [
    {
      name: "mode",
      type: "'light' | 'dark' | 'system'",
      description: "The stored or defaulted selection",
    },
    {
      name: "resolvedMode",
      type: "'light' | 'dark'",
      description: "Concrete mode after resolving system against prefers-color-scheme",
    },
    {
      name: "setMode",
      type: "(mode: ColorMode | ((prev) => ColorMode)) => void",
      description: "Persists the choice and updates state",
    },
  ],
} satisfies DocItem;
