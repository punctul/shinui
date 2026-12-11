<!-- AUTO-GENERATED from apps/docs/content/hooks/use-toggle/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useToggle

> Headless utility hook · [Live documentation](/docs/hooks/use-toggle)

Ergonomic boolean state toggling hook returning [value, toggle, setValue] with optional forced boolean override.

## Installation

Eject the source into your project:

```bash
npx shinui add use-toggle
```

Or import the published package:

```tsx
import { useToggle } from "@punctul/primitives/state";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| defaultValue | boolean \| (() => boolean) | false | Initial boolean state value |

## Return value

Signature: `[boolean, (forceValue?: boolean | unknown) => void, (value: boolean) => void]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] value | boolean | Current boolean state |
| [1] toggle | (forceValue?: boolean \| unknown) => void | Inverts boolean state or forces to specific value if passed |
| [2] setValue | (value: boolean) => void | Sets the boolean state directly |

## Source

/docs/hooks/use-toggle
