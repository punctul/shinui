<!-- AUTO-GENERATED from apps/docs/content/hooks/use-local-storage/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useLocalStorage

> Headless utility hook · [Live documentation](/docs/hooks/use-local-storage)

Type-safe reactive localStorage hook with SSR-safe hydration and automatic cross-tab synchronization.

## Installation

Eject the source into your project:

```bash
npx shinui add use-local-storage
```

Or import the published package:

```tsx
import { useLocalStorage } from "@punctul/primitives/sensors";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| key * | string | — | Unique storage key in browser localStorage |
| initialValue * | T | — | Fallback default value used during SSR and before storage initializes |
| options.serializer | (value: T) => string | JSON.stringify | Custom serialization function |
| options.deserializer | (value: string) => T | JSON.parse | Custom deserialization parser; define it outside render (or memoize) to avoid re-parsing each time |

## Return value

Signature: `[T, (value: T | ((prev: T) => T)) => void, () => void]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] value | T | The current reactive stored value (synced across browser tabs) |
| [1] setValue | (valueOrUpdater: T \| ((prev: T) => T)) => void | Updates the storage value and notifies all active listeners |
| [2] removeValue | () => void | Removes the item from localStorage and resets state to initialValue |

## Source

/docs/hooks/use-local-storage
