<!-- AUTO-GENERATED from apps/docs/content/components/tabs/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Tabs

> Client component · [Live documentation](/docs/components/tabs)

Accessible navigation tabs with horizontal/vertical roving keyboard focus, automatic panel switching, and smooth active indicator.

## Installation

Eject the source into your project:

```bash
npx shinui add tabs
```

Or import the published package:

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@punctul/core/tabs";
```

## Props

### Tabs

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string | — | Controlled active tab key |
| defaultValue | string | — | Initial active tab key in uncontrolled mode; when omitted, the first TabsTrigger is selected automatically |
| onValueChange | (value: string) => void | — | Callback fired when active tab changes |
| variant | 'soft' \| 'line' \| 'outline' | 'soft' | Visual indicator and track style (soft filled track, underline, or outline track) |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Tab button size and padding scale |
| orientation | 'horizontal' \| 'vertical' | 'horizontal' | Tabs layout axis and roving arrow key navigation |
| activationMode | 'automatic' \| 'manual' | 'automatic' | Whether focusing a tab via arrow keys activates its panel immediately ('automatic') or requires pressing Enter/Space ('manual') |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the active tab indicator. |

### TabsList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Container for TabsTrigger buttons (role='tablist') |

### TabsTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Unique value key identifying this tab |
| color | ShinColorProp | — | Optional custom color override for this specific tab trigger |
| disabled | boolean | false | Disables tab selection |
| startSlot | ReactNode | — | Logical inline-start slot before the tab label; preferred over the deprecated `leftSlot` alias |
| endSlot | ReactNode | — | Logical inline-end slot after the tab label; preferred over the deprecated `rightSlot` alias |
| leftSlot | ReactNode | — | Deprecated alias for `startSlot`; `startSlot` takes precedence |
| rightSlot | ReactNode | — | Deprecated alias for `endSlot`; `endSlot` takes precedence |

### TabsContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | string | — | Matching value key determining panel visibility |
| forceMount | boolean | false | Keeps the panel mounted while inactive (hidden instead of unmounted) |

## Source

/docs/components/tabs
