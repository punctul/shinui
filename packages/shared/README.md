# @punctul/shared

Pure, stateless utilities and algorithms shared across ShinUI packages — no React state, no side effects.

## Install

```bash
bun add @punctul/shared
```

## Subpaths

```ts
import { cn } from "@punctul/shared/style";            // clsx class joiner
import { KEYS } from "@punctul/shared/constants";      // keyboard, ARIA, timing constants
import { mergeRefs, isBrowser } from "@punctul/shared/dom";
import { getLinearScale, downsampleLTTB, getMonotoneSplinePath } from "@punctul/shared/math";
import { getCalendarGrid, isSameDay } from "@punctul/shared/date";
import { normalizeSearchText } from "@punctul/shared/text"; // "Đà Nẵng" → "da nang"
```

| Subpath | Contents |
| :--- | :--- |
| `style` | `cn()` conditional class joining |
| `constants` | Keyboard keys, ARIA roles, timing constants |
| `dom` | `mergeRefs`, event composition, focus helpers, SSR-safe environment checks |
| `math` | Chart algorithms: linear scales, LTTB downsampling, monotone splines, polar coordinates, squarified treemaps |
| `date` | Zero-dependency calendar grids, calendar systems (Gregorian/solar/Temporal), and date comparisons |
| `text` | `normalizeSearchText`: case- and accent-insensitive folding for search filters |

## License

MIT © ShinUI
