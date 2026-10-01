# GitHub Packages Publishing

> **Type:** Guide · **Status:** Active
> **Owner:** @shinui/maintainers · **Last reviewed:** 2026-12-09
> **Applies to:** v0.1.x
> **Canonical for:** GitHub Packages registry configuration, release workflow, and consumer authentication
> **Related:** [Architecture](./architecture.md) · [Review Gates](./review-gates.md) · [Contributing](../CONTRIBUTING.md)

This document explains how ShinUI publishes the scoped packages to GitHub Packages and how
consumers install them. The `shinui` CLI is the only unscoped package and remains on npmjs.

---

## 1. Registry Layout

| Package | Registry | Scope owner |
| :--- | :--- | :--- |
| `@punctul/core` | GitHub Packages | `punctul` |
| `@punctul/primitives` | GitHub Packages | `punctul` |
| `@punctul/shared` | GitHub Packages | `punctul` |
| `@punctul/tokens` | GitHub Packages | `punctul` |
| `shinui` (CLI) | npmjs | — |

The registry endpoint is `https://npm.pkg.github.com`.

### Why the scope is `@punctul`

GitHub Packages npm **only supports scoped packages**, and the scope must match the GitHub
account or organization that owns the repository. A package named `@shinui/core` cannot be
published from `github.com/punctul/...`; the registry rejects it with
`403 Permission not_found: owner not found`. The packages were therefore renamed from
`@shinui/*` to `@punctul/*`.

---

## 2. Platform Constraints

These are GitHub behaviors, not ShinUI choices:

1. **Authentication is required to install, even for public packages.** Only the Container
   registry allows anonymous public pulls. npm consumers need a personal access token (classic)
   with `read:packages`.
2. **Only scoped packages are supported.** The unscoped `shinui` CLI cannot be hosted here.
3. **New packages are private by default.** Change visibility to public in the package settings
   after the first successful publish.
4. **npm provenance is not supported.** Do not set `NPM_CONFIG_PROVENANCE`; `bun publish`
   rejects it.
5. **A published version cannot be overwritten.** Bump the version or delete it from the package
   settings before republishing.
6. **Fine-grained tokens are not supported for the npm registry.** Use a personal access token
   (classic) locally. GitHub Actions should use `GITHUB_TOKEN`.

---

## 3. Package Configuration

Each scoped package pins the registry in `publishConfig` and links itself to the repository.
GitHub uses the `repository` field to connect a package to the repo and to grant the workflow
access. The release script also passes `--registry` explicitly so the destination never depends
on ambient npm configuration.

```json
{
  "name": "@punctul/core",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/punctul/shinui.git",
    "directory": "packages/core"
  },
  "publishConfig": {
    "access": "public",
    "registry": "https://npm.pkg.github.com"
  }
}
```

Do **not** add a repository-level `.npmrc` scope entry. It would route every local install of
`@punctul/*` through GitHub Packages. `publishConfig.registry` is enough for publishing because
`bunfig.toml` does not configure a scope registry.

The CLI keeps the default npmjs registry and adds only `repository`, `homepage`, and
`publishConfig.access`.

---

## 4. Release Workflow

`.github/workflows/release.yml` runs via `workflow_run` after the **CI** workflow succeeds on a
`push` to `main`, or via manual `workflow_dispatch`:

1. On `workflow_dispatch`, the **verify** job runs lint, typecheck, unit tests, export checks,
   build, and package readiness, then uploads the built `dist` directories. On `workflow_run`,
   **verify** is skipped because **CI** already verified that commit (including Node ESM/CJS
   interop, coverage, and full Playwright E2E).
2. The **release** job checks out the exact verified commit (`workflow_run.head_sha`, attached to
   local `main`) or the dispatched ref (`fetch-depth: 0`, `persist-credentials: false`), downloads
   that artifact on `workflow_dispatch` or runs `bun run build` on `workflow_run`, runs package
   readiness again, writes a host-scoped temporary npmrc
   (`//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}` via `NPM_CONFIG_USERCONFIG`) without
   changing the default npmjs registry, and uses `changesets/action/select-mode` to choose
   version or publish mode.
3. In version mode, **version** (`github-token: ${{ secrets.GITHUB_TOKEN }}`) opens or updates
   the Version Packages PR.
4. In publish mode, **publish** (`github-token: ${{ secrets.GITHUB_TOKEN }}`,
   `push-git-tags: true`) runs `bun run release`; `changeset git-tag` records `git-tag` events
   in `CHANGESETS_OUTPUT`, and `changesets/action/publish` pushes those tags via the GitHub API
   without writing credentials to `.git/config`.

The workflow defaults to `contents: read`. Only the release job adds write permissions:

```yaml
permissions:
  contents: write
  pull-requests: write
  packages: write
```

Tokens are passed only to the publish step, not written to `~/.npmrc` before install or build:

