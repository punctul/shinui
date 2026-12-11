<!-- AUTO-GENERATED from apps/docs/content/components/scroll-progress/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# ScrollProgress

> Client component · [Live documentation](/docs/components/scroll-progress)

Reading-progress bar driven by the useScroll sensor. The fill animates on the compositor via a scaleX transform — no layout work per frame.

## Installation

Eject the source into your project:

```bash
npx shinui add scroll-progress
```

Or import the published package:

```tsx
import { ScrollProgress } from "@punctul/core/scroll-progress";
```

## Props

### ScrollProgress

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| height | number | 2 | Bar thickness in pixels |
| targetRef | RefObject<HTMLElement \| null> | — | Scroll container to track; defaults to the document |
| position | 'fixed' \| 'absolute' | 'fixed' | Pin to the viewport, or position inside a preview container |
| label | string | 'Reading progress' | Accessible name for the progressbar |
| color | ShinColorProp | 'primary' | Intent Channel color token or custom CSS color for the indicator bar |
| mode | 'js' \| 'css' | 'js' | js updates aria-valuenow and supports custom containers; css uses animation-timeline: scroll(root) as a decorative zero-JS bar |

## Source

/docs/components/scroll-progress
