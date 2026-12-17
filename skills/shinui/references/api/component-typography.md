<!-- AUTO-GENERATED from apps/docs/content/components/typography/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Typography

> React Server Component (RSC) · [Live documentation](/docs/components/typography)

Zero-bundle React Server Component typography suite supporting native CSS text-wrap: balance, fluid scales, line-clamping, and rich prose containers.

## Installation

Eject the source into your project:

```bash
npx shinui add typography
```

Or import the published package:

```tsx
import { Heading, Text, Blockquote, InlineCode, Prose, Typography } from "@punctul/core/typography";
```

## Props

### Heading

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| level | 1 \| 2 \| 3 \| 4 \| 5 \| 6 | 1 | Semantic heading level (renders <h1> to <h6>) |
| size | 'display' \| 'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6' | — | Visual font size overriding standard level scale |
| balance | boolean | true | Applies CSS text-wrap: balance to prevent orphan words |
| gradient | boolean | false | Applies sleek background-clip gradient text styling |
| anchor | boolean | false | Renders a hover/focus-revealed in-page anchor link before the content. Requires `id`; navigates natively via the URL hash (no clipboard island) |
| color | ShinColorProp | — | Typographic text color token (primary, secondary, accent, success, warning, danger, muted, subtle) |

### Text

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| as | 'p' \| 'span' \| 'div' \| 'label' \| 'small' | 'p' | Semantic HTML element to render |
| variant | 'body' \| 'lead' \| 'muted' \| 'caption' \| 'small' \| 'semibold' | 'body' | Text styling preset shorthand (size + line-height + weight + tone); explicit axes override it |
| size | 'sm' \| 'base' \| 'md' \| 'lg' \| '2xl' | — | Font size and paired line-height axis; overrides the variant preset |
| tone | 'default' \| 'muted' \| 'subtle' | — | Text color tone axis; overrides the variant preset (color still wins) |
| weight | 'regular' \| 'medium' \| 'semibold' \| 'bold' \| 'extrabold' | — | Font weight axis; overrides the variant preset |
| color | ShinColorProp | — | Typographic text color token (primary, secondary, accent, success, warning, danger, muted, subtle) |
| truncate | boolean | false | Truncates text with ellipsis on a single line |
| clamp | 1 \| 2 \| 3 \| 4 \| 5 \| 6 | — | Limits text display to specific number of lines via -webkit-line-clamp |
| pretty | boolean | false | Applies CSS text-wrap: pretty for balanced body typography |

### Blockquote

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| author | string | — | Attribution name of the quote author |
| cite | string | — | Source URL or citation publication |

### Prose

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| size | 'sm' \| 'default' \| 'lg' | 'default' | Typographic scale for markdown body documents |

### InlineCode

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Inline code text content rendered in a styled <code> element |
| color | ShinColorProp | — | Intent color channel token (accent, success, warning, danger, muted, ...) or any custom CSS color |

## Source

/docs/components/typography
