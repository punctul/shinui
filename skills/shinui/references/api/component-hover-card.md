<!-- AUTO-GENERATED from apps/docs/content/components/hover-card/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# HoverCard

> Client component · [Live documentation](/docs/components/hover-card)

Anchored floating preview for read-only rich hover content, with hover/focus delays and a hoverable card (WCAG 1.4.13). Positioned via @floating-ui/dom; use Popover when the content needs interactive controls.

## Installation

Eject the source into your project:

```bash
npx shinui add hover-card
```

Or import the published package:

```tsx
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@punctul/core/hover-card";
```

## Props

### HoverCard

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| delayDuration | number | 300 | Delay before opening on hover, in ms (focus opens instantly) |
| placement | Placement ('top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'left' \| 'right' \| ...) | 'bottom' | Preferred @floating-ui/dom placement with viewport collision fallbacks |
| defaultOpen / open / onOpenChange | boolean / boolean / (open) => void | — | Controlled and uncontrolled open state |
| contentId | string | — | Stable id for the floating content (used by aria-describedby) |
| strategy | 'absolute' \| 'fixed' | 'absolute' | Floating positioning strategy; use `fixed` inside transformed or overflow-clipped containers |

### HoverCardTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default trigger (typically an anchor or <Link>) — custom elements own their styling; ref, ARIA, handlers and your className are merged |

### HoverCardContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| sideOffset | number | 8 | Distance between trigger and card, in px |
| showArrow | boolean | false | Render a directional pointer arrow anchored to the trigger |

## Source

/docs/components/hover-card
