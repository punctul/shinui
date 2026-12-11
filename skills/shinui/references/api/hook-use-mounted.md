<!-- AUTO-GENERATED from apps/docs/content/hooks/use-mounted/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useMounted

> Headless utility hook · [Live documentation](/docs/hooks/use-mounted)

SSR-safe hydration flag. Returns false during server rendering and initial hydration, then true once React attaches to the client — use it to defer environment-dependent values such as today's date or the browser locale.

## Installation

Eject the source into your project:

```bash
npx shinui add use-mounted
```

Or import the published package:

```tsx
import { useMounted } from "@punctul/primitives/sensors";
```

## Return value

Signature: `boolean`

| Return key | Type | Description |
| :--- | :--- | :--- |
| isMounted | boolean | False on the server and during hydration; true after the client render commits |

## Source

/docs/hooks/use-mounted
