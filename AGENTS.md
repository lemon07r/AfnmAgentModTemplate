# Repository Guidelines

This template is the default starting point for new *Ascend From Nine Mountains* mods. Keep it lean, ModAPI-first, and easy for later agents to extend.

Targets `afnm-types@0.7.27` / AFNM `0.7.27`. `src/modApi.contract.ts` checks the documented API shapes at compile time and is not bundled. Use `node_modules/afnm-types/dist/*.d.ts` for exact signatures; inspect the installed runtime for behavior.

## Read Order

1. This file — project layout, commands, rules
2. `SUPPLEMENTARY_GUIDE.md` — deep patterns and pitfalls from shipping real mods
3. `docs/reference/MODAPI_QUICK_REFERENCE.md` — compact cheat sheet of hooks, actions, UI overrides, and utils
4. `docs/reference/AFNM_MODDING.md` — practical reference: upstream sources, fallback ladder, known API gaps
5. `.agents/skills/` — workflow-specific skills (runtime oracle, debugging, validation, publishing, etc.)

## Documentation And Skill Stewardship

Agents have standing permission to edit, correct, prune, or improve any doc or `.agents/skills/*` file. If you discover inaccurate, stale, duplicated, or misleading information while working, fix it in the same change so future agents do not inherit known traps. Verify corrections against code, tests, package scripts, or the installed-runtime oracle; make uncertainty explicit instead of guessing. Run relevant validation checks after changing docs or skills, and briefly inform the user of any doc/skill fixes made.

**Lean docs, single source of truth.** Keep facts in one canonical place and cross-reference instead of restating them across files.

## Project Layout

- `DESCRIPTION.md` — canonical public mod description (Markdown on GitHub; auto-converted to BBCode for Steam Workshop).
- `src/mod.ts` — AFNM mod-loader bootstrap and metadata export.
- `src/modContent/index.ts` — runtime entrypoint (hooks, settings, UI wiring).
- `src/modContent/config.ts` & `src/modContent/config.test.ts` — pure config helpers and starter `bun test` unit tests.
- `src/global.d.ts` — shared typings for `MOD_METADATA`, `window.modAPI`, runtime React, and `window.__afnmModDebug`.
- `src/modApi.contract.ts` — compile-only API surface checks (not bundled).
- `scripts/mod-package.js` — single metadata source of truth for build/package scripts.
- `scripts/copy-translations.js` — copies locale JSON files from `translations/` into `dist/<package-name>/translations/`, excluding `template.json` and `metadata.json`.
- `scripts/zip-dist.js` — writes dist `package.json` and packages `builds/<package-name>.zip`.
- `scripts/markdown-to-bbcode.ts` & `scripts/markdown-to-bbcode.test.ts` — Markdown → BBCode converter and unit tests.
- `scripts/workshop-upload.ts` — Workshop upload wrapper around sibling `../ModUploader-AFNM` reading `DESCRIPTION.md`.
- `scripts/installed-game-runtime.js` — installed-runtime oracle for parity checks.
- `docs/reference/MODAPI_QUICK_REFERENCE.md` & `docs/reference/AFNM_MODDING.md` — API cheat sheet and modding reference.
- `SUPPLEMENTARY_GUIDE.md` — non-obvious patterns and pitfalls learned from real shipped mods.

## Commands

- `bun install`
- `bun run extract-translations`
- `bun run typecheck`
- `bun run test`
- `bun run build`
- `bun run package:validate`
- `bun run release:validate` — typecheck, `bun test`, build/ZIP validation, `runtime:oracle`, and `scaffold:smoke`
- `bun run runtime:oracle`
- `bun run runtime:extract`
- `bun run runtime:grep -- "<pattern>"`
- `bun run workshop:upload -- --change-note "vX.Y.Z - ..."`

## Essential Rules

