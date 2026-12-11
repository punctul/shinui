<!-- AUTO-GENERATED from apps/docs/content/hooks/use-animated-list/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useAnimatedList

> Headless utility hook · [Live documentation](/docs/hooks/use-animated-list)

List adapter for exit animations (toasts, stacked notifications). Removed items stay rendered with open: false until exit transitions settle.

## Installation

Eject the source into your project:

```bash
npx shinui add use-animated-list
```

Or import the published package:

```tsx
import { useAnimatedList } from "@punctul/primitives/motion";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| items * | readonly T[] | — | Source list of items to render |
| getKey * | (item: T) => string | — | Function returning unique key identifier for each item |

## Return value

Signature: `AnimatedListEntry<T, TElement>[]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| entries | AnimatedListEntry<T, TElement>[] | Array of rendered entries including open state and ref for exit transitions |

## Source

/docs/hooks/use-animated-list
