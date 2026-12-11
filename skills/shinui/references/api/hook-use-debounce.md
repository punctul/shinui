<!-- AUTO-GENERATED from apps/docs/content/hooks/use-debounce/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useDebounce & useDebouncedCallback

> Headless utility hook · [Live documentation](/docs/hooks/use-debounce)

Debounces fast changing inputs (like search bars) with cancel and flush support. useDebounce returns the settled value; useDebouncedCallback wraps an event handler.

## Installation

Eject the source into your project:

```bash
npx shinui add use-debounce
```

Or import the published package:

```tsx
import { useDebounce, useDebouncedCallback } from "@punctul/primitives/performance";
```

## Parameters & options

### useDebounce

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value * | T | — | Fast-updating value to debounce (e.g. search query) |
| delay * | number | — | Debounce delay window in milliseconds |

### useDebouncedCallback

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| callback * | (...args: TArgs) => TReturn | — | Function to debounce |
| delay * | number | — | Debounce delay window in milliseconds |

## Return value

Signature: `T for useDebounce, DebouncedFunction<TArgs> for useDebouncedCallback`

### useDebounce

| Return key | Type | Description |
| :--- | :--- | :--- |
| debouncedValue | T | Value that only updates after delay ms of inactivity |

### useDebouncedCallback

| Return key | Type | Description |
| :--- | :--- | :--- |
| debouncedFn | DebouncedFunction<TArgs> | Debounced callback returned by useDebouncedCallback (exposes `.cancel()` and `.flush()`) |

## Source

/docs/hooks/use-debounce
