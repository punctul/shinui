<!-- AUTO-GENERATED from apps/docs/content/components/breadcrumb/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Breadcrumb

> React Server Component (RSC) · [Live documentation](/docs/components/breadcrumb)

Accessible, semantic navigation breadcrumb trail supporting ellipsis and current page status.

## Installation

Eject the source into your project:

```bash
npx shinui add breadcrumb
```

Or import the published package:

```tsx
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@punctul/core/breadcrumb";
```

## Props

### Breadcrumb

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Root <nav> container for breadcrumb list |

### BreadcrumbList

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Ordered list (<ol>) wrapping the breadcrumb items |

### BreadcrumbItem

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Single trail item wrapper (<li>) |

### BreadcrumbLink

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| as | ElementType | 'a' | Custom link component (e.g. Next.js Link) |
| href | string | — | Navigation URL destination |

### BreadcrumbPage

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Current active page item (aria-current='page') |

### BreadcrumbSeparator

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Divider between trail links (defaults to slash /) |

### BreadcrumbEllipsis

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| children | ReactNode | — | Collapsible indicator (...) for truncated trails |

## Source

/docs/components/breadcrumb
