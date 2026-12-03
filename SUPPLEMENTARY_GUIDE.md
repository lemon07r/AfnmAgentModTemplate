# Supplementary Guide: AFNM Mod Patterns That Matter

Distilled patterns and pitfalls from shipping real AFNM mods (`AFNM-CraftBuddy`, `Lucky All Around`, `ElderGPT Spirit Ring`).

Targets `afnm-types@0.7.23` and AFNM `0.7.23-c7ce6be`. Use `node_modules/afnm-types/dist/*.d.ts` for API shapes and `bun run runtime:oracle` / `bun run runtime:grep` for runtime behavior.

## 1. Pick The Right Mod Shape First

Start with the mod category; this determines which part of `ModAPI` you lean on. See `docs/reference/MODAPI_QUICK_REFERENCE.md` for exact signatures.

### Content addition
Add items, characters, locations, quests, events, recipes, enemies, or crafting techniques:
- `actions.addItem()`, `actions.addLocation()`, `actions.addQuest()`, etc.
- `actions.addItemToShop()`, `actions.addToSectShop()`, `actions.linkLocations()`, `actions.addEventsToLocation()`
- `actions.addAwakening()` / `actions.overrideForging()` for Body Forging / Meridian Opening content
- Upstream [AfnmExampleMod docs](https://lyeeedar.github.io/AfnmExampleMod/) for content definitions

### Narrative / story
- `actions.addQuest()`, `actions.addCalendarEvent()`, `actions.addTriggeredEvent()`
- Event step arrays (`kind: 'text'`, `'choice'`, `'speech'`, etc.) and `utils.createQuestionAnswerList()`
- Numeric flags for quest progress and branching state

### Quality-of-life / UI tool
- `modAPI.ui.overrideInventory(...)` + `hooks.onItemAction(...)` + `api.useItemActions(item)` / `InventoryActions` / `VirtualInventoryGrid` / `GameFlowBinding` for Spatial Ring extensions
- `actions.addTab()` for built-in dialog tabs (`journal`, `techniques`, `inventory`, `options`)
- `actions.addScreen()` for full-page interfaces
- `injectUI()` for small affordances in existing dialogs or screen sub-slots
- `useSelector()`, `useGameFlags()`, `useGameSettings()`, `useKeybinding()`, `utils.getHasSaveLoaded()`
- `actions.setModData()` for save-scoped state; persistent `document.body` overlay only if UI must survive screen transitions

### Gameplay modifier / overhaul
- Mutation hooks (`onCalculateDamage`, `onBeforeCombat`, `onBeforeCraft`, `onModifyRecipeIngredients`, `onDeriveRecipeDifficulty`, `onEventDropItem`, `onGenerateExploreEvents`, `onCreatePlayerCombatEntity`, `onCreatePlayerCraftingEntity`, `onCreateEnemyCombatEntity`)
- Equipment hooks (`onDeriveEquipmentUpgradeRequirement`, `onCompleteEquipmentUpgrade`, `onDeriveEquipmentReforgeRequirement`, `onCompleteEquipmentReforge`, `onDeriveEquipmentReharmonizeRequirement`, `onCompleteEquipmentReharmonize`)
- Numeric global flags + `registerOptionsUI()` + `registerKeybinding()` + `utils.showToast()`
- `onReduxAction` / `onReduxActionPayload` only as a last resort (runs inside reducer)

### Cosmetic / personalization
- `actions.addPlayerSprite()`, `actions.addAlternativeStart()`, `actions.addChildBackground(background, glyph?)`, `actions.addStartingTreasure()`
- `actions.addMusic()`, `actions.addSfx()`, `actions.addCombatVfx()`, `actions.addAvatarShader()`, `actions.addCustomFont()`, `actions.addThemeOverride()`
- Birth/teen background registration is deprecated; prefer childhoods and treasures

### Read-only advisor or combat/crafting simulator
- `getGameStateSnapshot()` + `subscribe()` for reactive state
- Headless combat simulation utils (`utils.initCombat`, `beginRound`, `advanceRound`, `advanceRoundBurst`, `cloneCombatState`, `withAssessmentObserver`) for exact combat evaluation without mutating Redux
- Strict separation between live game integration (`src/modContent/`) and pure simulation/config logic so `bun test` can run replayable fixtures without a game client

## 2. ModAPI-First Means More Than “Use The API When Convenient”

Follow the fallback ladder in `docs/reference/AFNM_MODDING.md`:
- Avoid polling with `setInterval` when `subscribe()` suffices
- Avoid scraping English UI copy when `getGameStateSnapshot()` already has the state
- Avoid mutating `window.gameStore`
- Prefer `modAPI.ui.overrideInventory`, `actions.addTab`, or `injectUI` before mounting a global overlay

## 3. Important Runtime Truths

### `onGenerateExploreEvents` is pre-expansion AND has an empty-ballot fallback
- The hook fires before the game expands weighted explore candidates into repeated `{ index, event }` entries.
- Repeat-penalty bookkeeping (`currentLocationLastEvent`, `currentLocationLastEventCount`) is keyed by expanded weighted index, so duplicating events inside the hook alters repeat semantics.
- If repeat-penalty filtering eliminates every candidate (e.g. single-event pool + `Force` mode lowering a weight to `0`), AFNM runs a second pass on un-penalized candidates; ensure your hook passes fallback candidates through cleanly when `nativeCount` drops to `0`.

### `onReduxAction` and `onReduxActionPayload` run inside the reducer
Keep them fast, deterministic, and side-effect-free (no network, no UI, no store dispatch). Use `onReduxActionPayload` to alter/drop payloads (`null` drops the action) and `onReduxAction` for post-reducer state adjustments. Prefer `subscribe()` for observation.

### Physical stats and Body Forging (0.7.20+)
- `eyesToCritChance`, `eyesToCritDamage`, `eyesToCritMultiplier`, `getResistance`, `getItemEffectiveness`, and `dantianToMaxBarrier` were removed in 0.7.20.
- Use `utils.getPhysicalStatValue(effect, stats, forged?)` with `gameData.physicalStats` and `gameData.forgedStats`.
- Player forging state lives at `breakthrough.bodyForging?.forging?.forgedStats` and Meridian awakenings at `breakthrough.greaterMeridianOpening?.opened`.

### Equipment, attunements, corruption, and flames
- Resolve `ItemDesc` via `utils.getFullItem(desc)` so enchantments, `harmonyAugment`, `attunements`, and `corruption` are applied.
- When `desc.corruption === null`, treat corruption as explicitly stripped even in fallback paths where `getFullItem()` is unavailable.
- Equipped flames: read `player.extraFlames` alongside legacy `player.supportFlame`.

### Current combat buff timing & interceptors
- Author new buffs with explicit timing fields: `beforeTechniqueEffects`, `afterTechniqueEffects`, `onStackGainEffects`, `onRoundEffects`, `onRoundStartEffects`, `onCombatStartEffects` (not legacy `onTechniqueEffects` + `afterTechnique`).
- `interceptBuffEffects` matches `buff`, `statFilter` (combat stat categories), or either (OR semantics).
- Inspect `gameData.buffs` for the full registry rather than the school-focused `techniqueBuffs` subset.
- Modded golden-core breakthroughs should call `actions.getCoreFormationAltarStats(breakthrough)` from `dynamicStats`.

### Networking
AFNM `0.7.x` has no CSP block on external requests; `fetch()` works normally. Still guard against offline players, CORS, timeouts, and hot-path exceptions.

## 4. Settings And UI Patterns

### Numeric global flags for cross-save settings
- Read defaults from `getGlobalFlags()` (normalize missing/legacy values on startup)
- Write numbers with `setGlobalFlag(key, value)` (booleans as `0` / `1`)
- Render settings via `registerOptionsUI(...)`

### Choose the right UI surface
- Use `modAPI.ui.overrideInventory` + `hooks.onItemAction` for Spatial Ring customization.
- Use `actions.addTab` for built-in dialog tabs.
- Use `injectUI` for dialog/screen-local affordances; always verify selectors against the current client (`0.7.17+` controller support changed DOM structure).
- Use a body-mounted overlay only when the UI must survive location, combat, event, and crafting transitions.

## 5. Crafting / Simulation Lessons Worth Preserving

- `CraftingTechnique.name` is a stable, non-localized identifier matching `KnownCraftingTechnique.technique` and `gameData.craftingTechniques`.
- `utils.evaluateScaling(...)` is useful for display, not as the optimizer authority for hypothetical future-state simulation.
- Percent buffs scale pre-craft base stats; flat in-craft bonuses are additive and not multiplied by percent buffs.
- Max-pool buffs affect both `% of max pool` restores and the clamp cap.
- Static `poolcost`, `stabilitycost`, and `successchance` masteries are already baked into live techniques; do not double-apply them.
- `noQiCost` and `craftingTeamUpOverride` companion buffs are live runtime fields.
- Harmony is player-selected for sublime crafts (`recipeStats.harmonyType`); never infer it from item kind.
- Inscribed Patterns halves stacks on invalid-color actions; Spiritual Resonance can retarget after a repeated new-color streak.

## 6. Anti-Patterns To Avoid

- Top-level `MOD_METADATA` / `window` / `document` reads that crash `afnm-extract-translations` Pass 6 under Node
- Broad global monkeypatches when a narrow scoped patch or ModAPI hook exists
- DOM click listeners where `onItemAction`, `overrideInventory`, or a hook already exists
- English-only text parsing as the primary state source
- Simulation logic coupled to live mutable runtime state (blocks `bun test`)
- Telling agents to use `npm` when the repo uses `bun`

## 7. Translation Support

- Place locale files at `translations/<locale>.json` (e.g. `en.json`, `zh.json`).
- `bun run build` runs `afnm-extract-translations` before webpack (generating `translations/template.json` and `translations/metadata.json`) and `copy-translations.js` stages locale `.json` files into `dist/` before zipping while excluding `template.json` and `metadata.json`.
- Use `utils.t()`, `utils.tr()`, `loc()`, `itm()`, `char()`, etc. for localized text.

## 8. Defensive Coding Checklist

- [ ] All `window.modAPI` access uses optional chaining
- [ ] Top-level module evaluation is safe under `afnm-extract-translations` (Node, no `MOD_METADATA`)
- [ ] Duplicate installation guard prevents re-initialization (`window.__afnmModInstalled`)
- [ ] Default flag values are initialized on startup and namespaced by mod name
- [ ] Debug API is exposed on `window.__afnmModDebug`
- [ ] Pure logic has unit tests runnable via `bun test`
- [ ] `TMPDIR="$HOME/.local/tmp" bun run release:validate` passes cleanly
