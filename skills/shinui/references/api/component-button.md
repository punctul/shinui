<!-- AUTO-GENERATED from apps/docs/content/components/button/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Button

> React Server Component (RSC) · [Live documentation](/docs/components/button)

Server-First button component rendering native <button> or <a> tag, with zero client JS overhead and optional interactive client ripple wrapper.

## Installation

Eject the source into your project:

```bash
npx shinui add button
```

Or import the published package:

```tsx
import { Button } from "@punctul/core/button";
import { ButtonInteractive } from "@punctul/core/button/interactive";
```

## Props

### Button

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'solid' \| 'soft' \| 'outline' \| 'ghost' | 'solid' | Visual surface style (solid, soft, outline, or ghost); use the color prop for semantic intents (e.g. color="danger") |
| color | ShinColorProp | — | Semantic intent token (primary, secondary, accent, success, warning, danger) or custom CSS color. Tokens render as data-color with 0 KB inline styles and automatic dark mode contrast. |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Size and padding density scale |
| href | string | undefined | Renders as an accessible anchor <a> when href is specified |
| leftSlot | ReactNode | undefined | Leading content or icon |
| rightSlot | ReactNode | undefined | Trailing content or icon |
| iconOnly | boolean | false | Renders button as an equal 1:1 aspect-ratio square for standalone icons |
| disabled | boolean | false | Disables interaction and triggers visual muted state |
| type | 'button' \| 'submit' \| 'reset' | — | Native HTML button type attribute |
| target | string | — | Anchor target forwarded when `href` is set (for example `_blank`) |
| rel | string | — | Anchor rel forwarded when `href` is set (for example `"noopener noreferrer"`) |

### ButtonInteractive

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| loading | boolean | false | Displays spinner and disables interactions during async tasks |
| loadingText | ReactNode | undefined | Temporary label displayed while loading is active |
| haptic | boolean | false | Triggers subtle Web Haptic vibration on supported touch devices |

## Source

/docs/components/button
