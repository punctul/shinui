<!-- AUTO-GENERATED from apps/docs/content/hooks/use-isomorphic-layout-effect/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useIsomorphicLayoutEffect

> Headless utility hook · [Live documentation](/docs/hooks/use-isomorphic-layout-effect)

SSR-safe layout effect that uses useLayoutEffect on the client and useEffect during server rendering, avoiding React hydration warnings while keeping layout measurements synchronous in the browser.

## Installation

Eject the source into your project:

```bash
npx shinui add use-isomorphic-layout-effect
```

Or import the published package:

```tsx
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| effect * | EffectCallback | — | Effect function; may return a cleanup function |
| deps | DependencyList \| undefined | undefined | Re-run the effect when a dependency changes |

## Return value

Signature: `void`

## Source

/docs/hooks/use-isomorphic-layout-effect
