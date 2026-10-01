# @punctul/core

Ultra-lightweight React 19 components — **RSC-split, Web Platform-first, performance data UI**. Ships overlays (native `<dialog>`, Popover API), forms, navigation, 13 micro-chart types, a virtualized list, and a semantic DataTable.

Full documentation and live playgrounds: run the docs app from the monorepo root (`bun run dev:docs`).

## Install

```bash
bun add @punctul/core @punctul/tokens
```

```tsx
import "@punctul/tokens/css";
import "@punctul/core/styles.css";

import { Button } from "@punctul/core/button";
import { DataTable } from "@punctul/core/table";
import { LineChart } from "@punctul/core/line-chart";
```

Every component is a granular subpath export (`@punctul/core/modal`, `@punctul/core/list`, `@punctul/core/virtual-list`, `@punctul/core/chart`, …) so bundlers tree-shake down to exactly what you import. Static components render as Server Components with **0 KB client JS**; interactive pieces live in opt-in client sub-components.

## Peer dependencies

- `react` ^19
- `react-dom` ^19

Runtime dependencies: `@floating-ui/dom`, `clsx`, plus the `@punctul/*` workspace packages.

## License

MIT © ShinUI
