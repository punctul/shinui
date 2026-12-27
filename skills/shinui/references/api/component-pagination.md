<!-- AUTO-GENERATED from apps/docs/content/components/pagination/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Pagination

> React Server Component (RSC) · [Live documentation](/docs/components/pagination)

Accessible pagination controls supporting both Server Action URL links (<a>) and Client State callbacks (<button>).

## Installation

Eject the source into your project:

```bash
npx shinui add pagination
```

Or import the published package:

```tsx
import { Pagination } from "@punctul/core/pagination";
```

## Props

### Pagination

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| density | 'compact' \| 'default' \| 'ultra' | 'default' | Button scale and gap density |
| color | ShinColorProp | 'primary' | Semantic intent token (primary, accent, success, etc.) or a custom CSS color for the active page button. |

### PaginationItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| isActive | boolean | false | Highlights the button as the active current page (aria-current=page) |
| color | ShinColorProp | — | Optional custom color override for this specific pagination item |
| href | string | — | Page URL for server-rendered multi-page routing; omit to render a client-state <button> |

### PaginationPrev

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| isActive | boolean | false | Highlights the previous control with active state styling |
| color | ShinColorProp | — | Optional custom color override for the previous control |
| href | string | — | Link to the previous page with an arrow icon |
| label | string | 'Previous' | Text label rendered beside the previous arrow icon |
| ariaLabel | string | 'Previous page' | Accessible name for the previous-page control |

### PaginationNext

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| isActive | boolean | false | Highlights the next control with active state styling |
| color | ShinColorProp | — | Optional custom color override for the next control |
| href | string | — | Link to next page with arrow icon |
| label | string | 'Next' | Text label rendered beside the next arrow icon |
| ariaLabel | string | 'Next page' | Accessible name for the next-page control |

### PaginationEllipsis

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Visual indicator (...) for omitted page numbers |
| label | string | 'More pages' | Screen-reader text describing the omitted range |

### PaginationContent | PaginationRoot

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| …native props | ComponentProps<'ul'> / ComponentProps<'nav'> | — | Low-level list (Content, also Pagination.Content) and nav (Root, also Pagination.Root) primitives behind <Pagination> |

## Usage notes

- Pagination.Prev and Pagination.Next accept children to replace the default arrow icon + label (pass a custom icon or text); label and ariaLabel still supply accessible names and defaults.

## Source

/docs/components/pagination
