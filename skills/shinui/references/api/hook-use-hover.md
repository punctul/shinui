<!-- AUTO-GENERATED from apps/docs/content/hooks/use-hover/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useHover

> Headless utility hook · [Live documentation](/docs/hooks/use-hover)

Tracks hover state on an element using Pointer Events with enter and leave debounce delays to prevent flicker. Returns a React 19 callback ref so conditionally rendered nodes attach listeners when they mount.

## Installation

Eject the source into your project:

```bash
npx shinui add use-hover
```

Or import the published package:

```tsx
import { useHover } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| options.enterDelay | number | 0 | Delay in ms before setting isHovered=true |
| options.leaveDelay | number | 0 | Delay in ms before setting isHovered=false |

## Return value

Signature: `[RefCallback<T>, boolean]`

| Return key | Type | Description |
| :--- | :--- | :--- |
| [0] ref | RefCallback<T> | Callback ref to attach to the hover target; returns a React 19 cleanup that detaches listeners on unmount |
| [1] isHovered | boolean | Whether pointer is currently hovering over target |

## Source

/docs/hooks/use-hover
