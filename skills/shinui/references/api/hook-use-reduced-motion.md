<!-- AUTO-GENERATED from apps/docs/content/hooks/use-reduced-motion/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useReducedMotion

> Headless utility hook · [Live documentation](/docs/hooks/use-reduced-motion)

Reactive prefers-reduced-motion sensor for JavaScript-driven motion. CSS motion should keep using the duration tokens, which collapse in the reduced-motion media query; use this hook for numeric tweens, FLIP, and scroll behavior. Outside React (renderer tweens, rAF loops), use the pure prefersReducedMotion() helper from @punctul/primitives/motion.

## Installation

Eject the source into your project:

```bash
npx shinui add use-reduced-motion
```

Or import the published package:

```tsx
import { useReducedMotion } from "@punctul/primitives/sensors";
```

## Return value

Signature: `boolean`

| Return key | Type | Description |
| :--- | :--- | :--- |
| prefersReducedMotion | boolean | True while the user asks the operating system to minimize non-essential motion; updates live when the preference changes |

## Source

/docs/hooks/use-reduced-motion
