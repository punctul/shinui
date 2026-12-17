# Rule 04: Styling (Tailwind v4), Tokens & Accessibility (A11y)

This document establishes the standards for styling, animations, design tokens, and accessibility (A11y) compliance across ShinUI.

---

## 1. Design Tokens & Tailwind v4

1. **Tokens-First (`tokens.css`):**
   - Never hardcode raw hex values (`#ffffff`, `#000000`) or ad-hoc pixel dimensions directly in components.
   - Always reference standard CSS custom properties:
     - Colors: `--shin-bg`, `--shin-fg`, `--shin-primary`, `--shin-secondary`, `--shin-muted`, `--shin-border`, `--shin-destructive`.
     - Radii: `--shin-radius-sm`, `--shin-radius-md`, `--shin-radius-lg`, `--shin-radius-full`.
     - Shadows: `--shin-shadow-sm`, `--shin-shadow-md`, `--shin-shadow-lg`.
2. **Density Scaling:**
   - Components should support the `density?: "compact" | "default" | "ultra"` property.
   - Density tiers adjust padding and font scaling consistently:
     - `compact`: Reduces height and spacing by 20% for engineering consoles and data-dense dashboards.
     - `default`: Balanced proportions for standard web applications.
     - `ultra`: Minimal padding for HUDs, logs, and compact data grids.
3. **Utility Classes:**
   - Use the `cn(...inputs)` helper (`clsx`-only class joiner) to compose classes. Tailwind conflict resolution belongs to the consumer app.
4. **Component Ownership (Compose Before Styling):**
   - A public component owns its skin. Never re-emit another component's root class (`className="shin-button"`, `.shin-pagination-link`, etc.) or copy its rules.
   - Compose the owning component (`<Button>`, `<NativeSelect>`, `<Pagination>`, `<Popover>`, `<Checkbox>`, `MenuSeparatorBase`) with layout-only `className`.
   - `bun run check:css-deps` enforces that every emitted `shin-*` class reaches the component's built stylesheet; see [docs/css-naming.md](../../docs/css-naming.md) §2.3.1 for the ownership table and documented non-composable pairs.

---

## 2. Accessibility Standards (WCAG 2.1 Level AA)

1. **Keyboard Navigation:**
   - `Tab`: Cycle between interactive elements.
   - `Escape`: Close `Modal`, `Popover`, and `DropdownMenu` immediately.
   - `ArrowUp`, `ArrowDown`, `Home`, `End`: Navigate through menus, listboxes, and select options via `useRovingFocus`.
   - `Space`, `Enter`: Activate buttons, links, and accordion triggers.
2. **ARIA Roles & Attributes:**
   - Modal: Use semantic `<dialog>` (or `role="dialog"`), `aria-modal="true"`, `aria-labelledby`, and `aria-describedby`.
   - Popover: Ensure appropriate `aria-expanded` and `aria-haspopup` bindings.
   - Switch: Render `<input type="checkbox" role="switch">` with `aria-checked`.
   - Table: Set `aria-sort="ascending" | "descending"` on actively sorted column headers.
3. **Color Contrast:**
   - Maintain minimum contrast ratios of **4.5:1** for body text and **3:1** for large headings and interactive controls.

---

## 3. Component-First Styling (Consumer Apps)

The Tailwind bridge is a **layout escape hatch**, not a second styling system. This section
applies to consumer apps (`apps/**` and downstream applications), not to `@punctul/core`
internals, which keep structural `shin-*` classes plus data attributes.

1. **Component before markup.** If `@punctul/core` exports a component for the need, render it.
2. **Props before `className`.** On a ShinUI component, `className` may express layout and
   placement only:
   - display, flex/grid, alignment, gap, space-between, width/height/min/max, margin,
     position, overflow, and responsive visibility.
   - It **must not** express typography, text color, background, border color, radius, shadow,
     or padding owned by the component.
3. **Do not restate a component default.** For example, `CardTitle` already carries the card
   title scale; `Text variant="semibold"` already sets weight; `Text variant="caption"` already
   sets size.
4. **Three repetitions become a component.** If the same visual recipe appears three or more
   times and no core component covers it, add a component:
   - generic → `@punctul/core`;
   - showcase-only → `apps/docs/components/**` with a named `.shin-docs-*` CSS class that uses
     `var(--shin-*)` tokens.
5. **Prefer native semantics for emphasis.** Use `<strong>`, `<em>`, `<code>`, and
   `<th scope="row">` before utility classes.
6. **Exceptions are explicit.** Add an inline justification:
   ```tsx
   // shinui-dogfood: allow — reason why the component/primitive cannot be used here.
   ```

**Banned in consumer app shells:**

| Visual family | Use instead |
| :--- | :--- |
| `text-shin-*`, `font-*`, `leading-shin-*`, `tracking-shin-*` | `<Text variant>` / `<Heading size>` / `<Stat>` / `InlineCode`, or native `<strong>`/`<code>` |
| `text-foreground*`, `text-primary`, `text-accent`, … | component `color` props / `Text variant` (decorative icons may use one intent color class) |
| `bg-surface*`, `rounded-*`, `shadow-*` | `<Card>` / `<Alert>` / `<Badge>` / docs-local component, or a named `shin-docs-*` class |
| `border-*`, `divide-*` | `<Separator />`, a component-owned border, or a named `shin-docs-*` class |
| `p-*`/`px-*`/`py-*` on `Card` family | `CardHeader` / `CardContent` composition or `density` |

Tailwind **layout** utilities remain allowed in app shells. Demos under `apps/docs/content/**`
are exempt and intentionally show raw HTML/utility recipes for hooks.

`bun run check:dogfood` enforces this section across every `apps/*/{app,components,src}` source
root. It skips `content/**`, generated files, and honors the inline allow token.
