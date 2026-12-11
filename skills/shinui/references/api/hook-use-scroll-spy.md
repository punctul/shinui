<!-- AUTO-GENERATED from apps/docs/content/hooks/use-scroll-spy/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useScrollSpy

> Headless utility hook · [Live documentation](/docs/hooks/use-scroll-spy)

Tracks which anchored section is inside the reading band of the viewport. Headless: pass section ids, wire the active id to aria-current on your own links.

## Installation

Eject the source into your project:

```bash
npx shinui add use-scroll-spy
```

Or import the published package:

```tsx
import { useScrollSpy } from "@punctul/primitives/sensors";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| ids * | readonly string[] | — | Section element ids, in document order |
| options.rootMargin | string | "-80px 0% -60% 0%" | IntersectionObserver root margin; the default skips the top ~80px and the bottom 60% of the viewport |
| options.updateKey | string \| number | — | Primitive key that forces re-observation when the section elements are replaced but their ids stay the same (e.g. pass the current pathname) |

## Return value

Signature: `string | null`

| Return key | Type | Description |
| :--- | :--- | :--- |
| activeId | string \| null | Id of the first visible section in document order (null when the list is empty) |

## Source

/docs/hooks/use-scroll-spy
