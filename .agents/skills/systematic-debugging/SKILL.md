---
name: systematic-debugging
description: Four-phase debugging methodology for AFNM mods that prevents thrashing. Activate when build errors, typecheck failures, runtime errors occur, or when mod behavior does not match expectations after repeated fix attempts.
---

# Skill: Systematic Debugging

Four-phase debugging methodology that prevents thrashing. No fixes without root cause understanding.

## When to Activate

- Build, typecheck, test, or runtime errors occur
- Mod behavior does not match expectations
- A fix attempt failed and you are about to try another

## Phases

### 1. Root Cause Investigation
1. Read the full error message and stack trace.
2. Check `bun run runtime:grep -- "<symbol>"` and `node_modules/afnm-types/dist/mod.d.ts` to rule out a runtime/type mismatch.
3. If `prebuild` (`afnm-extract-translations`) fails, remember Pass 6 evaluates `src/**/*.ts(x)` under Node without Webpack `DefinePlugin` or a DOM.
4. Form a specific hypothesis before editing.

### 2. Pattern Analysis
- Check `SUPPLEMENTARY_GUIDE.md` §3 (Runtime Truths) and §6 (Anti-Patterns).
- Verify hook timing (e.g. `onGenerateExploreEvents` runs pre-expansion; `onReduxAction*` runs in the reducer).
- Check optional chaining on `window.modAPI?.hooks?.*` and the double-install guard (`window.__afnmModInstalled`).

### 3. Hypothesis Testing
- Change one thing at a time.
- Run `bun run typecheck && bun run test && bun run build`.
- Expose/inspect state via `window.__afnmModDebug['<mod-name>']`.

### 4. Fix & Guard
- Fix the root cause, not the symptom.
- Add a unit test under `bun test` for pure logic regressions so the bug cannot recur.
