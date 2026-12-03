---
name: frontend-mod-ui
description: Design guidance for building mod UIs that integrate with AFNM's visual style using GameDialog, GameButton, BackgroundImage, overrideInventory, and other game-provided components. Activate when creating mod settings panels, custom screens, tabs, injected UI, or persistent overlays.
---

# Skill: Frontend Mod UI Design

Design guidance for building mod UIs that integrate cleanly with AFNM's visual style and React 19 / MUI 9 runtime.

## When to Activate

- Creating a mod settings panel with `registerOptionsUI`
- Building a custom screen (`addScreen`) or built-in dialog tab (`addTab`)
- Overriding the Spatial Ring (`modAPI.ui.overrideInventory`) or item actions (`hooks.onItemAction`)
- Injecting UI with `injectUI` or mounting a persistent overlay

## Design Principles

### Match the game's visual language

AFNM exposes styled components on both `window.modAPI.components` and screen/options `api.components`:
- `GameDialog` (content containers; `sm`, `md`, `lg` widths)
- `GameButton` (`keybinding`, `fancyBorder` props) and `GameIconButton`
- `BackgroundImage` (screen backgrounds with particle effects)
- `PlayerComponent` (player character display)
- `GameTooltip`, `GameTooltipBox`, `TooltipLine` (hover tooltips)
- `ItemComponent`, `InventoryActions`, `VirtualInventoryGrid`, `GameFlowBinding`
- `tooltips.*` and `recipes.*` (built-in item/technique/recipe components)

### Runtime React & JSX

`react`, `react-dom`, `react-dom/client`, `@mui/material`, and `@mui/icons-material` are externalized to the game's globals in `webpack.config.js` (Emotion is not externalized).
- In `.ts` files (such as `src/modContent/index.ts`), use `window.React.createElement` (guarded as shown in the template).
- In `.tsx` files, standard JSX works directly against the externalized `React` runtime.

### Choose the right surface

1. **Settings (`registerOptionsUI`)**: Store cross-save settings in numeric global flags (`setGlobalFlag`); use `api.components.GameButton`.
2. **Built-in dialog tabs (`actions.addTab`)**: Add a tab to `journal`, `techniques`, `inventory`, or `options` using `screenAPI.useSelector`.
3. **Inventory overrides (`modAPI.ui.overrideInventory` & `hooks.onItemAction`)**: Prefer these over DOM scraping/injection for Spatial Ring customizations. Use `api.useItemActions(item)` + `InventoryActions` / `VirtualInventoryGrid` / `GameFlowBinding` to preserve native follow-up dialogs.
4. **Full screens (`actions.addScreen`)**: Wrap with `BackgroundImage` + `GameDialog` (`onClose={() => api.actions.setScreen('location')}`) + `PlayerComponent` unless custom-rendering the player.
5. **Contextual injection (`injectUI`)**: Verify DOM selectors and slot names against the live client (`'combat-victory'`, `'combat-topBarPlayerInfo'`, `'crafting-craftingScreen'`, etc.).
6. **Persistent overlay (`document.body`)**: Only when the UI must survive screen transitions; use `position: fixed`, high `z-index`, `pointer-events: auto`, and a minimize/dismiss control.

### Tooltips, toasts, keybindings & theming

- Render formatted game tooltips with `GameTooltip` / `GameTooltipBox` / `TooltipLine` and `api.utils.parseTooltipLine(tooltip)`.
- Show transient feedback with `window.modAPI?.utils?.showToast?.(msg, 2000, 'success')`.
- Register hotkeys via `actions.registerKeybinding()` and handle them in screens with `api.useKeybinding(priority, bindings)`.
- Guard save-scoped UI with `window.modAPI?.utils?.getHasSaveLoaded?.()`.
- Custom styling/fonts: `actions.addThemeOverride`, `actions.addCustomFont`, `actions.setCustomFontFamily`, `actions.addAvatarShader`.
