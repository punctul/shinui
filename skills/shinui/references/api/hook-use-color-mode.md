<!-- AUTO-GENERATED from apps/docs/content/hooks/use-color-mode/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useColorMode

> Headless utility hook · [Live documentation](/docs/hooks/use-color-mode)

Headless color-mode state: persists the user choice, follows prefers-color-scheme while unstored or set to system, and resolves to a concrete light/dark value. Built on useLocalStorage + useMediaQuery.

## Installation

Eject the source into your project:

```bash
npx shinui add use-color-mode
```

Or import the published package:

```tsx
import { useColorMode } from "@punctul/primitives/sensors";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.storageKey | string | "shinui-color-mode" | Storage key for the persisted choice (plain-string values) |
| options.defaultMode | 'light' \| 'dark' \| 'system' | 'system' | Choice assumed when nothing is stored |

## Return value

Signature: `{ mode, resolvedMode, setMode }`

| Return key | Type | Description |
| :--- | :--- | :--- |
| mode | 'light' \| 'dark' \| 'system' | The stored or defaulted selection |
| resolvedMode | 'light' \| 'dark' | Concrete mode after resolving system against prefers-color-scheme |
| setMode | (mode: ColorMode \| ((prev) => ColorMode)) => void | Persists the choice and updates state |

## Source

/docs/hooks/use-color-mode
