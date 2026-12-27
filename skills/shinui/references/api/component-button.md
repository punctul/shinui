<!-- AUTO-GENERATED from apps/docs/content/components/button/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Button

> React Server Component (RSC) · [Live documentation](/docs/components/button)

Server-safe button rendering a native <button> or <a>, with an optional ButtonInteractive client entry for ripple and pending states.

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
| color | ShinColorProp | — | Semantic intent token (primary, secondary, accent, success, warning, danger) or a custom CSS color. |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Size and padding density scale |
| href | string | undefined | Renders as an accessible anchor <a> when href is specified |
| startSlot | ReactNode | undefined | Logical inline-start content or icon; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | undefined | Logical inline-end content or icon; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | undefined | Deprecated alias for `startSlot` (leading content or icon); `startSlot` takes precedence |
| rightSlot | ReactNode | undefined | Deprecated alias for `endSlot` (trailing content or icon); `endSlot` takes precedence |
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
