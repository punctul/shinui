---
"shinui": minor
---

`shinui add` is safer in existing projects.

- Follows the `@/*` / `~/*` target in `tsconfig.json` / `jsconfig.json` `paths`, so `src/` layouts work.
- Never overwrites your `utils` file, even with `--overwrite`; warns if it exports no `cn`.
- **Ejected layout changed:** shared helpers now go to `lib/shinui/` (next to your utils file), so they
  no longer collide with your own `lib/date.ts`, `lib/dom.ts`, … Components added earlier keep
  importing `lib/`; re-add them with `--overwrite` to move over, then delete the old helpers.
