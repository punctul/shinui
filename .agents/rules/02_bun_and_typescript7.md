# Rule 02: Pure Bun Stack & Modern TypeScript 7.0 Standards

This document establishes the mandatory standards for package management, TypeScript configuration, type safety discipline, and testing across **ShinUI**, adhering to **TypeScript 7.0+** and the **Bun** runtime.

---

## 1. CLI Standards: Pure Bun Toolchain

- **NEVER** run or propose `npm`, `yarn`, or `pnpm`. Execute all commands through `bun`:
  - Package installation: `bun add <package>`, `bun add -d <package>`
  - Script execution: `bun run build`, `bun run dev`, `bun test`, `bun run lint`
  - Binary execution: `bunx <command>` (e.g., `bunx tsc`, `bunx biome`)
  - Workspace management: `bun add <pkg> --filter @punctul/core`
- **Lockfile Management:** Keep only `bun.lock`. Never commit `package-lock.json`, `pnpm-lock.yaml`, or `yarn.lock`.

---

## 2. TypeScript 7.0+ Type Safety Discipline

### 2.1. Zero `any` Policy
- Using `any` is strictly prohibited in ShinUI.
- **Alternatives:**
  1. Use `unknown` with type narrowing or type guards:
     ```ts
     function isRecord(value: unknown): value is Record<string, unknown> {
       return typeof value === "object" && value !== null && !Array.isArray(value);
     }
     ```
  2. Use generic parameters with explicit constraints:
     ```ts
     // ✅ DO: Clear, explicit constraint
     export interface DataTableProps<TData extends Record<string, unknown>> {
       data: TData[];
       columns: ColumnDef<TData>[];
     }
     ```

### 2.2. Leverage the `satisfies` Operator
- Use `satisfies` to validate object shapes without widening specific literal types:
  ```ts
  // ✅ DO: Validates against interface while preserving literal types
  export const CHART_THEMES = {
    dark: { background: "var(--shin-bg)", grid: "var(--shin-border)" },
    light: { background: "var(--shin-surface)", grid: "var(--shin-border-subtle)" },
  } satisfies Record<string, Record<string, string>>;
  ```

### 2.3. Ban TypeScript `enum`
- TypeScript `enum` generates unnecessary runtime JavaScript code, impedes tree-shaking, and complicates string/number interop.
- **Mandatory alternatives:**
  1. Use **String Literal Unions**:
     ```ts
     export type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
     export type Density = "compact" | "default" | "ultra";
     ```
  2. Use **`as const` Object Maps** for lookup constants:
     ```ts
     export const KEYS = {
       Escape: "Escape",
       Enter: "Enter",
       Space: " ",
       ArrowDown: "ArrowDown",
       ArrowUp: "ArrowUp",
     } as const;

     export type KeyValue = (typeof KEYS)[keyof typeof KEYS];
     ```

### 2.4. Mandatory Type-Only Imports (`import type`)
- Every import used solely for type annotations must use the `type` specifier:
  ```ts
  // ✅ DO: Stripped completely from JS bundle during compilation
  import type { ComponentProps, ReactNode, RefObject } from "react";
  import { use, useId, useRef } from "react";

  // Or inline type imports:
  import { type RefObject, use } from "react";
  ```

### 2.5. Type Props Extending Native HTML Elements
- Always extend React's `ComponentProps<"element">` to inherit all standard HTML attributes:
  ```ts
  export interface InputProps extends ComponentProps<"input"> {
    density?: "compact" | "default" | "ultra";
    error?: string;
  }
  ```

---

## 3. Immutable Array Operations (ES2023+ in TS 7)

- **NEVER mutate source data arrays received from props:**
  - Do not call `.sort()`, `.reverse()`, or `.splice()` directly on input arrays.
- **Always use immutable array methods (Copy-by-default):**
  ```ts
  // ✅ DO: Modern ES2023 / TypeScript 7
  const sortedRows = rows.toSorted((a, b) => compare(a, b));
  const reversedItems = items.toReversed();
  const updatedList = list.with(index, newItem);
  const splicedArray = data.toSpliced(start, deleteCount, ...items);

  // ❌ DON'T: Mutating original array - BANNED
  rows.sort((a, b) => compare(a, b));
  ```

---

## 4. Compiler Base Configuration & Subpath Exports

1. **TypeScript Base Configuration:**
   - Every package extends [tsconfig.base.json](../../tsconfig.base.json).
   - Explicitly declare environment types:
     ```json
     {
       "compilerOptions": {
         "types": ["bun", "react", "react-dom"]
       }
     }
     ```
2. **Type Checking with Bun:**
   - Run type checks across the entire monorepo with `bun run typecheck`.
3. **Emit Declaration Files (.d.ts):**
   - Ensure 100% of subpath exports emit complete `.d.ts` definitions for IDE auto-completion.
