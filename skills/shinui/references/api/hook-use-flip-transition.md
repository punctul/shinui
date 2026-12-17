<!-- AUTO-GENERATED from apps/docs/content/hooks/use-flip-transition/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useFlipTransition

> Headless utility hook · [Live documentation](/docs/hooks/use-flip-transition)

Plays a one-shot FLIP-lite translate for reordered list items. Read the previous offsets before changing state, then pass the moved items after render so CSS glides them from the old position to the live layout position. Becomes a no-op under prefers-reduced-motion: reduce.

## Installation

Eject the source into your project:

```bash
npx shinui add use-flip-transition
```

Or import the published package:

```tsx
import { useFlipTransition } from "@punctul/primitives/motion";
```

## Return value

Signature: `(items: readonly FlipTransitionItem[]) => void`

| Return key | Type | Description |
| :--- | :--- | :--- |
| playFlip | (items: readonly FlipTransitionItem[]) => void | Animates the supplied items; each item carries element, from (previous offset), and to (current offset) in pixels (no-op when reduced motion is preferred) |

## Source

/docs/hooks/use-flip-transition
