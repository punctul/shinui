import type { DocItem } from "../../types";

export const doc = {
  slug: "use-local-storage",
  title: "useLocalStorage",
  description:
    "Type-safe reactive localStorage hook with SSR-safe hydration and automatic cross-tab synchronization.",
  rsc: false,
  npmImport: 'import { useLocalStorage } from "@punctul/primitives/sensors";',
  returnType: "[T, (value: T | ((prev: T) => T)) => void, () => void]",
  props: [
    {
      name: "key",
      type: "string",
      required: true,
      description: "Unique storage key in browser localStorage",
    },
    {
      name: "initialValue",
      type: "T",
      required: true,
      description: "Fallback default value used during SSR and before storage initializes",
    },
    {
      name: "options.serializer",
      type: "(value: T) => string",
      defaultValue: "JSON.stringify",
      description: "Custom serialization function",
    },
    {
      name: "options.deserializer",
      type: "(value: string) => T",
      defaultValue: "JSON.parse",
      description:
        "Custom deserialization parser; define it outside render (or memoize) to avoid re-parsing each time",
    },
  ],
  returns: [
    {
      name: "[0] value",
      type: "T",
      description: "The current reactive stored value (synced across browser tabs)",
    },
    {
      name: "[1] setValue",
      type: "(valueOrUpdater: T | ((prev: T) => T)) => void",
      description: "Updates the storage value and notifies all active listeners",
    },
    {
      name: "[2] removeValue",
      type: "() => void",
      description: "Removes the item from localStorage and resets state to initialValue",
    },
  ],
} satisfies DocItem;
