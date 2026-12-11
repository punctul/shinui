<!-- AUTO-GENERATED from apps/docs/content/hooks/use-scroll/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useScroll

> Headless utility hook · [Live documentation](/docs/hooks/use-scroll)

Tracks scroll coordinates (x, y), scroll direction, and scrolling status with frame-aligned requestAnimationFrame throttling.

## Installation

Eject the source into your project:

```bash
npx shinui add use-scroll
```

Or import the published package:

```tsx
import { useScroll } from "@punctul/primitives/sensors";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| targetRef | RefObject<HTMLElement \| null> | window | Target scrollable container ref (defaults to window) |

## Return value

Signature: `ScrollPosition`

| Return key | Type | Description |
| :--- | :--- | :--- |
| x | number | Horizontal scroll offset in pixels |
| y | number | Vertical scroll offset in pixels |
| direction | 'up' \| 'down' \| 'left' \| 'right' \| 'idle' | Current scroll travel direction |
| isScrolling | boolean | True while scrolling is in progress; resets to false (direction 'idle') after 150ms of inactivity |

## Source

/docs/hooks/use-scroll
