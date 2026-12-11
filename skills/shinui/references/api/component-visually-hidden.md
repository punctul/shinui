<!-- AUTO-GENERATED from apps/docs/content/components/visually-hidden/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# VisuallyHidden

> React Server Component (RSC) · [Live documentation](/docs/components/visually-hidden)

Server-rendered sr-only text for live regions, icon labels, and auxiliary content that should stay in the accessibility tree only.

## Installation

Eject the source into your project:

```bash
npx shinui add visually-hidden
```

Or import the published package:

```tsx
import { VisuallyHidden } from "@punctul/core/visually-hidden";
```

## Props

### VisuallyHidden

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| as | ElementType | 'span' | Polymorphic element to render |
| live | 'polite' \| 'assertive' | — | Turns the element into a live region with the given politeness |
| atomic | boolean | false | Announces the whole region instead of only the changed text |

## Source

/docs/components/visually-hidden
