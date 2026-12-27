<!-- AUTO-GENERATED from apps/docs/content/components/nav/doc.ts by apps/docs/scripts/build-agent-skill.ts. Do not edit. -->

# Nav

> React Server Component (RSC) · [Live documentation](/docs/components/nav)

Semantic navigation landmark with active-state links. Server Component by default; router-driven active links ship from the interactive subpath.

## Installation

Eject the source into your project:

```bash
npx shinui add nav
```

Or import the published package:

```tsx
import { Nav, NavLink, NavSection, NavLabel, NavSkipLink } from "@punctul/core/nav";
import { NavLinkActive } from "@punctul/core/nav/interactive";
```

## Props

### Nav

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| orientation | 'horizontal' \| 'vertical' | 'vertical' | Visual flow of the links |
| variant | 'ghost' \| 'pill' | 'ghost' | Link treatment; pill adds token padding, hover surface, and active tint |
| size | 'sm' \| 'md' | 'md' | Text and row sizing for links |
| aria-label * | string | — | Accessible name for the navigation landmark |

### NavSection

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| label | string | — | Accessible name for the link group (role=group + aria-label); pair with the visual NavLabel |

### NavLink

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| isActive | boolean | false | Adds data-active and aria-current to the link |
| currentWhenActive | 'page' \| 'location' \| … | 'page' | aria-current value applied while active |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <a> (e.g. render={<Link href={href} />} for the app router) — shin-nav-link, active-state/ARIA props, ref and your className stay merged on the rendered link |
| href | string | — | Link URL; optional when `render` supplies its own anchor |

### NavLinkActive

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| exact | boolean | false | Match pathname === href instead of a startsWith prefix match |
| match | (pathname: string) => boolean | — | Fully custom route matcher; overrides exact/prefix matching |
| render | ReactElement \| (props) => ReactElement | — | Replaces the default <a> — same render escape hatch and merged props as NavLink, with active state supplied by the router pathname |

### NavSkipLink

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| href | string | '#main-content' | Target main-content landmark anchor for keyboard skip navigation |
| children | ReactNode | 'Skip to main content' | Accessible skip-link label shown on keyboard focus |

## Source

/docs/components/nav
