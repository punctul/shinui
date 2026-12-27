---
"@punctul/core": minor
"shinui": patch
---

Harden and align UI behavior across existing controls:

- Reuse the shared `.shin-touch-target` utility for compact remove/copy/dismiss controls and `useFormReset` in form controls that reset on native form reset.
- Forward optional `variant`/`density` from `CopyButton`, migrate legacy `--shin-shadow-*` usages to `--shin-elevation-*`, and align `Timeline` info status with `--shin-info`.
