<!-- AUTO-GENERATED from apps/docs/content/hooks/use-floating/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useFloating

> Headless utility hook · [Live documentation](/docs/hooks/use-floating)

Anchored floating positioning primitive using @floating-ui/dom. Handles collision detection (flip, shift), auto-updates on scroll and resize, and can delegate final positioning to onPosition for custom styling.

## Installation

Eject the source into your project:

```bash
npx shinui add use-floating
```

Or import the published package:

```tsx
import { useFloating } from "@punctul/primitives/overlay";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.open * | boolean | — | Whether the floating element is active and anchored |
| options.referenceRef * | RefObject<ReferenceElement \| null> | — | Anchor reference element or virtual pointer element |
| options.contentRef * | RefObject<HTMLElement \| null> | — | Floating content element to position |
| options.placement | Placement | 'bottom' | Placement relative to anchor (top, bottom, left, right, etc.) |
| options.strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy |
| options.offset | number | 8 | Pixel gap between reference and floating content |
| options.padding | number | 8 | Viewport edge padding for collision shift |
| options.fallbackPlacements | Placement[] \| undefined | undefined | Placement fallbacks tried by flip when the preferred side does not fit |
| options.middleware | Middleware[] \| undefined | undefined | Custom floating-ui middleware; replaces the default offset + flip + shift stack |
| options.arrowRef | RefObject<HTMLElement \| null> \| undefined | undefined | Optional arrow element ref positioned automatically with floating-ui arrow() middleware |
| options.arrowPadding | number | 6 | Minimum edge padding in px between the arrow and surface corners |
| options.onPosition | ((position: FloatingPosition) => void) \| undefined | undefined | Receives computed x/y, placement, middlewareData, and the reference/content elements for custom styling instead of the default left/top write |
| options.updateKey | number \| undefined | undefined | Change this value to force a reposition while open (for example, a context menu re-anchored to a new pointer position) |

## Return value

Signature: `void`

## Source

/docs/hooks/use-floating
