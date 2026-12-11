<!-- AUTO-GENERATED from apps/docs/content/hooks/use-hotkey/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useHotkey

> Headless utility hook · [Live documentation](/docs/hooks/use-hotkey)

Registers global or scoped keyboard shortcut combinations ('mod+k', 'shift+enter') with input suppression.

## Installation

Eject the source into your project:

```bash
npx shinui add use-hotkey
```

Or import the published package:

```tsx
import { useHotkey } from "@punctul/primitives/a11y";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| combos * | string \| string[] | — | Key combination string ('mod+k', 'shift+enter', 'escape') |
| callback * | (event: KeyboardEvent) => void | — | Handler executed when shortcut matches |
| options.enableInInputs | boolean | false | Allow hotkey triggers when user is focused inside input or textarea |
| options.preventDefault | boolean | true | Automatically prevent default browser action |
| options.target | RefObject<HTMLElement \| null> \| Document \| Window \| null | window | Event target to bind the keydown listener to (defaults to window) |
| options.stopPropagation | boolean | false | Stop event propagation when a combo matches |
| options.enabled | boolean | true | Whether the hotkey listener is active |

## Return value

Signature: `void`

## Source

/docs/hooks/use-hotkey
