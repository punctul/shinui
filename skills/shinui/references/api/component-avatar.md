<!-- AUTO-GENERATED from apps/docs/content/components/avatar/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Avatar

> React Server Component (RSC) · [Live documentation](/docs/components/avatar)

User avatar component with automatic image fallback to initials or placeholder icon, status indicators, and grouped overlapping stack.

## Installation

Eject the source into your project:

```bash
npx shinui add avatar
```

Or import the published package:

```tsx
import { Avatar, AvatarGroup } from "@punctul/core/avatar";
```

## Props

### Avatar

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| src | string | — | Image URL for the avatar |
| alt | string | — | Accessibility text alternative for image |
| fallback | ReactNode | — | Fallback text or initials displayed when image fails to load |
| size | 'sm' \| 'md' \| 'lg' \| 'xl' | 'md' | Diameter dimension scale |
| status | 'online' \| 'offline' \| 'busy' \| 'away' | — | Optional colored presence indicator dot |
| color | ShinColorProp | — | Semantic intent token (primary, accent, success, etc.) or custom CSS color for initials fallback background tint and text (0 KB inline styles for tokens) |

### AvatarGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| max | number | — | Maximum avatars visible before truncating into a '+N' counter bubble |
| spacing | 'tight' \| 'normal' | 'normal' | Negative overlap spacing between stacked avatars |
| size | 'sm' \| 'md' \| 'lg' \| 'xl' | — | Default avatar size inherited by group members and the '+N' overflow bubble |

## Source

/docs/components/avatar
