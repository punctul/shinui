<!-- AUTO-GENERATED from apps/docs/content/components/switch/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Switch

> Client component · [Live documentation](/docs/components/switch)

Accessible toggle switch based on native <input type='checkbox' role='switch'> with smooth CSS spring transitions. The native input carries name/required and FormField aria wiring; compose FormField + FormMessage for description/error text.

## Installation

Eject the source into your project:

```bash
npx shinui add switch
```

Or import the published package:

```tsx
import { Switch } from "@punctul/core/switch";
```

## Props

### Switch

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| checked | boolean | — | Controlled boolean checked state |
| defaultChecked | boolean | false | Initial uncontrolled checked state |
| onCheckedChange | (checked: boolean) => void | — | Callback fired when switch is toggled |
| disabled | boolean | false | Disables interaction and applies muted opacity |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Size scale for thumb and track |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or custom CSS color for the active track (0 KB inline styles for tokens) |
| label | ReactNode | — | Accessible inline text label accompanying switch |

## Source

/docs/components/switch
