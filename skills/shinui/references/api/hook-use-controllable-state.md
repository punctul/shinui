<!-- AUTO-GENERATED from apps/docs/content/hooks/use-controllable-state/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useControllableState

> Headless utility hook · [Live documentation](/docs/hooks/use-controllable-state)

Manages dual controlled and uncontrolled React component state without boilerplate sync effects.

## Installation

Eject the source into your project:

```bash
npx shinui add use-controllable-state
```

Or import the published package:

```tsx
import { useControllableState } from "@punctul/primitives/state";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | T \| undefined | undefined | Controlled value passed from parent props |
| defaultValue | T \| (() => T) \| undefined | undefined | Initial value for uncontrolled internal state |
| onChange | ((value: T) => void) \| undefined | undefined | Change callback fired in both controlled and uncontrolled modes |
| isControlled | boolean \| undefined | undefined | Explicitly marks the state as controlled; required when undefined is a valid controlled value (for example, clearing a selection) |

## Return value

Signature: `readonly [T, (next: T | ((prev: T) => T)) => void]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] state | T | Active state value (derived from controlled prop or internal state) |
| [1] setState | (valueOrUpdater: T \| ((prev: T) => T)) => void | Updates internal state and invokes onChange callback |

## Source

/docs/hooks/use-controllable-state
