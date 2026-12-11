# ShinUI agent skill

A consumer-facing [Agent Skill](https://agentskills.io) for building UI with ShinUI. It teaches
agents how to choose components, keep the RSC split, import from the right entrypoint, and style
with tokens instead of overriding component skins.

## Install

```bash
npx skills add punctul/shinui --skill shinui
```

Pin a release when you want reproducible behavior:

```bash
npx skills add punctul/shinui@v0.1.0 --skill shinui
```

## What is inside

- `SKILL.md` — workflow, hard rules, install-mode detection, and a quick component map.
- `references/choose-component.md` — need-to-component decision guide.
- `references/install-modes.md` — package subpaths vs source ejection.
- `references/rsc-client.md` — server/client boundaries and entrypoints.
- `references/styling.md` — tokens, density, and `className` limits.
- `references/recipes.md` — short, correct patterns.
- `references/api/` — generated per-component and per-hook API references.

The API references are generated from `apps/docs/content/**/doc.ts` by
`apps/docs/scripts/build-agent-skill.ts`. Do not edit them by hand. Run `bun run build:skill` after
a public docs change; `bun run check:skill` verifies freshness.

See [`docs/agent-skill.md`](../docs/agent-skill.md) for the maintenance contract.
