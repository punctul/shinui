<!-- AUTO-GENERATED from apps/docs/content/hooks/use-measure/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useMeasure

> Headless utility hook · [Live documentation](/docs/hooks/use-measure)

Element size measurement hook powered by ResizeObserver with SSR safety; position is refreshed on resize, not scroll.

## Installation

Eject the source into your project:

```bash
npx shinui add use-measure
```

Or import the published package:

```tsx
import { useMeasure } from "@punctul/primitives/performance";
```

## Return value

Signature: `[(node: E | null) => void, ElementBounds]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] refCallback | (node: E \| null) => void | Ref callback attached to measured DOM node |
| [1] bounds | ElementBounds | Content-box { width, height } plus the viewport position captured at the last resize; re-read getBoundingClientRect after scrolling |

## Source

/docs/hooks/use-measure
