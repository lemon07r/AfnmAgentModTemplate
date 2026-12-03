---
name: pre-commit-validation
description: Run verification commands before claiming work is complete. Activate before committing code changes, before claiming a task is done, or before creating a release to ensure type safety, tests, build, and runtime parity.
---

# Skill: Pre-Commit Validation

Run actual verification commands before claiming work is complete. Evidence before claims, always.

## When to Activate

- Before committing code changes or claiming a task is done
- Before creating a Workshop or GitHub release
- After modifying docs, skills, scripts, or mod source

## Workflow

```bash
# Fast inner-loop check before committing:
bun run typecheck && bun run test && bun run build && bun run package:validate

# Full release gate (adds runtime:oracle + generated-project scaffold:smoke):
TMPDIR="$HOME/.local/tmp" bun run release:validate

# If your mod relies on specific ModAPI hooks or game symbols, verify them too:
bun run runtime:grep -- "<hook-or-symbol-pattern>"
```

## Rules

- Do not report checks as passing unless you ran them after your final edit and saw exit code 0.
- Check `git status` and `git diff` for unintended files, `settings.json`, secrets, or `.vera/` artifacts before committing.
- Follow `conventional-git` for commit messages and tags.
