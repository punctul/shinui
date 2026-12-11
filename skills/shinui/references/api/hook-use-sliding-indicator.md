<!-- AUTO-GENERATED from apps/docs/content/hooks/use-sliding-indicator/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useSlidingIndicator

> Headless utility hook · [Live documentation](/docs/hooks/use-sliding-indicator)

Positions one absolutely-positioned indicator over the active item of a container (sliding tabs pill, segmented radio control). Measures on mount, container resize, window resize, and when updateKey changes.

## Installation

Eject the source into your project:

```bash
npx shinui add use-sliding-indicator
```

Or import the published package:

```tsx
import { useSlidingIndicator } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| resolveTarget * | (container: TContainer) => HTMLElement \| null | — | Resolve the element to highlight; return null to hide the indicator |
| getIndicatorBox | ((target: HTMLElement, container: TContainer, targetBox: DOMRect) => SlidingIndicatorBox) \| undefined | undefined | Map the target bounds to the indicator box; defaults to the target's exact bounds relative to the container |
| enabled | boolean | true | When false the indicator is hidden and measurements are skipped |
| updateKey | string \| number \| undefined | undefined | Primitive key that re-runs measurement when the active item changes; compared with Object.is |

## Return value

Signature: `UseSlidingIndicatorResult<TContainer>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| containerRef | RefObject<TContainer \| null> | Attach to the measured container (merge with a forwarded ref when needed) |
| indicatorRef | RefObject<HTMLSpanElement \| null> | Attach to the absolutely-positioned indicator element |
| measure | () => void | Force a re-measure after an imperative layout change |

## Source

/docs/hooks/use-sliding-indicator
