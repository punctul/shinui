---
"shinui": minor
---

**Ejected layout changed:** `shinui add` now writes `table` and `chart` files into `parts/`, `hooks/`,
and `utils/` subfolders, and `ButtonInteractive` / `InputInteractive` into `interactive/`. Projects that
ejected these earlier keep their old files, and adding another chart writes new-layout files next to
them. The two copies of `chart-sync` keep separate stores, so charts sharing a `syncId` stop syncing.
Re-add every ejected chart and table item with `--overwrite`, then delete the old copies.
`--overwrite` replaces local edits, so commit or back up first. Package import paths in
`@punctul/core` are unchanged.
