<!-- AUTO-GENERATED from apps/docs/content/components/command/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Command (Cmd+K)

> Client component · [Live documentation](/docs/components/command)

High-speed spotlight command palette with instant fuzzy search, keyboard roving focus, and native HTML5 <dialog> modal synchronization. Search text is indexed recursively from element props.children, so children rendered purely internally by custom components (text not exposed via props) cannot be matched — provide `value` and/or `keywords` on such items.

## Installation

Eject the source into your project:

```bash
npx shinui add command
```

Or import the published package:

```tsx
import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut } from "@punctul/core/command";
```

## Props

### Command

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | List density scale |
| filter | (text: string, search: string, keywords?: string[]) => boolean | — | Custom scoring filter function for fuzzy item matching |
| value | string | — | Controlled selected item value |
| onValueChange | (value: string) => void | — | Callback fired when selected value changes |
| items | readonly CommandDataItem[] | — | Data-driven result source { id, value, label?, keywords?, group?, disabled?, shortcut?, onSelect? }; replaces CommandItem children |
| shouldFilter | boolean | — | Set false to skip client filtering (defaults to true with items and false with onSearch) |
| onSearch | (query: string) => readonly CommandDataItem[] \| Promise<readonly CommandDataItem[]> | — | Async/sync result source called with the debounced query |
| searchDebounce | number | 150 | Debounce delay in milliseconds for onSearch |
| loading / loadingLabel | boolean / ReactNode | — | Loading status flag/label; pending onSearch calls also show loading |

### CommandDialog

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| open | boolean | — | Controlled modal dialog open state |
| defaultOpen | boolean | false | Initial open state |
| onOpenChange | (open: boolean) => void | — | Callback fired when palette opens or closes |
| onExitComplete | () => void | — | Callback fired after the closing transition settles and exit state finishes |
| hotkey | string | 'mod+k' | Global keyboard shortcut triggering palette (e.g. 'mod+k') |
| closeOnSelect | boolean | true | Automatically dismisses modal after an item is selected |

### CommandInput

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| placeholder | string | 'Type a command or search...' | Placeholder text for search input |
| onValueChange | (search: string) => void | — | Callback fired on search query text change |
| clearLabel | string | 'Clear search query' | Accessible label for the clear-search button |

### CommandList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| virtualized / itemHeight | boolean / number | false / 36 | Virtualize data-driven rows with useVirtualList; fixed row height in pixels (requires Command items/onSearch) |
| renderItem | (item: CommandDataItem, context: { active, selected }) => ReactNode | — | Custom content for data-driven item rows |

### CommandGroup

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| heading | ReactNode | — | Section heading title |

### CommandItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| value | string | — | Item identifier used for search matching and selection; falls back to the text extracted from children (element props only — text rendered internally by custom components is invisible to the indexer, so pass `value`/`keywords` there) |
| keywords | string[] | — | Additional hidden search keywords (also the fallback search text for items whose label is rendered internally) |
| disabled | boolean | false | Disables item from selection |
| onSelect | () => void | — | Action callback invoked when item is chosen |

### CommandShortcut

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Right-aligned keyboard shortcut keycap indicator |

### CommandSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'hr'> | — | Non-interactive divider between command groups/items |

## Source

/docs/components/command
