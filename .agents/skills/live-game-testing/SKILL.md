---
name: live-game-testing
description: Safe workflow for testing mods in the actual AFNM game client without Steam relaunch loops, including optional CDP automation via agent-browser. Activate when the runtime oracle is insufficient and you need visual or UI verification of mod behavior.
---

# Live Game Testing

Safe workflow for testing mods in the installed AFNM Electron client without Steam relaunch loops.

## When to Activate

- The runtime oracle is insufficient (visual, layout, or DOM selector verification needed)
- Testing UI overlays, custom screens, `overrideInventory`, or `injectUI` slots
- Capturing screenshots of mod UI for Workshop previews

## Workflow

### 1. Build and stage the mod zip

```bash
bun run build
# Linux:
cp builds/*.zip "$HOME/.local/share/Steam/steamapps/common/Ascend From Nine Mountains/mods/"
# Windows (PowerShell):
# Copy-Item builds\*.zip "C:\Program Files (x86)\Steam\steamapps\common\Ascend From Nine Mountains\mods\"
```

### 2. Create the `disable_steam` sentinel

```bash
# Linux:
touch "$HOME/.local/share/Steam/steamapps/common/Ascend From Nine Mountains/disable_steam"
# Windows (PowerShell):
# New-Item "C:\Program Files (x86)\Steam\steamapps\common\Ascend From Nine Mountains\disable_steam" -ItemType File
```

### 3. Launch the game directly from its install directory (NOT through Steam)

```bash
# Linux (run from the game directory so settings.json is not written to your repo):
cd "$HOME/.local/share/Steam/steamapps/common/Ascend From Nine Mountains" && ./launch-native.sh --remote-debugging-port=9222
```

On Windows, launch `"Ascend From Nine Mountains.exe" --remote-debugging-port=9222` from the game directory.

### 4. Inspect / Automate via DevTools or `agent-browser` (Optional)

- **Manual DevTools**: Open `chrome://inspect` in Chromium/Chrome.
- **Automated CDP (`agent-browser`)** — optional CLI (`bun add -g agent-browser`), not a project dependency:

```bash
agent-browser connect 9222
agent-browser snapshot -i
agent-browser eval "JSON.stringify(window.__afnmModDebug)"
agent-browser eval "JSON.stringify(window.__afnmModDebug?.['<mod-name>']?.getConfig())"
agent-browser screenshot "$HOME/.local/tmp/afnm-smoke.png"
```

### 5. Clean up — CRITICAL

```bash
rm -f "$HOME/.local/share/Steam/steamapps/common/Ascend From Nine Mountains/disable_steam"
```

## Gotchas

1. **Leaving `disable_steam` behind breaks Workshop mods** for normal Steam launches. Always remove it immediately after testing, even if a run crashes.
2. **Never launch the game with CWD = your mod repo** — the client writes `./settings.json` relative to CWD.
3. **Recopy the zip and restart** after every rebuild; AFNM reads mod zips at startup.
4. **Mod Manager requires CONTINUE** before loading a save so mod enable/disable state is applied.
5. **Prefer `runtime:oracle` / `runtime:grep`** for API checks; reserve live launches for UI/visual verification.
