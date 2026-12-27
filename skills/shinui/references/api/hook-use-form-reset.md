<!-- AUTO-GENERATED from apps/docs/content/hooks/use-form-reset/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useFormReset

> Headless utility hook · [Live documentation](/docs/hooks/use-form-reset)

Subscribes to the native reset event on the nearest enclosing <form> so uncontrolled custom controls restore their default state when a user resets the form.

## Installation

Eject the source into your project:

```bash
npx shinui add use-form-reset
```

Or import the published package:

```tsx
import { useFormReset } from "@punctul/primitives/form";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| elementRef * | RefObject<HTMLElement \| null> | — | Ref to an element inside the owning <form> (or a control exposing .form) |
| onReset * | () => void | — | Callback invoked when the enclosing form fires a native reset event |
| enabled | boolean | true | Set false for controlled controls so resets do not override external state |

## Return value

Signature: `void`

## Source

/docs/hooks/use-form-reset
