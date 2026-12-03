# AFNM Modding Reference

Practical reference for working with the *Ascend From Nine Mountains* modding system (`afnm-types@0.7.23` / AFNM `0.7.23`). For exact signatures, see `MODAPI_QUICK_REFERENCE.md` and `node_modules/afnm-types/dist/mod.d.ts`.

## Upstream Sources

- **Docs site:** <https://lyeeedar.github.io/AfnmExampleMod/>
- **Example repo:** <https://github.com/Lyeeedar/AfnmExampleMod>
- **Types package:** `afnm-types` on npm (`devDependencies`)
- **Local runtime oracle:** `bun run runtime:oracle`

When docs, JSDoc `@example`s, types, and the live runtime disagree, trust the installed runtime (`bun run runtime:grep`).

## ModAPI Fallback Ladder

Always start at Tier 1 and only descend when higher tiers do not expose what you need.

### Tier 1 — Official Snapshot + Subscribe

```typescript
const snap = window.modAPI?.getGameStateSnapshot?.();
const unsub = window.modAPI?.subscribe?.(() => { /* reactive updates */ });
```

Read-only, safe, covers player stats, inventory, location, calendar, sect, battles, flags, and breakthroughs.

### Tier 2 — Official UI Integration & Overrides

```typescript
window.modAPI?.actions?.registerOptionsUI?.(MyOptionsComponent);
window.modAPI?.actions?.addTab?.('journal', { id: 'myMod', title: 'Notes', component: MyTab });
window.modAPI?.ui?.overrideInventory?.({ contexts: ['player', 'event'], component: MyInventory });
window.modAPI?.injectUI?.('combat-victory', (api, inject) => { /* ... */ });
window.modAPI?.actions?.addScreen?.({ key: 'myScreen', component: MyScreen });
```

### Tier 3 — Official Hooks

```typescript
window.modAPI?.hooks?.onLocationEnter?.((locationId, flags) => { /* ... */ });
window.modAPI?.hooks?.onItemAction?.('pill', (groups, item) => groups);
```

See `MODAPI_QUICK_REFERENCE.md` for the full hook list and classifications.

### Tier 4 — Raw Store (Read-Only Fallback)

```typescript
const state = (window as unknown as { gameStore?: { getState?: () => unknown } }).gameStore?.getState?.();
```

`window.gameStore` is the live Redux store. Treat it as strictly read-only; never dispatch actions through it.

### Tier 5 — React Fiber / DOM Scraping (Last Resort)

Only use DOM/fiber traversal when `modAPI` and `gameStore` genuinely lack the signal. Wrap it in a small adapter with `try/catch`, document why it exists, and plan to remove it once an official API lands.

## Working With the Installed Game Runtime

The runtime oracle (`scripts/installed-game-runtime.js`) selectively extracts `package.json` and `dist-electron` runtime files (skipping >2 GB of media) into `~/.local/tmp/afnm-template/installed-game-runtime/` keyed by `app.asar` size + mtime.

```bash
bun run runtime:oracle
bun run runtime:extract
bun run runtime:grep -- "overrideInventory|onItemAction|getPhysicalStatValue|initCombat"
```

Override the install path if auto-detection misses:

```bash
AFNM_GAME_DIR="/path/to/Ascend From Nine Mountains" bun run runtime:oracle
```

Note: rolldown-bundled `dist-electron/Game.js` can emit `$`-prefixed minified identifiers (e.g. `$Od`), so use `[\w$]+` rather than `\w+` in regexes against `Game.js`.

## Known API Gaps (AFNM 0.7.23)

| Gap | Workaround |
|-----|-----------|
| World map event `triggerChance` interception | Register authored events with `addMapEventsToLocation` or `addEventsToLocation`; there is no dedicated chance hook |
| Auto-battle toggle state | No typed snapshot field; verify the current UI before considering a DOM/fiber fallback |
| Crafting action dispatch outside an active crafting screen | Inside screens/options use `api.actions.executeCraftingTechnique()` and `api.actions.previewCraftingTechnique()`; outside that context there is no standalone root ModAPI action |
| Post-weight-expansion explore events | `onGenerateExploreEvents` fires before expansion; see `SUPPLEMENTARY_GUIDE.md` §3 |

## Architectural & Runtime Notes

- **Module-evaluation safety:** `afnm-extract-translations` Pass 6 bundles `src/**/*.ts(x)` (excluding `*.test.ts(x)` and `*.d.ts`) and evaluates module top-level code under Node without `DefinePlugin` or DOM. Guard `MOD_METADATA` and `window` at top level.
- **Externalized UI runtime:** React 19, ReactDOM, `@mui/material`, and `@mui/icons-material` are provided by the game runtime and externalized in `webpack.config.js` (Emotion is not externalized).
- **Physical stats (0.7.20+):** Legacy per-stat helpers (`eyesToCritChance`, `dantianToMaxBarrier`, `getResistance`, `getItemEffectiveness`) were removed in favor of `utils.getPhysicalStatValue(effect, stats, forged?)` and `gameData.physicalStats` / `gameData.forgedStats`.
- **Equipment persistence:** `ItemDesc.dropQuality` is transient drop input; persisted gear uses `harmonyAugment`, `attunements`, and optional `corruption` (`null` strips corruption). Resolve descriptors through `utils.getFullItem()`.
- **Global flags:** Numeric only (`Record<string, number>`); store booleans as `0` / `1`.
- **Networking:** `fetch()` works normally on AFNM `0.7.x` with no CSP restriction; keep remote failures non-fatal.
