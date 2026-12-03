---
name: runtime-oracle
description: Verify ModAPI surface, hook existence, and launcher behavior against the installed AFNM game runtime. Activate before using any ModAPI hook you have not verified, when docs and observed behavior disagree, or when checking if a game update changed the API.
---

# Skill: Runtime Oracle

Use the installed-game runtime oracle to verify ModAPI surface, hook existence, and launcher behavior against the actual shipped binary before relying on docs or assumptions.

## When to Activate

- Before using any ModAPI hook, action, or state field you haven't verified in the current runtime
- When docs, types, and observed behavior disagree
- When checking what changed after an AFNM update
- Before building against undocumented or minified game behavior

## Workflow

```bash
# Print parity summary (version, ModAPI symbols, launcher behavior)
bun run runtime:oracle

# Search extracted runtime code for specific symbols
bun run runtime:grep -- "overrideInventory|onItemAction|getPhysicalStatValue|initCombat"

# Check launcher / steam behavior
bun run runtime:grep -- "disable_steam|Restarting app through Steam"

# Extract runtime code (excluding media) and print cache path
bun run runtime:extract
```

## Rules

- **The extracted runtime is the ground truth.** When docs and runtime disagree, trust the runtime.
- **Minified identifiers can start with `$`** in rolldown-bundled `dist-electron/Game.js` (e.g. `$Od`). When writing regexes against `Game.js`, match `[\w$]+`, not `\w+`.
- **Dynamic chunks**: Some systems (such as buff interceptors) live in dynamically imported renderer chunks alongside `Game.js`; `runtime:grep` searches all of `dist-electron/`.
- **Cache invalidation**: Selective extraction uses `@electron/asar` and caches under `~/.local/tmp/afnm-template/installed-game-runtime/` keyed by `app.asar` size + mtime.
- **Custom install path**: `AFNM_GAME_DIR="/path/to/Ascend From Nine Mountains" bun run runtime:oracle`.
- **Prefer the oracle over launching the game** whenever you do not need visual/DOM verification.
