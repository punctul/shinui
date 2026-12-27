<!-- AUTO-GENERATED from apps/docs/content/hooks/use-floating-overlay/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useFloatingOverlay

> Headless utility hook · [Live documentation](/docs/hooks/use-floating-overlay)

Shared anchored-floating overlay engine that collapses light dismiss (outside press + Escape with focus restore), @floating-ui/dom positioning with auto-update, and exit presence into a single hook. Powers Popover, Select, Combobox, ContextMenu, Tooltip, HoverCard and DatePicker.

## Installation

Eject the source into your project:

```bash
npx shinui add use-floating-overlay
```

Or import the published package:

```tsx
import { useFloatingOverlay } from "@punctul/primitives/overlay";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open * | boolean | — | Whether the overlay is open |
| onOpenChange * | (open: boolean) => void | — | Called with false on Escape / outside press |
| referenceRef * | RefObject<ReferenceElement \| null> | — | Anchor element (or a floating-ui virtual element such as the pointer) |
| contentRef * | RefObject<T \| null> | — | The floating surface element |
| ignoreRefs | RefObject<HTMLElement \| null>[] | — | Refs that must not count as an outside press (e.g. the trigger) |
| restoreFocusOnEscape | RefObject<HTMLElement \| null> \| undefined | undefined | Element refocused after an Escape dismissal (omit to keep focus put) |
| escapeKey | boolean | true | Enable Escape-key dismissal |
| outsidePress | boolean | true | Enable outside-pointer dismissal |
| ignoreSecondaryPointerDown | boolean | false | Ignore secondary-button pointerdown events when checking outside clicks |
| focusOut | boolean | false | Dismiss when focus leaves the surface (for example, Tab navigation) |
| placement | Placement | 'bottom' | Preferred placement relative to the anchor |
| strategy | Strategy | 'absolute' | CSS positioning strategy passed to floating-ui |
| offset | number | 8 | Pixel gap between the anchor and the surface |
| padding | number | 8 | Viewport edge padding used by collision shift |
| fallbackPlacements | Placement[] \| undefined | undefined | Placement fallbacks tried by flip when the preferred side does not fit |
| middleware | Middleware[] \| undefined | undefined | Custom floating-ui middleware; replaces the default offset + flip + shift stack |
| arrowRef | RefObject<HTMLElement \| null> \| undefined | undefined | Optional arrow element ref positioned automatically with floating-ui arrow() middleware |
| arrowPadding | number | 6 | Minimum edge padding in px between the arrow and surface corners |
| updateKey | number \| undefined | undefined | Change this value to force a reposition while open (for example, a context-menu re-anchor) |
| onPosition | ((position: FloatingPosition) => void) \| undefined | undefined | Receives the computed position instead of the default left/top write, for custom styling |

## Return value

Signature: `UseFloatingOverlayResult<T>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| present | boolean | Keep the surface mounted while its exit transition plays |
| surfaceRef | RefCallback<T> | Merged ref to attach to the surface element (contentRef + presence) |
| state | 'open' \| 'closed' | Value for the surface's data-state attribute |

## Source

/docs/hooks/use-floating-overlay
