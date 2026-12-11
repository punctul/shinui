<!-- AUTO-GENERATED from apps/docs/content/hooks/use-modal-meta/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# useModalMeta

> Headless utility hook · [Live documentation](/docs/hooks/use-modal-meta)

Shared id + presence bookkeeping for modal-like components (Modal, AlertDialog, CommandDialog). Generates stable shin-<prefix>-* ids and tracks whether Title/Description are actually rendered so no dangling aria-labelledby/aria-describedby IDREF is emitted.

## Installation

Eject the source into your project:

```bash
npx shinui add use-modal-meta
```

Or import the published package:

```tsx
import { useModalMeta } from "@punctul/primitives/overlay";
```

## Parameters & options

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| prefix * | string | — | Id namespace, e.g. "modal" → shin-modal-<id> |

## Return value

Signature: `ModalMeta`

| Return key | Type | Description |
| :--- | :--- | :--- |
| contentId / titleId / descriptionId | string / string / string | Stable ids for the content, title and description elements |
| hasTitle / hasDescription | boolean / boolean | Whether a Title/Description is currently rendered |
| setHasTitle / setHasDescription | (value: boolean) => void | Registers Title/Description presence on mount and clears it on unmount |

## Source

/docs/hooks/use-modal-meta
