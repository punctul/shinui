<!-- AUTO-GENERATED from apps/docs/content/hooks/use-animated-number/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useAnimatedNumber

> Headless utility hook · [Live documentation](/docs/hooks/use-animated-number)

Animates a numeric value toward its target with an ease-out tween on requestAnimationFrame, honoring prefers-reduced-motion.

## Installation

Eject the source into your project:

```bash
npx shinui add use-animated-number
```

Or import the published package:

```tsx
import { useAnimatedNumber } from "@punctul/primitives/motion";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | number | — | Target numeric value to animate toward |
| options.durationMs | number | 300 | Interpolation duration in milliseconds |

## Return value

Signature: `number`

| Return key | Type | Description |
| :--- | :--- | :--- |
| display | number | Current interpolated numeric value |

## Source

/docs/hooks/use-animated-number