- Always use optional chaining on `window.modAPI` access: `window.modAPI?.hooks?.onLocationEnter?.(...)`.
- React (`react`, `react-dom`, `react-dom/client`), `@mui/material`, and `@mui/icons-material` are externalized in `webpack.config.js` — never bundle them. Emotion is not externalized.
- Import `afnm-types` with `import type` in runtime modules; never import `GAME_VERSION` into bundled code (`scripts/mod-package.js` injects `MOD_METADATA.gameVersion`).
- Guard `MOD_METADATA` / `window` access at module top level: `afnm-extract-translations` Pass 6 evaluates `src/**/*.ts(x)` under Node without Webpack `DefinePlugin` or a DOM.
- Keep pure logic in separate modules without `window` / `MOD_METADATA` coupling so `bun test` can test it directly.
- Trust `.d.ts` signatures and `bun run runtime:grep` over upstream JSDoc `@example` snippets (some `@example` blocks lag behind actual types).
- Run `bun run typecheck && bun run test && bun run build` before committing.
- Use commit prefixes: `feat:`, `fix:`, `docs:`, `perf:`, `chore:`, `chore(release):`. Do not add AI attribution or co-author trailers.

## Modding Rules

- Prefer official state/UI access in this order (see `docs/reference/AFNM_MODDING.md` § ModAPI Fallback Ladder):
  1. `window.modAPI.getGameStateSnapshot()` + `window.modAPI.subscribe()`
  2. `registerOptionsUI()` / `addTab()` / `ui.overrideInventory()` / `injectUI()` / `addScreen()`
  3. Official hooks (`hooks.*`)
  4. `window.gameStore` (read-only) or DOM/fiber fallback only for verified gaps
- Store cross-save mod settings in numeric global flags (`setGlobalFlag`); use `api.actions.setModData` only for save-scoped data.
- Treat `onReduxAction` and `onReduxActionPayload` as high-risk (they run inside the reducer path).
- Treat `onGenerateExploreEvents` as pre-weight-expansion (see `SUPPLEMENTARY_GUIDE.md` §3).
- Use `fetch()` normally on AFNM `0.7.x`, keeping failures non-fatal.

## Validation & Live Testing

- Default path: `bun run typecheck && bun run test && bun run build && bun run package:validate && bun run runtime:oracle`.
- Use live UI/manual testing only when the runtime oracle is insufficient (see `live-game-testing` skill).
- Keep validation scratch under `$HOME/.local/tmp` (`TMPDIR="$HOME/.local/tmp"`).
- If you launch the real client directly, create `disable_steam` beside the executable first and delete it immediately when done; launch from the game's directory so `./settings.json` does not pollute the repo.

## Release Workflow

These steps are for a mod made from this template. The template itself has no Workshop item: push `main`, then a `template-X.Y.Z` tag (X.Y.Z is the AFNM version), which runs `.github/workflows/template-release.yml`. Never push a `v*` tag or run `workshop:upload` from the template repository.

1. Finish code, tests, and docs; update `DESCRIPTION.md` if public copy changed.
2. Run `TMPDIR="$HOME/.local/tmp" bun run release:validate`.
3. Upload to Workshop: `bun run workshop:upload -- --change-note "vX.Y.Z - ..."` (add `--allow-create` on first publish).
4. Commit and push to `main`.
5. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z` to trigger `.github/workflows/release.yml`.

## Available Skills

Skills in `.agents/skills/` (agentskills.io standard):
- `afnm-modding` — task-to-skill routing table and core gotchas (start here)
- `modapi-lookup` — hook/action/UI/util verification workflow
- `typescript-afnm` — TypeScript, externals, module-eval safety, and `bun test` conventions
- `frontend-mod-ui` — `GameDialog`, `GameButton`, `overrideInventory`, `addTab`, `injectUI`, overlays
- `runtime-oracle` — verify API surface against the shipped game
- `live-game-testing` — `disable_steam` procedure and optional `agent-browser` CDP testing
- `systematic-debugging` — four-phase debugging methodology
- `pre-commit-validation` — verification commands before commits/releases
- `workshop-publishing` — Steam Workshop upload and release lifecycle
- `conventional-git` — commit message, branch naming, and tag conventions

## Template-Specific Notes

- Replace the example options panel in `src/modContent/index.ts` and helpers in `src/modContent/config.ts` with your mod's real logic.
- Debug registry lives at `window.__afnmModDebug['<package-name>']`.
