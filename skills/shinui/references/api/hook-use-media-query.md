<!-- AUTO-GENERATED from apps/docs/content/hooks/use-media-query/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useMediaQuery

> Headless utility hook · [Live documentation](/docs/hooks/use-media-query)

SSR-safe responsive media query hook using useSyncExternalStore and window.matchMedia with zero hydration lag.

## Installation

Eject the source into your project:

```bash
npx shinui add use-media-query
```

Or import the published package:

```tsx
import { useMediaQuery } from "@punctul/primitives/sensors";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| query * | string | — | CSS media query string (e.g., '(min-width: 768px)', '(prefers-color-scheme: dark)') |
| defaultValue | boolean | false | Fallback value returned during SSR and before window matches |

## Return value

Signature: `boolean`

| Return key | Type | Description |
| :--- | :--- | :--- |
| matches | boolean | True if the media query currently matches the viewport or system settings |

## Source

/docs/hooks/use-media-query
