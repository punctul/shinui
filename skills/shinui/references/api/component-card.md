<!-- AUTO-GENERATED from apps/docs/content/components/card/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Card

> React Server Component (RSC) · [Live documentation](/docs/components/card)

Pure Server Component surface container with image media, header actions, aligned footer actions, multiple visual variants (default, elevated, glass, interactive), density scales, and a horizontal media layout.

## Installation

Eject the source into your project:

```bash
npx shinui add card
```

Or import the published package:

```tsx
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardImage, CardTitle } from "@punctul/core/card";
```

## Props

### Card

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'elevated' \| 'glass' \| 'interactive' | 'default' | Border, shadow, and hover interaction variant |
| interactive | boolean | false | Enable interactive hover/press feedback orthogonally on any card variant |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Internal padding scale |
| as | ElementType | 'div' | HTML element to render as (e.g. 'article', 'section', 'a') |
| orientation | 'vertical' \| 'horizontal' | 'vertical' | Horizontal places the image left of the content; collapses to vertical below 40rem |

### CardImage

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| src | string | — | Image URL rendered full-bleed at the top (or left) of the card |
| alt | string | — | Accessibility text alternative; when href is set it also names the link, so do not leave it empty |
| ratio | 'video' \| 'square' \| 'auto' | 'video' | Media frame aspect ratio; auto keeps the image's intrinsic ratio |
| href | string | — | Wraps the image in a link; pair it with a title link to the same destination |

### CardHeader

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Container slot for the title, description, and optional CardAction |

### CardAction

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Top-right header slot for a badge, icon button, or menu trigger |

### CardTitle

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Primary card heading |
| as | 'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | 'h3' | Heading element rendered by the card title |

### CardDescription

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Secondary muted subtitle text |

### CardContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Main body area of card |

### CardFooter

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| align | 'start' \| 'end' \| 'between' | 'start' | Footer action placement: start, end, or spread between both edges |
| children | ReactNode | — | Bottom action slot for buttons and meta links |

## Source

/docs/components/card
