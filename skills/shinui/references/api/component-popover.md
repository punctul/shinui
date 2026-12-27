<!-- AUTO-GENERATED from apps/docs/content/components/popover/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Popover

> Client component · [Live documentation](/docs/components/popover)

Anchored floating popover primitive combining browser Top Layer with @floating-ui/dom positioning and click-outside light dismiss.

## Installation

Eject the source into your project:

```bash
npx shinui add popover
```

Or import the published package:

```tsx
import { Popover, PopoverTrigger, PopoverContent } from "@punctul/core/popover";
```

## Props

### Popover

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open | boolean | — | Controlled floating popover visibility state |
| defaultOpen | boolean | false | Initial uncontrolled popover visibility |
| onOpenChange | (open: boolean) => void | — | Event handler fired when open status changes |
| placement | Placement | 'bottom' | Floating position relative to trigger (top, bottom, left, right, -start, -end) |
| strategy | 'absolute' \| 'fixed' | 'absolute' | CSS positioning strategy (@floating-ui/dom) |
| density | "compact" \| "default" \| "ultra" | — | Density scope applied to portaled popover content and descendants |

### PopoverTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <Button variant="outline"> trigger — pass an element (render={<Button />}) or a function receiving the merged trigger props; element form works from Server Components. Custom elements own their styling |
| children | ReactNode | — | Content forwarded into the rendered trigger element |

### PopoverContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| offsetValue | number | 8 | Pixel gap between trigger element and popover container |
| forceMount | boolean | false | Forces DOM mounting for animation exit orchestrations |
| autoFocus | boolean | — | Moves focus into the popover on open (defaults to true when role is `dialog`) |
| initialFocus | RefObject<HTMLElement \| null> | — | Element focused instead of the first focusable descendant |

## Source

/docs/components/popover
