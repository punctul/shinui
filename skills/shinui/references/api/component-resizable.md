<!-- AUTO-GENERATED from apps/docs/content/components/resizable/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# SplitPanes

> Client component · [Live documentation](/docs/components/resizable)

Two-pane resizable split with a draggable, keyboard-accessible separator (WAI-ARIA separator pattern). Pointer drags move the selected pane directly on the compositor.

## Installation

Eject the source into your project:

```bash
npx shinui add resizable
```

Or import the published package:

```tsx
import { SplitPanes } from "@punctul/core/resizable";
```

## Props

### SplitPanes

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| orientation | 'horizontal' \| 'vertical' | 'horizontal' | Direction of the split (panes side by side or stacked) |
| resizePane | 'first' \| 'second' | 'first' | Which pane the separator resizes |
| stackBelow | 'sm' \| 'md' \| 'lg' | — | Stack panes vertically below this breakpoint via pure CSS without remounting |
| defaultSize | number | 340 | Initial resized-pane size in px |
| size / onSizeChange | number / (size: number) => void | — | Controlled size and live change callback |
| minSize | number | 120 | Lower clamp for the resized pane in px |
| maxSize | number | — | Upper clamp; defaults to the container minus handle and minSize |
| onResize / onResizeStart | (size: number) => void / () => void | — | Committed size on drag end/keyboard move, and drag start |
| handleLabel | string | 'Resize panes' | Accessible name for the draggable separator |
| first / second * | ReactNode | — | Pane contents; the resizePane pane is the sized one |

## Source

/docs/components/resizable
