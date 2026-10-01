# Rule 07: Leverage Internal Resources & Monorepo Inheritance (Internal Reuse First)

> **Objective:** Ensure every ShinUI component inherits from our tested micro-primitives, utility hooks, and design tokens. This avoids code fragmentation, prevents subtle race conditions (such as conflicting outside-click handlers), and keeps bundle sizes minimal.

---

## 1. Core Philosophy: Do Not Reinvent the Wheel

ShinUI is architected as a layered monorepo:
```
@punctul/tokens      ──► Design Tokens, CSS Variables, Theme Scales
      │
      ▼
@punctul/primitives  ──► Headless Hooks (State, A11y, Performance, Sensors)
      │
      ▼
@punctul/core        ──► Production UI Components (Button, Modal, Popover, Table, etc.)
      │
      ▼
apps/docs           ──► Documentation, Demos, Sandboxes
```

**Non-negotiable principles:**
- Upper layers (`@punctul/core`) **must** reuse primitives and utilities from lower layers (`@punctul/primitives`, `@punctul/tokens`).
- **NEVER** reimplement custom state management, document-level event listeners, or layout measurement if ShinUI already provides a primitive for it.

---

## 2. Mandatory Micro-Primitives Lookup

| Requirement / Pattern | Package & Subpath | Mandatory Hook / Utility | Rationale & Benefits |
| :--- | :--- | :--- | :--- |
| **Controlled & Uncontrolled State** | `@punctul/primitives/state` | `useControllableState` | Idiomatic React 19 dual-state management, zero extraneous re-renders, clean `onChange` callbacks. |
| **Light Dismiss (Click Outside & Escape)** | `@punctul/primitives/a11y` | `useDismiss` | Listens to `pointerdown` outside container, respects `ignoreRefs` (trigger), prevents race conditions. |
| **Keyboard Navigation (Roving Tabindex)** | `@punctul/primitives/a11y` | `useRovingFocus` | Cyclic and bounded horizontal/vertical focus management for Menu, Listbox, and Tabs. |
| **Element Measurement** | `@punctul/primitives/performance` | `useMeasure` | Backed by a singleton `ResizeObserver`, caches coordinates, cleans up on unmount. |
| **Large List Virtualization** | `@punctul/primitives/performance` | `useVirtualList` | Calculates visible slice with overscan buffers; sustains 60/120 FPS. |
| **Debounce Events** | `@punctul/primitives/performance` | `useDebounce` | Supports leading/trailing edge triggers and cancellation for search and scroll events. |
| **Viewport Visibility** | `@punctul/primitives/performance` | `useIntersectionObserver` | Triggers lazy loading and scroll animations via `IntersectionObserver`. |
| **SSR-Safe Media Queries** | `@punctul/primitives/sensors` | `useMediaQuery` | Built on `useSyncExternalStore` with guaranteed zero hydration mismatch. |
| **SSR-Safe Persistent Storage** | `@punctul/primitives/sensors` | `useLocalStorage` | Synchronizes state across browser tabs with full SSR safety. |
| **Class Name Joining** | `@punctul/shared/style` | `cn(...inputs)` | Thin `clsx` wrapper. It intentionally does not resolve Tailwind conflicts; `className` on core components is layout-only. |
| **Colors, Radii, Spacing** | `@punctul/tokens` | CSS variables `var(--shin-*)` | Ensures visual consistency and native light/dark mode support. |

---

## 3. Pre-Implementation Audit Checklist

Before writing any new component or feature logic, verify:
1. **[ ] State:** Does this component accept `value`/`defaultValue` or `open`/`defaultOpen`?
   - ➜ If yes: **You must use `useControllableState`**. Never create a separate `useState` and sync it with `useEffect`.
2. **[ ] Overlay / Dismiss:** Does this component dismiss on outside clicks or the Escape key?
   - ➜ If yes: **You must use `useDismiss`**. Do not attach raw `document.addEventListener("click")` listeners.
3. **[ ] Keyboard:** Does the component contain multiple child elements navigated via arrow keys?
   - ➜ If yes: **You must use `useRovingFocus`**.
4. **[ ] Styling:** Do backgrounds, text colors, borders, and shadows reference `var(--shin-*)` variables?
   - ➜ If not: **Map them to `tokens.css`**. Never use raw hex codes (`#fff`, `#000`) or ad-hoc `rgb(...)` values.

---

## 4. Common Anti-Patterns to Reject

