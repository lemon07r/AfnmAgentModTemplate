---
name: conventional-git
description: Standardized commit messages and branch naming for AFNM mod projects. Activate when creating commits, branches, or release tags to follow the project's conventional commit format.
---

# Skill: Conventional Git

Standardized commit messages, branch naming, and release tags for AFNM mods.

## When to Activate

- Creating a commit or branch
- Preparing a release tag

## Commit Message Format

```
<type>: <description>

[optional body]
```

| Type | When to use | SemVer |
|------|-------------|--------|
| `feat:` | New feature, hook, or content | minor |
| `fix:` | Bug fix | patch |
| `docs:` | Documentation only | - |
| `perf:` | Performance improvement | patch |
| `chore:` | Build, deps, tooling | - |
| `chore(release):` | Version bump + release | - |

## Branch Naming

`<type>/<short-description>` (e.g. `feat/crafting-hook`, `fix/double-install-guard`).

## Rules

- Keep commits scoped to one logical change; use imperative mood ("add feature", not "added feature").
- Do not add AI attribution or co-author trailers.
- Check `git diff` for secrets or scratch files before committing.
- Tag releases as `vX.Y.Z` (e.g. `v1.0.0`).
