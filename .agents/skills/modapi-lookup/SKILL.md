---
name: modapi-lookup
description: Reference for AFNM ModAPI hooks, actions, UI overrides, and utilities. Activate when writing hook registrations, using content registration functions, accessing game data, or implementing registerOptionsUI, injectUI, overrideInventory, addTab, or addScreen.
---

# Skill: ModAPI Lookup

Consult `docs/reference/MODAPI_QUICK_REFERENCE.md` and `node_modules/afnm-types/dist/mod.d.ts` before guessing signatures.

## When to Activate

- Writing or modifying hook registrations (`window.modAPI.hooks.*`)
- Using content/UI registration (`window.modAPI.actions.*`, `window.modAPI.ui.*`)
- Using utility or combat-simulation helpers (`window.modAPI.utils.*`, `window.modAPI.combat.*`)
- Accessing game data collections (`window.modAPI.gameData.*`)
- Implementing `registerOptionsUI`, `injectUI`, `overrideInventory`, `addTab`, or `addScreen`

## Verification Workflow

1. Check `docs/reference/MODAPI_QUICK_REFERENCE.md` for the cheat sheet and hook classification.
2. Check `docs/reference/AFNM_MODDING.md` for the ModAPI-first fallback ladder and known API gaps.
3. Inspect the exact TypeScript signature in `node_modules/afnm-types/dist/mod.d.ts` (upstream JSDoc `@example` blocks can occasionally lag behind the actual `.d.ts` types).
4. If an API is new or behaves unexpectedly, verify it in the shipped bundle with `bun run runtime:grep -- "<symbol>"`.
5. For upstream content examples, see <https://lyeeedar.github.io/AfnmExampleMod/>.

## Key Decision Points (AFNM 0.7.23)

- **Always use optional chaining** on `window.modAPI` access (see `typescript-afnm`).
- **Inventory customization**: prefer `modAPI.ui.overrideInventory` (replaces Spatial Ring contents while keeping dialog controls + error-boundary fallback) and `modAPI.hooks.onItemAction(kind, interceptor)` over brittle DOM injection.
- **Built-in dialog tabs**: use `actions.addTab(slot, config)` for journal, techniques, inventory, or options before building custom screens.
- **Physical stats**: use `utils.getPhysicalStatValue(effect, stats, forged?)` with `gameData.physicalStats` / `gameData.forgedStats`; legacy helpers (`eyesToCritChance`, `dantianToMaxBarrier`, `getResistance`, `getItemEffectiveness`) were removed in 0.7.20.
- **Headless combat simulation**: `utils.initCombat`, `beginRound`, `advanceRound`, `advanceRoundBurst`, `cloneCombatState`, `withAssessmentObserver` let advisors/simulators run exact combat math without mutating live Redux state.
- **Reducer hooks (`onReduxAction`, `onReduxActionPayload`)**: high-risk because they run inside the Redux reducer path; prefer `subscribe()` for observation.
- **Context split**: `showToast`, `makeSave`, `loadSave`, `listSaves`, `getHasSaveLoaded` live on `window.modAPI.utils`; `useItemActions`, `setModData`, `startEvent`, `executeCraftingTechnique`, `previewCraftingTechnique`, `useGameSettings` live on screen/options `ModReduxAPI` (`api`).
