---
name: afnm-modding
description: Master orientation skill for Ascend From Nine Mountains mod development. Activate on any AFNM modding task to get project layout, toolchain, ModAPI-first philosophy, the fallback ladder, and routing to the correct specialized skill. This is the entry-point skill — load it first when starting mod work.
---

# AFNM Modding — Orientation

Entry-point router for AFNM mod tasks. For repo layout, commands, and rules, see `AGENTS.md`. For architecture patterns and runtime pitfalls, see `SUPPLEMENTARY_GUIDE.md`.

## When to Activate

- Starting any AFNM mod development task
- Unfamiliar with this template's layout or conventions
- Unsure which specialized skill applies

## Task-to-Skill Routing

| Task | Skill to load |
|------|--------------|
| Writing or using ModAPI hooks, actions, utilities, UI overrides | `modapi-lookup` |
| TypeScript code, types, webpack externals, pure-logic tests | `typescript-afnm` |
| Mod settings panels, custom screens, tabs, injected UI, overlays | `frontend-mod-ui` |
| Build errors, typecheck failures, runtime bugs | `systematic-debugging` |
| Verifying ModAPI surface against the installed game | `runtime-oracle` |
| Testing a mod in the live AFNM client (incl. CDP automation) | `live-game-testing` |
| Pre-commit / pre-release validation | `pre-commit-validation` |
| Steam Workshop publishing | `workshop-publishing` |
| Commit messages, branch naming, release tags | `conventional-git` |

## Key Gotchas

1. **This repo IS the mod.** Modify files directly; do not scaffold a nested project inside it.
2. **`bun`, not `npm`.** All scripts and dependency installs use `bun`.
3. **Never bundle React or MUI.** `react`, `react-dom`, `react-dom/client`, `@mui/material`, and `@mui/icons-material` are webpack externals provided by the game runtime.
4. **Trust `.d.ts` + runtime over JSDoc `@example`s.** Upstream JSDoc examples in `afnm-types` can lag behind actual signatures (for example `modAPI.actions.startEvent` vs `screenAPI.actions.startEvent`). Check `node_modules/afnm-types/dist/mod.d.ts` and verify against `bun run runtime:grep`.
