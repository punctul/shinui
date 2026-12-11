<!-- AUTO-GENERATED from apps/docs/content/hooks/use-clipboard/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useClipboard

> Headless utility hook · [Live documentation](/docs/hooks/use-clipboard)

Copies text to clipboard with auto-resetting feedback timer (hasCopied) and fallback for older browsers.

## Installation

Eject the source into your project:

```bash
npx shinui add use-clipboard
```

Or import the published package:

```tsx
import { useClipboard } from "@punctul/primitives/a11y";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.timeout | number | 2000 | Duration in milliseconds before hasCopied resets to false |

## Return value

Signature: `UseClipboardReturn`

| Return key | Type | Description |
| :--- | :--- | :--- |
| copy | (text: string) => Promise<boolean> | Asynchronous copy function with fallback for legacy browsers |
| hasCopied | boolean | True for timeout ms after text is successfully copied |
| error | Error \| null | Error encountered during copy operation if any |
| reset | () => void | Manually resets hasCopied and error states immediately |

## Source

/docs/hooks/use-clipboard
