<!-- AUTO-GENERATED from apps/docs/content/components/textarea/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Textarea

> React Server Component (RSC) · [Live documentation](/docs/components/textarea)

Multi-line text input with constraint validation and CSS field-sizing auto-resize.

## Installation

Eject the source into your project:

```bash
npx shinui add textarea
```

Or import the published package:

```tsx
import { Textarea } from "@punctul/core/textarea";
```

## Props

### Textarea

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'default' \| 'filled' \| 'flush' | 'default' | Visual border and background style |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and font size density |
| autoResize | boolean | false | Automatically expands height based on text content lines |
| showCount | boolean | false | Displays a live character counter while `value` is controlled (requires maxLength); uncontrolled textareas show the max length |
| label | ReactNode | — | Textarea title label |
| error | ReactNode | — | Error flag or message string |
| description | ReactNode | — | Canonical guidance text below the textarea when there is no error |
| helperText | ReactNode | — | Deprecated alias for `description`; `description` takes precedence |

## Source

/docs/components/textarea
