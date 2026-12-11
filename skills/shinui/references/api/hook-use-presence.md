<!-- AUTO-GENERATED from apps/docs/content/hooks/use-presence/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# usePresence

> Headless utility hook · [Live documentation](/docs/hooks/use-presence)

Keeps an exiting element mounted in the DOM while its CSS exit animation or transition plays, unmounting cleanly after waitForExit settles.

## Installation

Eject the source into your project:

```bash
npx shinui add use-presence
```

Or import the published package:

```tsx
import { usePresence } from "@punctul/primitives/motion";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open * | boolean | — | Declarative visibility state of the animated node |
| options.onExitComplete | () => void | undefined | Callback invoked once exit animation finishes and node unmounts |

## Return value

Signature: `UsePresenceResult<TElement>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| present | boolean | Keep rendering node while true; covers the entire exit animation window |
| ref | RefObject<TElement \| null> | Attach to animated element so its exit transitions can be awaited |

## Source

/docs/hooks/use-presence
