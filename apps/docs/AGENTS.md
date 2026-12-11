<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ShinUI Docs App — Dogfooding Rules

This app is ShinUI's public showcase. It must consume its own library.

1. **Use ShinUI for every UI need it covers** (see root [`AGENTS.md`](../../AGENTS.md) §1.7 and
   [`.agents/rules/07_reuse_existing_primitives.md`](../../.agents/rules/07_reuse_existing_primitives.md) §5):
   - Buttons / styled anchors → `<Button />` (`@punctul/core/button`) — never raw `<button>` or `className="shin-button"`.
   - Modals and drawers → `<Modal />` (`@punctul/core/modal`) — never a raw `<dialog>`.
   - Scrollable regions → `<ScrollArea />` (`@punctul/core/scroll-area`) — never `overflow-y-auto`.
   - Content lists → `<List />` + `<ListItem />` (`@punctul/core/list`) — never raw `<ul>`/`<ol>`/`<li>`.
   - Icon tiles → `<IconTile />` (`@punctul/core/icon-tile`) — never a raw tile or a `size-* rounded-* bg-surface-secondary` recipe.
   - Text, headings, loading, empty, and callout states → `@punctul/core/typography`, `skeleton`, `empty-state`, `alert`.
   - Scroll tracking, storage, media queries → `@punctul/primitives/sensors` (`useScroll`, `useLocalStorage`, `useMediaQuery`) — never manual listeners or direct `localStorage`/`matchMedia`.
2. **Allowed native HTML:** landmarks (`nav`/`aside`/`main`) and native anchors / `next/link`. Demos under `content/**` are exempt.
3. **Exceptions** need an inline `// shinui-dogfood: allow …` justification comment.
4. **Enforcement:** `bun run check:dogfood` (lefthook pre-commit + CI). Run it before reporting any change under `apps/docs/{app,components}` complete.
5. **Component changes sync docs and the agent skill:** Any change to a public component's props, defaults, visual states, or behavior must update its matching `content/components/<slug>/playground.tsx` and `doc.ts` in the same change. Create the entry if missing; run `bun run --cwd apps/docs build:content-registry`, `bun run build:skill`, and `bun run check:docs`.
6. **E2E cadence:** Run the smallest Playwright scope that covers the change: `test:e2e:smoke`, `test:e2e:a11y`, `test:e2e:interactions`, or `test:e2e:perf` with `-g` for affected routes/components. Reserve full `bun run test:e2e` for broad shell/navigation/routing/token changes, pre-merge verification, or releases. Full a11y (every documented page + axe) is the most expensive local check; do not run it after every edit.
7. **Component-first styling:** `className` on a ShinUI component is layout-only (flex/grid/gap/alignment/size/margin/position). Never use it to override typography, color, surface, radius, shadow, or component padding; use props and composition (`Stat`, `CardHeader`/`CardContent`, `Text variant`, `Heading size`). Do not restate component defaults, and turn a visual recipe repeated 3+ times into a docs-local component with a named `shin-docs-*` class. Canonical rules: [`.agents/rules/04_styling_and_a11y.md`](../../.agents/rules/04_styling_and_a11y.md) §3. Enforced by `bun run check:dogfood`.
8. **No redundant docs components:** Do not create a docs-local wrapper when a core component already covers the need (for example, `DocArticle` reuses `OverviewPage`; card headings use `CardHeader`/`CardTitle`). A docs-local component needs at least two call sites or a client boundary. See [`content/README.md`](content/README.md#docs-local-component-policy).

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
