---
name: typescript-afnm
description: TypeScript conventions and patterns specific to AFNM mod development. Activate when writing or reviewing TypeScript code, adding types or interfaces, or when about to use any or skip type safety.
---

# Skill: TypeScript for AFNM Mods

TypeScript conventions and patterns specific to AFNM mod development.

## When to Activate

- Writing or reviewing TypeScript/TSX code in this project
- Adding new types, interfaces, or `bun test` unit tests
- Before reaching for `any`, `@ts-ignore`, or loosening strictness

## Conventions

### Strict mode

`tsconfig.json` uses `"strict": true` and `"isolatedModules": true`. Never disable them.

### Defensive ModAPI access

Always use optional chaining so mods degrade gracefully if an API changes across game updates:

```typescript
window.modAPI?.hooks?.onLocationEnter?.((locationId, flags) => {});
const snap = window.modAPI?.getGameStateSnapshot?.() ?? null;
const flags = window.modAPI?.actions?.getGlobalFlags?.() ?? {};
```

### Module-evaluation safety (`afnm-extract-translations`)

During `bun run build`, `afnm-extract-translations` bundles `src/**/*.ts(x)` (excluding `*.test.ts(x)` and `*.d.ts`) and executes module top-level code under Node **without** Webpack's `DefinePlugin` or a browser DOM.
- Guard `typeof MOD_METADATA !== 'undefined'` if read at module scope, or read it inside `install()` / helper functions.
- Guard DOM/window side effects so they only run inside `install()` when `window.modAPI` exists.

### Externalized dependencies

`webpack.config.js` externalizes these runtime globals — never bundle them:
- `react` -> `React`
- `react-dom`, `react-dom/client` -> `ReactDOM`
- `@mui/material` -> `MaterialUI`
- `@mui/icons-material` -> `MaterialUIIcons`

Note: `@emotion/react` and `@emotion/styled` are installed as dependencies for MUI typing/compatibility and are **not** externalized.

### `.ts` vs `.tsx`

- Plain `.ts` files cannot contain JSX; use `window.React.createElement(...)` (as in `src/modContent/index.ts`).
- `.tsx` files compile JSX cleanly (`"jsx": "react"`) using the externalized `React` runtime.

### `import type` from `afnm-types`

Always use `import type` for `afnm-types` in runtime modules, and never import `GAME_VERSION` into bundled code (`scripts/mod-package.js` injects `MOD_METADATA.gameVersion` at build time):

```typescript
import type { ModAPI, ModOptionsFC, RootState } from 'afnm-types';
```

For unexported helper types, derive them locally instead of importing internal package paths:

```typescript
type ListedSave = Awaited<ReturnType<ModAPI['utils']['listSaves']>>[number];
```

### Pure logic & testing

Keep pure state/math/config helpers in separate modules (e.g. `src/modContent/config.ts`) without `window` or `MOD_METADATA` coupling so they can be tested fast with `bun test` (`*.test.ts`).

### Flag types & globals

- Global flags are numeric (`Record<string, number>`): encode booleans as `0` / `1`.
- Extend `Window` in `src/global.d.ts` for any mod globals (`__afnmModInstalled`, `__afnmModDebug`).
- Avoid `any`; prefer `unknown` + type guards. Format with Prettier (`.prettierrc`: 2 spaces, single quotes, trailing commas, LF).
