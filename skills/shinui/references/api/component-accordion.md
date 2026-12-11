<!-- AUTO-GENERATED from apps/docs/content/components/accordion/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Accordion

> React Server Component (RSC) · [Live documentation](/docs/components/accordion)

Pure HTML5 <details name='...'> accordion with CSS Grid 0fr -> 1fr smooth height animation and 0 KB JavaScript client footprint.

## Installation

Eject the source into your project:

```bash
npx shinui add accordion
```

Or import the published package:

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@punctul/core/accordion";
```

## Props

### Accordion

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| name | string | 'shin-accordion' | Native HTML details group name enabling single-item exclusivity |
| type | 'single' \| 'multiple' | 'single' | Whether only one panel or multiple panels can expand simultaneously |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Padding and typography density scale |

### AccordionItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| name | string | — | Override details group name for this individual accordion item |
| open | boolean | false | Initial expanded state using native HTML details attribute |
| value | string | — | Optional item identifier forwarded to the underlying <details> element |

### AccordionTrigger

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| hideChevron | boolean | false | Hides the automatic rotating chevron indicator icon |

### AccordionContent

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Collapsible panel content smoothly animated via CSS Grid 0fr -> 1fr |

## Source

/docs/components/accordion
