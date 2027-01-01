# AFNM Agent Mod Template

A reusable starter repo for building *Ascend From Nine Mountains* mods with a workflow that matches the AFNM `0.7.27` ModAPI types, installed-runtime validation, unit testing, and Steam Workshop packaging.

If you are handing this repo to an AI coding agent, have it read [AGENTS.md](./AGENTS.md) first.

## What this template gives you

- a modular TypeScript + webpack scaffold instead of a single-file throwaway mod
- a working options-panel example backed by numeric global flags and pure-logic `bun test` unit tests
- a compile-only ModAPI surface contract (`src/modApi.contract.ts`) checked by `tsc --noEmit`
- installed-runtime inspection scripts for verifying the live game bundle without launching Steam
- packaging and Workshop upload helpers that derive metadata from `package.json` and `DESCRIPTION.md`
- preinstalled React 19 / MUI 9 / Redux Toolkit dependencies matching the AFNM `0.7.27` runtime

Use the upstream [AfnmExampleMod](https://github.com/Lyeeedar/AfnmExampleMod) repo as the content/API reference. Use this repo as the implementation scaffold you actually clone for new work.

## Prerequisites

- **[bun](https://bun.sh)** — this template uses bun as its package manager, test runner, and script runner (`bun run build`, `bun test`, `bun run typecheck`, etc.).

## Quick Start

1. Clone or copy this directory into a new repo.
2. Run the setup script:
   ```bash
   bun run setup --name my-mod --author "Your Name" --description "What it does"
   ```
   This installs dependencies, clones the [ModUploader-AFNM](https://github.com/lemon07r/ModUploader-AFNM) sibling repo (needed for Workshop uploads), detects your game installation, and verifies the build works. Works on Windows, macOS, and Linux.
3. Update `package.json`:
   - `name`, `version`, `description`, `author`
   - `afnmWorkshop.*` (`title`, `tags`, `visibility`, `previewImagePath`)
4. Edit `DESCRIPTION.md` with your mod's public description (used on GitHub and auto-converted to BBCode for Steam Workshop).
5. Replace the example logic in `src/modContent/index.ts` and `src/modContent/config.ts`.
6. Run `bun run release:validate`.
7. Copy `builds/<package-name>.zip` into the installed game's `mods/` directory to test.

The template exposes a debug surface at `window.__afnmModDebug['<package-name>']`.

## Layout

Start in `src/modContent/index.ts` for gameplay logic and settings wiring.

<details>
<summary>Expand full repository layout</summary>

- `DESCRIPTION.md`
  Canonical mod description. Markdown on GitHub, auto-converted to BBCode for Steam Workshop.
- `src/mod.ts`
  Metadata/bootstrap entry for the AFNM mod loader.
- `src/modContent/index.ts`
  Real runtime entrypoint. Start here for gameplay logic, hooks, settings, and UI wiring.
- `src/modContent/config.ts` & `src/modContent/config.test.ts`
  Pure global-flag config helpers and starter `bun test` suite.
- `src/global.d.ts`
  Shared typings for `MOD_METADATA`, `window.modAPI`, runtime React, and the debug registry.
- `src/modApi.contract.ts`
  Compile-only checks for the documented AFNM `0.7.27` API surface; not bundled.
- `scripts/mod-package.js`
  Single source of truth for metadata and `gameVersion` resolution.
- `scripts/installed-game-runtime.js`
  Installed-runtime oracle for parity checks.
- `scripts/copy-translations.js`
  Post-build translation staging — copies locale translation files from `translations/` into the dist folder before zipping, excluding `template.json` and `metadata.json`.
- `scripts/markdown-to-bbcode.ts` & `scripts/markdown-to-bbcode.test.ts`
  Zero-dependency Markdown → Steam Workshop BBCode converter used by the upload script, with unit tests.
- `scripts/workshop-upload.ts`
  Upload wrapper around the sibling `../ModUploader-AFNM` repo. Reads `DESCRIPTION.md` automatically.
- `scripts/zip-dist.js`
  Post-build packaging — writes dist `package.json` and creates the zip.
- `translations/`
  Translation authoring files. `bun run build` extracts keys before webpack, regenerates `template.json` and `metadata.json`, then stages locale `.json` files into the build output before zipping.
- `.github/workflows/release.yml`
  GitHub Actions workflow that builds the mod and creates a GitHub Release on `v*` tags.
- `AGENTS.md`
  Low-noise implementation guidance for coding agents.
- `SUPPLEMENTARY_GUIDE.md`
  Deeper strategy guide: architecture choices, gotchas, testing discipline, and advanced patterns.
- `.agents/skills/`
  Workflow-specific skills following the [agentskills.io](https://agentskills.io/) standard. Auto-discovered by supporting agents.

</details>

## Default Workflow

Build and validation:

```bash
TMPDIR="$HOME/.local/tmp" bun run release:validate
```

`release:validate` runs `typecheck`, `bun test`, production `webpack` build, ZIP validation, `runtime:oracle`, and a generated-project `scaffold:smoke` test after a frozen Bun install.

The runtime oracle selectively extracts code (not media) from large game archives into `~/.local/tmp/afnm-template/installed-game-runtime/`.

Useful runtime grep example:

```bash
bun run runtime:grep -- "overrideInventory|onItemAction|getPhysicalStatValue|initCombat"
```

Workshop upload:

```bash
bun run workshop:upload -- --change-note "v0.1.0 - Initial release" --allow-create
```

Before the first public upload, make sure you have set:

- `afnmWorkshop.title`
- `DESCRIPTION.md` (converted to BBCode automatically)
- `afnmWorkshop.previewImagePath`
- either `afnmWorkshop.workshopId` or `--allow-create`

## Recommended Architecture

- Use `window.modAPI.getGameStateSnapshot()` for read-only state.
- Use `window.modAPI.subscribe()` for reactive updates.
- Use `window.modAPI.actions.registerOptionsUI(...)` for mod settings.
- Use `window.modAPI.ui.overrideInventory(...)` or `window.modAPI.actions.addTab(...)` for Spatial Ring and built-in dialog extensions.
- Use `window.modAPI.injectUI(slot, (api, inject) => ...)` for screen- or dialog-local affordances.
- Use a persistent body-mounted overlay only when the UI truly must survive screen transitions.
- Keep pure state/math/config logic separate from `window.modAPI` wiring so `bun test` runs fast without a game client.

## Compatible AI Coding Agents

`AGENTS.md` is the canonical agent instruction file, and `.agents/skills/` follows the [agentskills.io](https://agentskills.io/) standard. `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md` are symlinks to `AGENTS.md` so Claude Code, Codex CLI, Gemini CLI, GitHub Copilot, Cursor, Windsurf, Cline, OpenCode, and other compatible harnesses pick up the rules and skills automatically.

## Docs To Read Next

- [AGENTS.md](./AGENTS.md) — project rules and validation workflow
- [SUPPLEMENTARY_GUIDE.md](./SUPPLEMENTARY_GUIDE.md) — deep patterns from shipping real mods
- [ModAPI Quick Reference](./docs/reference/MODAPI_QUICK_REFERENCE.md) — compact cheat sheet of hooks, actions, UI overrides, and utils
- [AFNM Modding Reference](./docs/reference/AFNM_MODDING.md) — upstream sources, fallback ladder, known API gaps
- [Skills](./.agents/skills/) — workflow-specific skills (runtime oracle, debugging, validation, publishing, etc.)
- [AfnmExampleMod docs](https://lyeeedar.github.io/AfnmExampleMod/) — upstream API and content reference