```tsx
// ❌ DON'T: Manual outside click handlers (risks trigger clicks, listener leaks, race conditions)
useEffect(() => {
  const handler = (e) => {
    if (!ref.current?.contains(e.target)) setOpen(false);
  };
  document.addEventListener("mousedown", handler);
  return () => document.removeEventListener("mousedown", handler);
}, []);

// ✅ DO: Use built-in useDismiss
useDismiss({
  ref: contentRef,
  enabled: open,
  onDismiss: () => setOpen(false),
  ignoreRefs: [triggerRef],
});
```

```tsx
// ❌ DON'T: Manual state synchronization causing double re-renders and hydration mismatch
const [isOpen, setIsOpen] = useState(props.defaultOpen ?? false);
useEffect(() => {
  if (props.open !== undefined) setIsOpen(props.open);
}, [props.open]);

// ✅ DO: Use built-in useControllableState
const [open, setOpen] = useControllableState({
  value: props.open,
  defaultValue: props.defaultOpen ?? false,
  onChange: props.onOpenChange,
});
```

```tsx
// ❌ DON'T: Hardcoded color values and ad-hoc inline styles
<div style={{ backgroundColor: "#1e293b", color: "#f8fafc", borderRadius: "8px" }} />

// ✅ DO: Use ShinUI design tokens
<div style={{ backgroundColor: "var(--shin-surface)", color: "var(--shin-fg)", borderRadius: "var(--shin-radius-md)" }} />
```

---

## 5. Consumer-App Dogfooding (Docs App First)

The documentation app (`apps/docs`) is ShinUI's public showcase and the reference consumer.
If ShinUI ships a component or hook for a UI need, the app **must** use it — hand-rolling UI
that the library already provides contradicts the product in public. The component-first
styling rules in [Rule 04](./04_styling_and_a11y.md) §3 apply to every consumer app under
`apps/**`.

**Mandatory in `apps/docs/app/**` and `apps/docs/components/**`:**

| Need | Mandatory solution |
| :--- | :--- |
| Any button or styled anchor | `<Button />` (`@punctul/core/button`) — never raw `<button>` or `className="shin-button"` |
| Modal surfaces | `<Modal />` + `<ModalContent />` (`@punctul/core/modal`) — never a raw `<dialog>` |
| Drawer panels | `<Modal variant="drawer" />` + `<ModalContent />` (`@punctul/core/modal`) |
| Scrollable regions | `<ScrollArea />` (`@punctul/core/scroll-area`) — never `overflow-x-auto` / `overflow-y-auto` |
| Content lists | `<List />` + `<ListItem />` (`@punctul/core/list`) — never raw `<ul>`/`<ol>`/`<li>` |
| Text & headings | `<Text />` / `<Heading />` (`@punctul/core/typography`) — never ad-hoc typography utilities |
| Metrics & KPI values | `<Stat>` / `Stat.Value` (`@punctul/core/stat`) |
| Table emphasis | `<Text variant="muted">` / native `<strong>` / `<code>` / `<th scope="row">` — never cell typography utilities |
| Repeated icon tiles | `<IconTile />` (`@punctul/core/icon-tile`) |
| Brand marks | a docs-local component with a named `shin-docs-*` class (e.g. `BrandMark`) |
| Loading placeholders | `<Skeleton />` (`@punctul/core/skeleton`) |
| Empty / error / callout states | `<EmptyState />` / `<Alert />` |
| Scroll position or direction | `useScroll()` (`@punctul/primitives/sensors`) — never manual `scroll` listeners |
| Persisted state | `useLocalStorage()` — never direct `localStorage.*` |
| Media queries | `useMediaQuery()` — never raw `matchMedia(...)` |

**Allowed native HTML** (no ShinUI equivalent — do not replace):
- Landmarks and semantics: `<main>`, `<nav>`, `<aside>`, `<article>`.
- Link navigation: native anchors / `next/link` (links stay anchors; `Button href` is for button-looking links).
- Inline semantics: `<strong>`, `<em>`, `<code>`, and `<th scope="row">`.
- Anything inside `apps/docs/content/**` — demos intentionally teach raw-HTML recipes for hooks.

**Exceptions:** allowed only with an inline justification comment:

```tsx
// shinui-dogfood: allow — reason why the primitive cannot be used here.
```

`bun run check:dogfood` enforces this section and the component-first rules in Rule 04 §3:
it scans every consumer app source root, skips `content/**` and generated files, and honors
the inline allow token (including the three lines that follow it, so multi-line JSX can carry
the comment).
