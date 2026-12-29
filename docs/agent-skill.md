# Agent Skill

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-11
> **Applies to:** v0.4.x
> **Canonical for:** consumer-facing Agent Skill source, generation, distribution, and deferred agent tooling
> **Related:** [Architecture](./architecture.md) · [Roadmap](./roadmap.md) · [Review Gates](./review-gates.md) · [Content catalog](../apps/docs/content/README.md)

---

## 1. Purpose and scope

[`skills/shinui`](../skills/shinui/SKILL.md) is a consumer-facing
[Agent Skill](https://agentskills.io) for applications that use ShinUI. It teaches an agent to:

- detect package-subpath vs source-ejection installs;
- choose the right component before writing markup;
- keep the React Server Component / client-island split;
- import from the correct entrypoint and use documented props only;
- style with tokens, density, and component props instead of overriding skins;
- look up the per-component API reference only when needed.

It is **not** the contributor rulebook. Internal coding rules remain in
[`AGENTS.md`](../AGENTS.md) and [`.agents/rules`](../.agents/rules).

## 2. Source of truth

The skill has one generated layer and one hand-authored layer.

| Layer | Source | Generation |
| :--- | :--- | :--- |
| Component/hook API references | `apps/docs/content/{components,hooks}/<slug>/doc.ts` | `apps/docs/scripts/build-agent-skill.ts` reuses `docToMarkdown()` |
| Navigation grouping | `apps/docs/content/nav.ts` | Same script; every doc must appear once |
| CLI install command | `apps/docs/content/cli.ts` | Same script via `getCliEject()` |
| Workflow, selection, recipes, styling | `skills/shinui/SKILL.md` and `references/*.md` | Hand-authored |
| Markdown docs routes | `apps/docs/lib/doc-markdown.ts` | Shared with `/md/components/<slug>` and `/md/hooks/<slug>` |

Do not create a second API document. If a public prop changes, update `doc.ts` first, then run
`bun run build:skill`.

## 3. Skill layout

```text
skills/
├── README.md
└── shinui/
    ├── SKILL.md
    └── references/
        ├── choose-component.md
        ├── install-modes.md
        ├── rsc-client.md
        ├── styling.md
        ├── recipes.md
        └── api/
            ├── components.md
            ├── hooks.md
            ├── component-<slug>.md
            └── hook-<slug>.md
```

`SKILL.md` stays under 500 lines and carries only the workflow, hard rules, and reference map.
Agents load one `api/component-<slug>.md` or `api/hook-<slug>.md` when the task needs it.

The generated references are committed so the skill works offline after
`npx skills add punctul/shinui --skill shinui`.

## 4. Build and distribution

Build or refresh the generated references:

```bash
bun run build:skill
```

Verify without writing:

```bash
bun run check:skill
```

`check:skill` validates:

- `SKILL.md` frontmatter (`name: shinui`, description within the 1024-character limit);
- the 500-line guidance limit;
- every relative reference linked from `SKILL.md` exists;
- every component/hook has exactly one generated reference;
- every generated reference is current.

It runs as part of `bun run check:docs`, so CI fails when `doc.ts` and the skill drift.

Distribution uses the open Agent Skills convention: the repository is the package. Consumers run:

```bash
npx skills add punctul/shinui --skill shinui
```

Pin a release tag for reproducibility:

```bash
npx skills add punctul/shinui@v0.1.0 --skill shinui
```

There is no separate skills.sh submission step. Publishing is committing and pushing the
repository; agents must never do that automatically under this project's git rules. See
[`AGENTS.md`](../AGENTS.md) §7.

The public discovery surfaces are:

- `/llms.txt` on the docs app, including the skill install command;
- `/md/components/<slug>` and `/md/hooks/<slug>` for agents that fetch Markdown;
- the “AI agents” section on the CLI & distribution docs page.

## 5. Updating the skill

When a public component or hook changes:

1. Update `apps/docs/content/<kind>/<slug>/doc.ts` and `playground.tsx`.
2. Rebuild the docs registry:
   `bun run --cwd apps/docs build:content-registry`.
3. Run `bun run build:skill`.
4. Update the hand-authored guidance only if the selection rule, install model, RSC boundary, or
   styling contract changed.
5. Run `bun run check:docs`.
6. Review the diff in `skills/shinui/references/api` before committing.

Do not edit `skills/shinui/references/api/*` by hand. The files carry an `AUTO-GENERATED` header.

## 6. Deferred work

The following items were evaluated but are **not implemented** yet. Keep them here until a real
need or evaluation failure justifies the maintenance cost.

### 6.1 Agent evaluation suite

A repeatable five-prompt evaluation in a fresh consumer app:

1. add a destructive confirmation dialog;
2. build a sortable/filterable 2,000-row table;
3. build a Server Action form;
4. add a 24-hour line chart;
5. build a searchable framework picker.

Status: implemented as `bun run check:skill:eval` (`scripts/check-skill-eval.ts`), which resolves
each prompt's expected components to their generated skill references and validates the expected
`@punctul/core/*` package exports. It runs as part of `check:docs`.

### 6.2 Well-known skill discovery

Serve `/.well-known/agent-skills/index.json` plus a versioned archive so consumers can run
`npx skills add shinui.dev`.

Status: not implemented. It needs a stable docs domain deployment, deterministic archive
generation, and SHA-256 digests. GitHub distribution is sufficient for now.

### 6.3 MCP server

A read-only MCP server could expose `search_components`, `get_component`, `get_install_command`,
and `get_rules` for agents that need live retrieval instead of a static skill.

Status: not implemented. Do not build it before the skill evaluation shows that static references
and `/md` routes are insufficient. If built, derive it from the same `doc.ts` contract and keep
writes in the CLI, not the server.

### 6.4 Machine-readable catalog manifest

A slim JSON manifest (`slug`, title, import, RSC/client, CLI name, props) would feed an MCP server,
IDE integrations, or external registries.

Status: not implemented. The full CLI registry at
[`packages/cli/src/registry/components.json`](../packages/cli/src/registry/components.json) is
source-bearing and too large for this purpose; a separate slim manifest should be generated from
`doc.ts` if a consumer appears.

### 6.5 HTTP component registry

Serve the CLI registry at stable URLs for shadcn-compatible tooling and remote ejection.

Status: intentionally deferred. The registry embeds full source files and the CLI already bundles
it; an HTTP surface adds hosting and versioning cost without a current consumer.

### 6.6 `llms-full.txt`

A single concatenated docs file was considered and rejected. The API surface is too large for one
file; agents should use `/llms.txt` as a map and fetch one `/md/...` page or one skill reference.
`/llms-full.txt` would encourage truncation and stale context.

## 7. Risks and constraints

- `doc.ts` is hand-authored. `check:component-docs` validates prop names only, not types or
  defaults, so the skill inherits any docs error. The evaluation suite is the defense against
  incorrect guidance.
- The generated references describe upstream APIs. In ejection mode the local source is the source
  of truth; the skill says so explicitly.
- Skill activation depends on the frontmatter description. Do not bury trigger words such as
  “ShinUI”, `@punctul/core`, `shinui.json`, or “component”.
- The skill is consumer-facing and written in English. Internal contributor rules are not copied
  into it.
