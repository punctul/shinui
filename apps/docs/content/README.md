# ShinUI Documentation Content Catalog

This directory holds the component/hook content for the docs app, colocated per slug.

```
content/
├── components/<slug>/
│   ├── doc.ts           # Hand-authored DocItem (API reference: props, returns, install snippets)
│   └── playground.tsx   # Interactive playground exported as `Playground`
├── hooks/<slug>/        # Same colocated layout for headless hooks
│   ├── doc.ts
│   └── playground.tsx
├── hooks/demo-styles.ts # Shared demo-panel classes for hook playgrounds
├── motion/demos.tsx     # Client demo islands for the /docs/motion page
├── nav.ts               # Sidebar taxonomy + footer column definitions — the single source of grouping
├── nav-index.ts         # Derived registry entries grouped by the nav taxonomy (sidebar/search)
├── snippets.ts          # Shared install, CSS-entrypoint, and CLI snippets
├── extras.tsx           # Per-slug extra doc sections (e.g. form validation) + their TOC entries
├── comparison.ts        # Capability matrix + fit guidance for /docs/comparison
├── faq.ts               # Shared FAQ groups for the landing page and /docs/faq
├── site-stats.ts        # Derived counts used by landing/docs headers (no hand-maintained numbers)
├── cli.ts               # CLI eject-name overrides; everything else is `npx shinui add <slug>`
├── catalog.ts           # GENERATED — typed COMPONENTS_DOCS / HOOKS_DOCS maps + slug unions
├── registry.ts          # GENERATED — slim nav/search entries
├── docs.ts              # Hand-written accessors (getAllComponents, getComponentDoc, …)
└── types.ts             # DocItem / RegistryEntry contracts
```

## Adding or renaming content

1. Create the slug directory with `doc.ts` + `playground.tsx` (copy an existing sibling).
2. Add the slug to exactly one group in `nav.ts`.
3. Rebuild the generated files — `dev` and `build` run this automatically:

```bash
bun run --filter @punctul/docs build:content-registry
```

The script validates everything in memory and only writes on success:

- every directory has `doc.ts` + `playground.tsx`;
- each doc's `slug` field matches its directory name (a mismatch would produce a dead sidebar link);
- every component slug appears in exactly one `NAV_GROUPS` group;
- every playground control matches the documented API: `options` must be a subset of the
  documented literal union and the control default must match the documented `defaultValue`.
  Numeric and `kind: "color"` controls are demo-domain (skipped); anything else that
  intentionally showcases a non-default value opts out with `demo: true`.

## Single-source-of-truth rules

- `nav.ts` owns the sidebar/search taxonomy. Nothing else enumerates component slugs.
- `cli.ts` owns the CLI eject names. `cliEject` is derived, never hand-written per doc.
- Doc modules never restate derived data (`category`, `hasPlayground`, `cliEject`).
- The generated slug unions (`ComponentSlug` / `HookSlug` in `catalog.ts`) make stale
  playground maps fail at typecheck instead of rendering empty playgrounds.

## Generated files are committed

`catalog.ts`, `registry.ts`, and `components/playground/generated-playgrounds.ts` are
regenerated before `dev`/`build` but kept in git on purpose: the Playwright specs
(`e2e/*.spec.ts`) import `content/registry` directly and run without a prior Next build,
and CI verifies freshness of all three (`git diff --exit-code`). Never edit them by hand.

## Playgrounds

Use ShinUI components for demo chrome (labels, captions, panels, badges). Raw
Tailwind utilities are reserved for layout or the element the demo is actually
testing; do not add docs-local `shin-docs-*` CSS for demo chrome.

Every content module exports a playground built with `definePlayground`:

```tsx
export const Playground = definePlayground<MyProps>({
  component: "MyComponent",
  module: "@punctul/core/my-component", // optional auto-import for generated snippets
  controls: {
    variant: { options: ["solid", "soft"] as const, default: "solid" },
    disabled: { default: false },
    label: { default: "Save" },
  },
  render: (values) => <MyComponent {...values} />,
  snippet: (values) => `<MyComponent ... />`, // optional full custom snippet
});
```

The control widget is inferred from the default value (`boolean` → switch, `number` → slider,
`options` → select/toggle group). Use `kind: "slot"` or `kind: "color"` for icon and color
pickers. Add `module` (or `imports`) when the generated snippet needs imports.

Declarative playgrounds mirror non-default values into the URL (`?density=compact`). Shared links
are validated against the control schema, and the inspector's share button copies the current
configuration. Composite playgrounds (for example `FormPlayground`) own their state and opt out.

