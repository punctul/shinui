<!-- AUTO-GENERATED from apps/docs/content/components/navbar/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Navbar

> Client component · [Live documentation](/docs/components/navbar)

Sticky top bar with token-driven surfaces, a centered content rail, and rAF-throttled scroll-hide behaviour. Compose brand, navigation, and actions inside NavbarInner.

## Installation

Eject the source into your project:

```bash
npx shinui add navbar
```

Or import the published package:

```tsx
import { Navbar, NavbarInner } from "@punctul/core/navbar";
```

## Props

### Navbar

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| variant | 'solid' \| 'blur' \| 'transparent' \| 'ghost' | 'solid' | Surface treatment; ghost keeps only layout and behavior |
| hideOnScroll | boolean | true | Hide when scrolling down, reveal when scrolling up |
| hideThreshold | number | 120 | Scroll depth (px) that must be exceeded before hiding |
| children * | ReactNode | — | Brand, navigation, and actions composed by the consumer |

## Source

/docs/components/navbar
