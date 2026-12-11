<!-- AUTO-GENERATED from apps/docs/content/hooks/use-merged-refs/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useMergedRefs

> Headless utility hook · [Live documentation](/docs/hooks/use-merged-refs)

Stable ref-merging hook. Calling mergeRefs(...) inline returns a fresh callback every render, forcing React to detach/re-attach the underlying refs; this returns a callback whose identity never changes, reading the latest refs from a ref so the DOM node is attached once.

## Installation

Eject the source into your project:

```bash
npx shinui add use-merged-refs
```

Or import the published package:

```tsx
import { useMergedRefs } from "@punctul/primitives/performance";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| ...refs | (Ref<T> \| undefined \| null)[] | — | Refs to merge. The set must stay stable for the component's lifetime; use inline mergeRefs or a keyed useMemo when a ref is added after mount |

## Return value

Signature: `RefCallback<T>`

| Return key | Type | Description |
| :--- | :--- | :--- |
| mergeRef | RefCallback<T> | A stable callback that forwards the node to every merged ref |

## Source

/docs/hooks/use-merged-refs