## AI-friendly references

`lib/doc-markdown.ts` renders the same `DocItem` data as Markdown. Component/hook pages expose a
"Copy page" action, and the app serves `/md/components/<slug>`, `/md/hooks/<slug>`, plus the
`/llms.txt` index. Keep the Markdown generator and `doc.ts` in sync; both read the same contract.

The consumer-facing Agent Skill at [`skills/shinui`](../../skills/shinui) reuses the same
`docToMarkdown` output for its per-component API references. Run `bun run build:skill` after a
public `doc.ts` change; `bun run check:skill` (part of `check:docs`) fails when the generated
references are stale. See [`docs/agent-skill.md`](../../docs/agent-skill.md).

Exception: `components/form/playground.tsx` renders the dedicated `FormPlayground` composite
(`form-playground.tsx`, colocated) instead of `definePlayground` — the Form suite needs
scripted validation flows a single component playground cannot express.

## Extra doc sections

Sections that only make sense for one component (like the form validation architecture)
register themselves in `content/extras.tsx` — `COMPONENT_EXTRAS` (section component) and
`COMPONENT_EXTRA_TOC` (its "On this page" entries). The `[slug]` route renders them with no
per-slug branches.

## Overview & guide pages

The marketing landing page (`/`) plus the guide/catalog pages (`/docs`, `/docs/getting-started`,
`/docs/architecture`, `/docs/principles`, `/docs/performance`, `/docs/theming`, `/docs/cli`,
`/docs/accessibility`, `/docs/comparison`, `/docs/roadmap`, `/docs/faq`, `/docs/components`,
`/docs/hooks`, `/docs/benchmarks`, `/docs/motion`) share
[`components/docs/OverviewPage.tsx`](../components/docs/OverviewPage.tsx):

- `OverviewPage` renders the breadcrumb, eyebrow, H1, lead, badges, and actions. `DocArticle`
  reuses it for component/hook pages by passing `breadcrumbSection` — do not re-implement the
  article header.
- `DocSection` (from `components/docs/DocSection.tsx`) renders a section with a real heading
  and anchor link. Docs pages pass their TOC items from the server; the client only adds
  scroll-spy highlighting.
- Add or reorder entries in `content/nav.ts` → `OVERVIEW_GROUPS`; the sidebar, command palette,
  and guide pager consume the flattened lists. Primary site links live in `lib/site.ts` →
  `SITE_NAV` (navbar and mobile dialog). Footer columns come from `content/nav.ts` →
  `FOOTER_GROUPS`, which derives labels from `OVERVIEW_NAV`.
- `content/nav-index.ts` derives registry entries grouped by `NAV_GROUPS` / `HOOK_GROUPS`;
  the sidebar and command palette both consume it instead of rebuilding slug maps.
- Catalog pages (`/docs/components`, `/docs/hooks`) group registry entries with
  `components/docs/CatalogGrid.tsx` and read `group.description` from `content/nav.ts`.
  Hook taxonomy lives in `content/nav.ts` → `HOOK_GROUPS` and is validated against
  `HOOKS_DOCS` by `build-content-registry.ts`.
- Landing sections live under `components/landing/`; static sections are Server Components and
  `LiveDataDemo.tsx` is the single client island. Shared install snippets live in
  `content/snippets.ts`.
- Keep page metadata in the `"<Page name> — ShinUI"` format and give each page a single `<main>`
  or rely on the docs layout for it.

## Docs-local component policy

Use a core component first. A docs-local component is justified only when it has at least two
call sites or owns a client boundary, and no `@punctul/core` component covers the need:

- Page chrome: `DocsPageShell`, `OverviewPage`, `DocArticle`, `DocSection`, `DocBreadcrumb`,
  `TableOfContents`, `GuidePager`.
- Navigation/cards: `GuideCard`, `CatalogGrid`, `Eyebrow`.
- Content tables: `ComparisonTable`, `PropsTable`, `TableCellText`.
- Content widgets: `FaqAccordion`, `InstallTabs`.
- App shell: `components/layout/*`; playground internals: `components/playground/*`.

Do not add wrappers such as `FeatureCard`, `CardGrid`, `ActionRow`, `SectionHeading`, or a
second page-header component. Compose `Card`/`CardHeader`/`CardTitle`/`CardFooter`, `List`,
`Text`/`Heading`, `Badge`, `Button`, and `Table` directly instead.
