<!-- AUTO-GENERATED from apps/docs/content/hooks/use-stick-to-bottom/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useStickToBottom

> Headless utility hook · [Live documentation](/docs/hooks/use-stick-to-bottom)

Pins a scroll container to the bottom as content is appended, until the user scrolls up. Exposes `isAtBottom` and `scrollToBottom()` for streaming logs and conversations.

## Installation

Eject the source into your project:

```bash
npx shinui add use-stick-to-bottom
```

Or import the published package:

```tsx
import { useStickToBottom } from "@punctul/primitives/performance";
```

## Parameters & options

### useStickToBottom

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| threshold | number | 24 | Distance in pixels from the bottom still treated as at bottom |
| enabled | boolean | true | Disable auto-follow while still reporting `isAtBottom` |

## Return value

Signature: `UseStickToBottomResult<T>`

### useStickToBottom

| Return key | Type | Description |
| :--- | :--- | :--- |
| ref | RefCallback<T> | Callback ref to attach to the scroll container |
| isAtBottom | boolean | Whether the container is currently within threshold of the bottom |
| scrollToBottom | (behavior?: ScrollBehavior) => void | Scroll to the bottom and resume auto-follow |

## Source

/docs/hooks/use-stick-to-bottom
