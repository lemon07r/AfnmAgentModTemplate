---
name: workshop-publishing
description: Upload mods to Steam Workshop and manage the release lifecycle. Activate when publishing or updating a mod on Steam Workshop, preparing a release, or setting up Workshop publishing for the first time.
---

# Skill: Workshop Publishing

Upload mods to Steam Workshop and manage the release lifecycle.

## When to Activate

- Publishing or updating a mod on Steam Workshop
- Preparing a release
- Setting up Workshop publishing for the first time

## Prerequisites

- Sibling `../ModUploader-AFNM` repo exists (run `bun run setup` if missing).
- Steam is running locally.
- `package.json` has valid `afnmWorkshop` fields (`title`, `tags`, `visibility`, `previewImagePath`).

## First-Time Setup

1. Edit `DESCRIPTION.md` at the repo root (canonical Markdown source, auto-converted to BBCode for Steam Workshop).
2. Configure `afnmWorkshop` in `package.json` (`workshopId: ""`, `title`, `tags`, `visibility: "private"`, `previewImagePath`).
3. Create the Workshop item:
   ```bash
   bun run workshop:upload -- --change-note "v0.1.0 - Initial release" --allow-create
   ```
4. Save the returned Workshop ID into `package.json#afnmWorkshop.workshopId`.

## Description Resolution

`scripts/workshop-upload.ts` resolves the Workshop description in order:
1. `--description` CLI flag (passed as-is)
2. `DESCRIPTION.md` at repo root (converted Markdown -> BBCode)
3. `package.json#afnmWorkshop.description` (legacy fallback, prints warning)
4. Omitted

## Release Order

1. Finish code, tests, and docs; update `DESCRIPTION.md` if public copy changed.
2. Run `TMPDIR="$HOME/.local/tmp" bun run release:validate`.
3. Upload to Workshop: `bun run workshop:upload -- --change-note "vX.Y.Z - What changed"`.
4. Commit and push to `main`.
5. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z` (triggers `.github/workflows/release.yml` using `DESCRIPTION.md` as the release body).

## Releasing The Template Itself

Only for `lemon07r/AfnmAgentModTemplate`. It has no Workshop item, and its `package.json` keeps the starter name and version. Push a `template-X.Y.Z` tag named after the supported AFNM version (add `-N` for later revisions). `.github/workflows/template-release.yml` validates the scaffold and publishes the source archive.

## Rules

- Always upload to Workshop BEFORE pushing the `v*` git tag (GitHub Actions only builds the GitHub Release).
- Only absolute `https://...` image URLs in `DESCRIPTION.md` become `[img]` tags in BBCode; local/relative paths strip to alt text.
- Valid `--visibility` values: `public`, `friends`, `private`, `unlisted`.
