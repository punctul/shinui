<!-- AUTO-GENERATED from apps/docs/content/hooks/use-intersection-observer/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useIntersectionObserver

> Headless utility hook · [Live documentation](/docs/hooks/use-intersection-observer)

Native IntersectionObserver hook for viewport detection, infinite scroll triggers, and lazy loading with 0 KB bloatware.

## Installation

Eject the source into your project:

```bash
npx shinui add use-intersection-observer
```

Or import the published package:

```tsx
import { useIntersectionObserver } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.root | Element \| Document \| null | null | Viewport element for checking visibility (defaults to browser viewport) |
| options.rootMargin | string | '0px' | Margin around root element (e.g. '50px') |
| options.threshold | number \| number[] | 0 | Ratio of target visibility needed to trigger (0 to 1) |
| options.triggerOnce | boolean | false | Disconnects observer once element enters viewport |
| options.enabled | boolean | true | Whether the observer is currently actively observing |

## Return value

Signature: `[(node: E | null) => void, IntersectionObserverEntry | null]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] refCallback | (node: E \| null) => void | Ref callback attached to the target DOM element |
| [1] entry | IntersectionObserverEntry \| null | Latest native IntersectionObserverEntry detailing ratio and visibility |

## Source

/docs/hooks/use-intersection-observer
