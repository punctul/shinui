# Rule 06: Git Workflow & Source Safety Standards

> **Objective:** Ensure developers (USER) retain full, explicit control over commit history, staging, and remote branches across the repository.

---

## 1. Absolute Restriction: Never Commit or Push Automatically

1. **Never run `git commit` automatically:**
   - Antigravity AI agents must **NEVER** run `git commit` autonomously after completing a task, implementing code, or fixing bugs.
   - **Sole Exception:** When the user explicitly and directly requests a commit, for example:
     - *"Commit these changes with the message: ..."*
     - *"Go ahead and commit the code"*
     - *"Create a git commit"*

2. **Never run `git push` automatically:**
   - Never push changes to any remote branch without explicit instructions from the user.

---

## 2. Agent Task Completion Protocol

Upon completing a feature or bugfix, the agent must only:
1. Run Type Check: `bun run typecheck`.
2. Run Unit Tests: `bun test`.
3. Run Build Verification: `bun run build`.
4. Provide a clear summary of modified files and verification results, then **pause so the user can review changes (`git diff`, `git status`) and commit manually**.

---

## 3. Clean Repository Hygiene

- Never stage or commit build output directories: `dist/`, `.next/`, `.cache/`, `.turbo/`.
- Never stage TypeScript compiler cache files: `*.tsbuildinfo`.
- Never stage sensitive environment files: `.env`, `.env.local`.