```yaml
- name: Publish unpublished packages
  uses: changesets/action/publish@ae32849d5ba541f9ae29e40e22a623bc13562f51 # v2.1.2
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    script: bun run release
    create-github-releases: false
    push-git-tags: true
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
    NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

`GITHUB_TOKEN` authenticates `changesets/action/select-mode` (via host-scoped
`NPM_CONFIG_USERCONFIG` so `npm info` on `@punctul/*` succeeds without rerouting `shinui` away
from npmjs), lets `changesets/action/version` and `changesets/action/publish` open PRs and push
tags via the GitHub API, and lets `scripts/publish-packages.ts` publish the scoped packages to
GitHub Packages. The `NPM_TOKEN` repository secret is optional: when it is absent, the release
script skips the `shinui` CLI and the GitHub Packages release still succeeds. The publish script
reads both tokens from the environment and passes them to `bun publish` as `NPM_CONFIG_TOKEN`;
no local `.npmrc` line is required.

`create-github-releases` is disabled while `push-git-tags` stays enabled. The publish script
initializes `CHANGESETS_OUTPUT` and invokes `changeset git-tag`, which appends `git-tag` events
to that file so `changesets/action/publish` pushes the tags through the GitHub API.

The release job uses `environment: release` and a 20-minute timeout. Configure required reviewers
on that environment if releases need approval.

---

## 5. Publish Script

`scripts/publish-packages.ts` publishes GitHub Packages first:

```
tokens → shared → primitives → core
```

then optionally publishes the CLI to npmjs:

```
cli (only when NPM_TOKEN is set)
```

Behavior:

- Reads `.changeset/pre.json` and uses its tag while Changesets is in pre mode (`beta`);
  otherwise it uses `latest`.
- Runs `bun publish --registry <target> --access public --tag <tag> --tolerate-republish` in
  each package directory.
- GitHub Packages failures fail the release. The CLI is optional: a missing `NPM_TOKEN` skips
  it, and a failed CLI publish only warns because the GitHub Packages release is already done.
- Uses `bun publish`, not `changeset publish`: Bun resolves `workspace:` dependency ranges at
  pack time. `npm publish` ships the literal `workspace:^` specifier, which produces
  uninstallable packages.
- Reruns are safe because `--tolerate-republish` ignores versions that already exist.
- Bun 1.4.x has no `publish --recursive`; the script loops over the package list.
- Runs `changeset git-tag` after publishing (in CI, `changesets/action/publish` pushes the
  recorded tags via the GitHub API; locally, push tags manually with `git push --tags`). If `shinui`
  CLI publishing was skipped (`NPM_TOKEN` unset) or failed, `shinui@<version>` is omitted from both
  local git tags and `CHANGESETS_OUTPUT`.

Run it locally only after building and authenticating:

```bash
bun run build
bun run check:packages

export GITHUB_TOKEN=ghp_token_with_write_packages
export NPM_TOKEN=npm_token_for_cli   # optional; omit to skip the CLI
bun run release
```

### First release (`0.1.0`)

All five publishable packages (`@punctul/tokens`, `@punctul/shared`, `@punctul/primitives`,
`@punctul/core`, `shinui`) are lockstepped via `fixed` in `.changeset/config.json`, start at
`0.1.0` with no `.changeset/pre.json`, and have no pending changesets. The first push to `main`
publishes `0.1.0` under the `latest` dist-tag. Do **not** add a changeset or run
`changeset version` beforehand, or the version bumps to `0.1.1`/`0.2.0`.

### Release channels (`alpha` → `beta` → `rc` → `latest`)

Keep **npm dist-tags** (mutable channel pointers such as `alpha`, `beta`, `rc`, `latest`) distinct
from **Git tags** (immutable release records such as `@punctul/core@0.1.0`; never tag commits
literally as `alpha`, `beta`, or `latest`).

| Channel (`dist-tag`) | Version format | Readiness criteria | Audience | Install command |
| :--- | :--- | :--- | :--- | :--- |
| `alpha` | `X.Y.Z-alpha.N` | Early architecture experiments; API unstable | Maintainers, internal testing | `bun add @punctul/core@alpha` |
| `beta` | `X.Y.Z-beta.N` | Feature-complete for the target release; minor API tweaks allowed | Early adopters | `bun add @punctul/core@beta` |
| `rc` | `X.Y.Z-rc.N` | API-frozen; critical bugfixes and regressions only | Pre-upgrade validation | `bun add @punctul/core@rc` |
| `latest` | `X.Y.Z` | Default stable release on the active branch | All consumers | `bun add @punctul/core` |

Recommended ShinUI cadence:

- **`patch` and small `0.x` `minor` releases:** publish straight to `latest` (`0.x` already signals pre-1.0 evolution).
- **Large breaking `0.x` `minor` releases:** use `beta` → `latest`.
- **`1.0.0` and subsequent majors:** use `beta` → `rc` → `latest` (add `alpha` beforehand only for multi-week unfinalized architecture changes).

Changesets v3 workflow:

```bash
# 1. Start a prerelease channel (always produces X.Y.Z-<tag>.0, never bare -<tag>)
bunx changeset pre enter alpha

# 2. Promote between prerelease channels (do NOT run `changeset version` between these)
bunx changeset pre exit
bunx changeset pre enter beta

# 3. Graduate to `latest` (merge the resulting Version Packages PR, which removes .changeset/pre.json)
bunx changeset pre exit
```

- When switching channels (`alpha` → `beta`), `@changesets/cli` v3 preserves and increments the
  numeric counter (for example `0.2.0-alpha.2` → `0.2.0-beta.3`), which is valid SemVer.
- After graduating to `latest`, delete or repoint stale prerelease dist-tags on the registry so
  consumers running `@alpha`/`@beta` do not install outdated snapshots.
- Avoid leaving `main` in pre mode for long periods because `latest` hotfixes cannot publish from
  `main` while `.changeset/pre.json` is active; use a dedicated prerelease branch for long-lived
  major work.

---

## 6. Consuming the Packages

### 6.1 Personal access token

Create a **personal access token (classic)** with at least `read:packages`. To publish locally,
add `write:packages`.

### 6.2 `.npmrc`

```ini
@punctul:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
export GITHUB_TOKEN=ghp_your_token
bun add @punctul/core @punctul/tokens
```

The package names stay the same regardless of the registry, so imports do not change when
moving between registries:

```tsx
import "@punctul/tokens/css";
import "@punctul/core/styles.css";
import { Button } from "@punctul/core/button";
```

### 6.3 `bunfig.toml`

Bun can read the token from the environment without an `.npmrc` line:

```toml
[install.scopes]
"@punctul" = { url = "https://npm.pkg.github.com", token = "$GITHUB_TOKEN" }
```

### 6.4 GitHub Actions consumers

Inside a workflow, use `GITHUB_TOKEN` and grant the job read access:

```yaml
permissions:
  contents: read
  packages: read

steps:
  - uses: actions/checkout@v7
  - uses: oven-sh/setup-bun@v2
  - run: echo "//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}" >> "$HOME/.npmrc"
    env:
      GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  - run: bun install --frozen-lockfile
```

The repository running the workflow must be granted read access to the package (linked
repositories inherit it automatically).

---

## 7. First Publish Checklist

1. The repository exists at `github.com/punctul/shinui`.
2. The workflow has `packages: write`.
3. The `repository` field matches the repo URL.
4. The version is bumped or the package is new.
5. The workflow finishes without `401`/`403`.
6. Open each package under the repository’s **Packages** tab and change visibility to
   **Public** if it should be installable by others.
7. Install from a clean project with the `.npmrc` above to verify authentication and resolution.

---

## 8. Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| `401 Unauthorized` | Missing or expired token | Recreate the PAT classic with `read:packages` (and `write:packages` to publish). |
| `403 Permission not_found: owner not found` | Package scope does not match the GitHub owner | Use `@punctul/*` under `github.com/punctul`, or move the repo to a matching org. |
| `403 Forbidden` on publish | Token lacks `write:packages`, or the package/repo is not accessible | Check the token scopes and the package’s Actions access. |
| `404 Not Found` on install | Scope registry is not configured, or the package is private and the token lacks access | Add the `.npmrc` scope line and verify package visibility/access. |
| `409 Conflict` / version already exists | The version was already published | Bump the version, or rely on `--tolerate-republish`. |
| `Unsupported URL Type "workspace:"` | Published through `changeset publish`/`npm publish` | Publish with `bun publish`. |
| `--provenance is not supported` | Provenance is enabled | Remove `NPM_CONFIG_PROVENANCE` and any `publishConfig.provenance`. |
| Package stays private after publishing | GitHub default visibility | Change visibility to public in the package settings. |
| No GitHub release is created | Releases are intentionally disabled | Tags are pushed by the script; create releases manually or enable them in the action. |
| Version PR is not created | Actions cannot create PRs | Enable **Allow GitHub Actions to create and approve pull requests**. |
| CLI publish fails in CI | `NPM_TOKEN` is missing or invalid; the GitHub Packages release still succeeds | Add the repository secret and rerun, or publish `shinui` manually. |

---

## 9. Migrating from `@shinui/*`

The rename is breaking. In a consumer project:

1. Replace imports: `@shinui/core` → `@punctul/core` (same for `primitives`, `shared`, `tokens`).
2. Remove the old packages and install the new ones.
3. Add the `@punctul` registry and token as shown in §6.

```bash
# Preview the change first, then apply it.
rg -l "@shinui/" src
rg -l "@shinui/" src | xargs sed -i '' 's|@shinui/|@punctul/|g'
```

The `shinui` CLI keeps its name and is still installed with `bunx shinui`.
