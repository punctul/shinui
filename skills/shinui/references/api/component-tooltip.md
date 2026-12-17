<!-- AUTO-GENERATED from apps/docs/content/components/tooltip/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Tooltip

> Client component · [Live documentation](/docs/components/tooltip)

Lightweight floating tooltip with smart screen-collision detection, configurable delay, and ARIA tooltip role.

## Installation

Eject the source into your project:

```bash
npx shinui add tooltip
```

Or import the published package:

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@punctul/core/tooltip";
```

## Props

### Tooltip

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placement | Placement | 'top' | Preferred floating position relative to child trigger |
| delayDuration | number | 200 | Hover delay in milliseconds before tooltip appears |
| open | boolean | — | Controlled tooltip visibility state |
| onOpenChange | (open: boolean) => void | — | Event handler fired when tooltip toggles |
| defaultOpen | boolean | false | Initial uncontrolled open state |
| strategy | 'absolute' \| 'fixed' | 'absolute' | Floating UI positioning strategy for the tooltip panel |

### TooltipTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default hover/focus trigger element — element form works from Server Components, function form requires a Client Component. Custom elements own their styling; ref, ARIA, handlers and your className are merged |
| children | ReactNode | — | Content forwarded into the rendered trigger element |

### TooltipContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Tooltip message content rendered inside role='tooltip' |
| sideOffset | number | 6 | Pixel offset distance from the trigger |
| showArrow | boolean | false | Renders a decorative arrow element |

## Source

/docs/components/tooltip
