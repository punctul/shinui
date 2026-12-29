# ADR 0002 — The server/client boundary of the data grid

> **Type:** ADR · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-12-29
> **Applies to:** v0.5.x
> **Canonical for:** server-mode DataTable, URL query state
> **Related:** [Architecture](../architecture.md) · [Roadmap](../roadmap.md)

## Context

A grid over server data needs sorting, search, and pagination that run next to the database, and a
view that survives reload and can be shared. `ColumnDef` holds functions (`cell`, `accessorFn`),
which cannot cross from a Server Component to a Client Component.

## Decision

- The URL holds the state. `@punctul/core/table/query` is server-safe and has no React import: it
  parses the search parameters against an allow-list and serializes them back.
- Column definitions live in the client file that renders `DataTable`. The server needs column ids
  only.
- `DataTable` enters server mode when `rowCount` is set and then never sorts, filters, or slices.
- `useTableQuery` owns debouncing, one navigation per interaction, and the optimistic view. It takes
  an `onNavigate` callback, so it works with any router.

## Consequences

- Every table parameter is untrusted input. The parser bounds page, page size, sort columns, and
  search length; the application still binds values as query parameters.
- Only one table per page can use these parameter names.
- The serialized string holds table parameters only; other parameters are the application's to keep.
- Fetching with client state also works, as long as `onNavigate` updates what `query` is read from.
