# Rule 01: React 19 Coding Standards & RSC Split Architecture (Server-First)

This document establishes the mandatory standards for all React code across **ShinUI**, aligning every component with the latest APIs and design philosophy of **React 19+**.

---

## 1. Server-First Philosophy & Client Boundaries

### 1.1. React Server Components by Default (0 KB Client JS)
- Every component in `packages/core/src/` is a **React Server Component (RSC)** by default.
- **NEVER** place `'use client'` at the top of static or presentation primitives (`Button`, `Card`, `Badge`, `Accordion`, `Breadcrumb`, `Kbd`, `Separator`, `Skeleton`, `Table` layout, `NativeSelect`, `Textarea`, `Progress`, `Avatar`).
- Directives (`'use client'`) are strictly permitted only for:
  1. Interactive components requiring client state or lifecycle effects (`Modal`, `Popover`, `DropdownMenu`, `Select`, `Slider`, `Tabs`, `Toast`).
  2. Optional interactive split variants (`ButtonInteractive.tsx` adding sound or ripple effects).
  3. Headless hooks managing client interactions.

### 1.2. Interactive Split Pattern
```
button/
├── Button.tsx             # Pure Server Component (0 KB JS, supports formAction, renders <button> / <a>)
├── ButtonInteractive.tsx  # Client Component ('use client') adding ripple, sound, or spring physics
└── index.ts               # Re-exports both variants
```

---

## 2. Modern React 19 Idioms

### 2.1. Ref Is a Standard Prop (Ban `forwardRef`)
- **In React 19, `ref` is a standard prop** passed directly into components like any other property.
- **NEVER** wrap components in `forwardRef(...)`:
  ```tsx
  // ✅ DO: Modern React 19 - accept ref directly as a prop
  export interface ButtonProps extends ComponentProps<"button"> {
    variant?: "solid" | "soft" | "outline" | "ghost";
  }

  export function Button({ ref, className, ...props }: ButtonProps) {
    return <button ref={ref} className={cn("shin-button", className)} {...props} />;
  }
  ```
  ```tsx
  // ❌ DON'T: Legacy React 18 anti-pattern - BANNED
  export const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => { ... });
  ```

### 2.2. Use `RefObject<T>` — Ban `MutableRefObject<T>`
- In React 19, `RefObject<T>` has been redesigned with a mutable `current: T` property.
- `MutableRefObject<T>` is officially marked **`@deprecated`** in `@types/react` v19.
- **Always use `RefObject<T>`** when defining context types, hook returns, or props containing refs:
  ```ts
  // ✅ DO: Modern React 19
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;

  // ❌ DON'T: Deprecated API in React 19 - BANNED
  triggerRef: MutableRefObject<HTMLElement | null>;
  ```

### 2.3. Ref Callback Cleanup Functions
- React 19 supports returning cleanup functions directly from ref callbacks, mirroring `useEffect`:
  ```tsx
  <div
    ref={(node) => {
      if (!node) return;
      const observer = new ResizeObserver(...);
      observer.observe(node);
      // ✅ React 19 ref cleanup callback:
      return () => observer.disconnect();
    }}
  />
  ```

### 2.4. React 19 `use()` Hook
- **Reading Context:** Always prefer React 19 `use(Context)` over `useContext(Context)`:
  ```ts
  import { createContext, use } from "react";

  export function useModalContext(): ModalContextValue {
    const context = use(ModalContext);
    if (!context) {
      throw new Error("ShinUI: Compound subcomponents must be used within <Modal>");
    }
    return context;
  }
  ```
- **Async Resources:** Use `use(Promise)` paired with `<Suspense>` to stream asynchronous data without manual `useEffect` and loading flags.

### 2.5. React 19 Actions & Form Handling
- **`useActionState`:** Mandatory replacement for the deprecated `useFormState` hook.
- **`useOptimistic`:** Leverage `useOptimistic` for instant user feedback before server action roundtrips finish.
- **`formAction` First-Class:** Always pass `formAction` and `action` props through to native button and input elements to support progressive enhancement.

---

## 3. Banned Legacy APIs

To maintain a clean, resilient, and forward-compatible codebase, developers and AI agents must adhere strictly to these rules:

| Banned API / Pattern | React 19 Modern Replacement | Rationale |
| :--- | :--- | :--- |
| `forwardRef(...)` | Pass `ref` directly as a prop | React 19 treats `ref` as a normal prop; wrapper bloats bundle |
| `MutableRefObject<T>` | Use `RefObject<T>` | `@deprecated` in `@types/react` v19 |
| `useContext(Context)` | Use `use(Context)` | React 19 standard supports conditional execution |
| `useFormState(...)` | Use `useActionState(...)` | `@deprecated` in React 19 |
| `defaultProps` | ES6 Default Parameters (`density = "default"`) | Removed from function components in React 19 |
| `propTypes` | TypeScript strict interfaces (`interface Props`) | Redundant runtime bloat, obsolete in TypeScript 7 |
| `cloneElement` with prop injection | Compound Components / Render Props / Context | Anti-pattern that breaks type safety and obscures data flow |
| `ReactDOM.render` / `.hydrate` | `createRoot` / `hydrateRoot` | Removed entirely |
| `useMemo` for trivial calculations | Compute directly in render body | React Compiler optimizes simple logic; manual memoization causes memory overhead |

---

## 4. Prioritize Native Web Platform APIs Over External Packages

1. **Modal / Dialog:**
   - Use native `<dialog>` with imperative `.showModal()` and `.close()` methods.
   - Listen to the native `cancel` event to synchronize state with `onOpenChange(false)` when the user presses `Escape`.
2. **Anchored Floating Popover / Dropdown:**
   - Use the Anchored Primitive pattern with `@floating-ui/dom` (`autoUpdate` + `computePosition`).
   - Cleanly unmount from the DOM when closed (`return null;`) to maintain a 0 KB DOM budget.
   - Always use `useDismiss` for outside clicks and `Escape` handling.
3. **Accordion:**
   - Use native `<details name="accordion-group">` with CSS Grid `grid-template-rows: 0fr -> 1fr`.
   - 0 KB client JavaScript for full expanding and collapsing functionality.

---

## 5. Zero Hydration Mismatch Guarantee

- **NEVER** inspect `window`, `document`, `localStorage`, or `matchMedia` during initial component render execution.
- Use `useSyncExternalStore` (React 18/19 standard) for all browser sensors, media queries, and storage subscriptions to ensure consistent server rendering and client hydration.
