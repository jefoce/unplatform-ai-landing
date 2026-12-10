# App diff at d59e58a9

Old pin `24deb5a5`, new pin `d59e58a9` on branch `0.6.0` (2026-12-10T03:51:47+02:00). The 0.6.0 tip is `d59e58a9`, one commit past the `9f05d725` that stood 624 commits after the old pin when this item started. `pnpm sync:app` pinned the tip: 165 files, 13 added, 32 changed modules plus the README, 0 removed. `src/app-snapshot/SOURCE` records branch `0.6.0`, commit `d59e58a9`. `tokens.css` and `glass.css` were regenerated from the new theme (fg-2 and fg-3 contrast, the glass and solid colour values).

Verdict: **Kept** means the landing keeps the vendored text and needs no edit. **Adapted** means landing code or a scene was changed to follow it. **Replaced** means the app replaced the old API and the landing now uses the new one. **No landing effect** means no landing element or code path surfaces the change.

| File | Diff | Verdict | Reason |
|---|---:|---|---|
| `README.md` | +53 -129 | Adapted | Errors FAQ is now a bullet list under `If something goes wrong`. `faq-tables.ts` and `check-faq.ts` parse it, 5 rows. Tool and model copy refreshed. |
| `src/core/constants.ts` | +22 -7 | No landing effect | `window.ts` uses the unchanged `DOCKED_PANEL_*` values. New timing caps and `CLEAN_UP_MAX_SIZE` stay in the app. |
| `src/core/feed/grid-item.ts` | +24 -0 | No landing effect | Adds `ToolItemView` and `toolRunId` card metadata. No landing scene renders tool cards. |
| `src/core/mask/areas.ts` | +7 -0 | No landing effect | New `MaskDocValueSchema` validates stored masks. The landing has no mask persistence. |
| `src/core/media/drag-payload.ts` | +1 -0 | No landing effect | Optional `versionId` on a drag payload. The landing does not parse drag payloads. |
| `src/core/media/media-kinds.ts` | +10 -6 | Replaced | `KIND_PLURAL` is gone. `window.ts` builds limits with `plural()` and a local `kindCount`. `canCarryAlpha` is new and unused here. |
| `src/core/models/builtin-models-extra.ts` | +74 -0 | Kept | The pack list is split out and spread back into `BUILTIN_MODELS`, which `window.ts` reads. |
| `src/core/models/builtin-models.ts` | +47 -85 | Kept | Names, SPDX license case and the GFPGAN notice arrive through `BUILTIN_MODELS`; the landing picks them up at build. |
| `src/core/models/model-constants.ts` | +88 -0 | Kept | Roles, tiers and license types move here; `model-types` re-exports them to the presets the landing reads. |
| `src/core/models/model-names.ts` | +31 -0 | No landing effect | Name and tier lookups. The landing reads `name` straight off `BUILTIN_MODELS`. |
| `src/core/models/model-schema.ts` | +13 -3 | Kept | `name` is required and `licenseNotice` optional on the packs the landing reads. |
| `src/core/models/model-types.ts` | +22 -60 | Kept | Types move to `model-constants`, adds `modelTierLabel` and the `outdated` install state; landing presets import the types. |
| `src/core/presets/image/types.ts` | +6 -0 | No landing effect | Optional `maskTools` capability. Landing presets do not set or read it. |
| `src/core/pricing/format.ts` | +64 -0 | Kept | Sub-cent prices keep three significant digits and add `formatPrice`/`formatPriceEstimate`. `window.ts` still calls `formatUsd` and picks up the rounding. |
| `src/core/pricing/formulas.ts` | +11 -5 | No landing effect | `perRunCost` returns null instead of 0. The landing quotes through `quote.ts`. |
| `src/core/pricing/quote.ts` | +11 -2 | Kept | Optional `inputImages`. `window.ts` passes the reference list unchanged. |
| `src/core/progress.ts` | +26 -10 | No landing effect | `etaSecondsOf` and the ring-phase refactor feed live app status. The landing renders static chips. |
| `src/core/protocol/upai-masks.ts` | +15 -0 | No landing effect | Mask capability tools and `mask_tools.v1`. No landing protocol use. |
| `src/core/schemas/generation-record.ts` | +5 -3 | No landing effect | `local` price source, nullable estimates and tool meta. No landing scene reads records. |
| `src/core/schemas/image-record.ts` | +22 -3 | No landing effect | `maskDoc`, nullable estimate and `isImageActiveStatus`. No landing element reads records. |
| `src/core/schemas/tool-item-meta.ts` | +22 -0 | No landing effect | Schema for finished tool metadata. Not rendered. |
| `src/core/text.ts` | +13 -1 | Replaced | Adds `plural()`. `window.ts` now builds `referenceLimitLabel` with it plus `kindCount`. |
| `src/core/tools/blur-background.ts` | +8 -0 | No landing effect | Adds `BlurPreviewResponse`. The landing blur scene uses flow copy. |
| `src/core/tools/clean-up.ts` | +1 -3 | No landing effect | The request carries `maskId`. The landing clean-up scene uses copy. |
| `src/core/tools/restore.ts` | +68 -0 | No landing effect | Restore labels, dialog titles and checksum text. The landing restore scene uses flow copy. |
| `src/core/tools/smooth-motion.ts` | +0 -0 | Kept | Newly vendored, identical to the old pin. The new `tool-catalog.ts` imports it. |
| `src/core/tools/tool-catalog.ts` | +17 -2 | Kept | `toolRunLabel` and `isVideoToolRole`. The landing tool menu renders labels from the catalog at build. |
| `src/core/tools/tool-inputs.ts` | +78 -32 | No landing effect | Strict per-role input schemas. The landing does not validate tool inputs. |
| `src/core/tools/tool-settings.ts` | +237 -0 | No landing effect | Tool card chips and engine lines. The landing renders static tool cards. |
| `src/core/tools/tool-types.ts` | +107 -11 | No landing effect | Cancel reasons, wait bounds and model helpers. No landing element reads them. |
| `src/core/types.ts` | +7 -0 | No landing effect | `isGenerationActiveStatus` helper. The landing status copy is static. |
| `src/features/generator/generate/GenerateButton.tsx` | +17 -6 | Kept | `isBlocked` and tone changes render through the landing button; `check:classes` still matches. |
| `src/features/generator/generate/generate-button-content.tsx` | +18 -13 | Kept | Approximate price and `disabled` tone; rendered through GenerateButton with no scene edit. |
| `src/features/history/status/status-tone.ts` | +2 -2 | Kept | Uses `isGenerationActiveStatus`. The landing StatusPill renders unchanged. |
| `src/features/image-generator/LiquidGenerate.tsx` | +105 -103 | Adapted | Props and the blend layer are gone. `src/scripts/liquid.ts` and the ImagePromptBar scene follow the new shape. |
| `src/features/image-generator/liquid-shape.ts` | +68 -30 | Replaced | `ShapeParams` (`panelWidth`, `buttonRight`, radii, `inset`), named radii and `bounds` replace the old fields. `src/scripts/liquid.ts` was rewritten to the new API. |
| `src/features/media-picker/tiles/MediaTile.tsx` | +7 -1 | No landing effect | Passes `hasAlpha` to the preview. The landing picker uses badges, not this tile. |
| `src/features/media-picker/tiles/MediaTilePreview.tsx` | +26 -10 | No landing effect | Wraps alpha images in AlphaChecker. Not rendered by the landing. |
| `src/lib/format.ts` | +27 -2 | No landing effect | `formatEtaShort` and byte rounding. The landing formats prices, not ETAs or byte sizes. |
| `src/ui/AlphaChecker.tsx` | +5 -2 | No landing effect | New `as` prop. Not rendered by the landing. |
| `src/ui/Button.tsx` | +2 -2 | Kept | Base class drops `select-none`; the rendered button classes still pass `check:classes`. |
| `src/ui/Slider.tsx` | +1 -1 | No landing effect | Drops `select-none`. The landing does not import Slider. |
| `src/ui/Spinner.tsx` | +1 -0 | Kept | New `disabled` tone; the landing spinner renders unchanged. |
| `src/ui/Tooltip.tsx` | +11 -2 | No landing effect | `canAvoidCollisions` and the removed `linux:bg-page-2`. The landing does not import Tooltip. |
| `src/ui/accent-button.ts` | +2 -2 | Kept | The disabled surface adds `relative`; the rendered accent buttons still pass `check:classes`. |
| `src/ui/menu-surface.ts` | +1 -1 | No landing effect | Drops `linux:bg-page-2`. The landing does not import it. |

## Scene fixes

Every one of the 40 class failures was a stale `data-src` line or a changed class token. No scene element was added or removed.

- `MaskEditor.astro`: stage, row, body and layer pointers moved to 173-175, 182, 185, 203.
- `CleanUp.astro`: footer drops `justify-between` and points at 26; actions add `shrink-0` and point at 38.
- `MaskFooter.astro`: actions drop `justify-between`, add `shrink-0`, point at 29 and 34.
- `MaskToolbar.astro`: invert, clear and both clear groups point at 49, 61, 74, 76.
- `VideoDetails.astro`: DetailsPanel root, header, model and price point at 249-262; the prompt adds `cursor-text` and `select-text`; VersionList points at 166-168; EditStripOpenButton at 61-67.
- `VideoPrompt.astro`: PromptField card, scroll box, label, footer and actions point at 167-179.
- `VideoReferences.astro`: ReferencesGrid points at 66; FrameSlotCard root, inner, retry image, centre content, icon, label and optional badge point at 45-103.
- `VideoRow.astro` and `VideoRunningRow.astro`: HistoryRowMedia points at 74 and drops the stale `select-none`.
- `VideoToolbar.astro`: JobRow title and meta point at 84 and 85.
- `ImagePromptBar.astro`: GenerateImagePromptBar points at 173 and 178; ImagePromptControls at 81-106.
- `SelectionBar.astro`: SelectionToolbar points at 52 and 66; SelectionToolbarActions spans and buttons at 113-114 and 143-144.
- `VersionPopover.astro`: ReferenceVersionPreview points at 43; ReferenceVersionRow at 68 and 73.

## Source mirrors

The 64 raw copies under `src/app-snapshot/sources/` were refreshed or added from the new pin (3 selection and 5 image-prompt/tool-bar mirrors are new for their items). They feed `check:classes` and `check-source`, they are not rendered.

```
features/generator/frames/FrameSlot.tsx.txt
features/generator/frames/FrameSlotCard.tsx.txt
features/generator/generate/GenerateButton.tsx.txt
features/generator/panel/GeneratorPanel.tsx.txt
features/generator/prompt/ClearDraftButton.tsx.txt
features/generator/prompt/PromptField.tsx.txt
features/generator/references/ReferencesGrid.tsx.txt
features/history/details/DetailsPanel.tsx.txt
features/history/details/DetailsPrompt.tsx.txt
features/history/details/EditStripList.tsx.txt
features/history/details/EditStripOpenButton.tsx.txt
features/history/details/EditStripRow.tsx.txt
features/history/details/VersionList.tsx.txt
features/history/list/FeedSection.tsx.txt
features/history/list/HistoryRowMedia.tsx.txt
features/history/list/JobRow.tsx.txt
features/history/selection/SelectionToolbar.tsx.txt
features/history/selection/SelectionToolbarActions.tsx.txt
features/history/status/status-tone.ts.txt
features/image-generator/GenerateImagePromptBar.tsx.txt
features/image-generator/ImageCountStepper.tsx.txt
features/image-generator/ImagePromptControls.tsx.txt
features/image-generator/ImageReferences.tsx.txt
features/media-picker/picker/PickerBody.tsx.txt
features/media-picker/references/ReferenceVersionColumn.tsx.txt
features/media-picker/references/ReferenceVersionPreview.tsx.txt
features/media-picker/references/ReferenceVersionRow.tsx.txt
features/media-picker/tiles/MediaTile.tsx.txt
features/preview/MediaPreviewModal.tsx.txt
features/preview/PreviewBody.tsx.txt
features/settings/EndpointRow.tsx.txt
features/settings/EngineSection.tsx.txt
features/settings/SettingsModal.tsx.txt
features/studio/Studio.tsx.txt
features/tools/clean-up/clean-up-actions.tsx.txt
features/tools/clean-up/clean-up-body.tsx.txt
features/tools/clean-up/clean-up-footer.tsx.txt
features/tools/clean-up/clean-up-stage.tsx.txt
features/tools/mask/edit-stage.tsx.txt
features/tools/mask/mask-edit-actions.tsx.txt
features/tools/mask/mask-edit-body.tsx.txt
features/tools/mask/mask-edit-footer.tsx.txt
features/tools/mask/mask-edit-stage.tsx.txt
features/tools/mask/mask-tool-buttons.tsx.txt
features/tools/mask/mask-toolbar.tsx.txt
features/tools/mask/use-mask-editor.ts.txt
features/tools/model-option-row.tsx.txt
features/tools/model-option.tsx.txt
features/tools/panels/use-smooth-panel.ts.txt
features/tools/restore-row.tsx.txt
features/tools/restore-rows.tsx.txt
features/tools/tool-menu-items.tsx.txt
features/tools/tool-panel-footer.tsx.txt
ui/Modal.tsx.txt
ui/Slider.tsx.txt
```

## Landing code touched outside the snapshot

- `src/data/flows/window.ts`: `KIND_PLURAL` was removed. `referenceLimitLabel` now uses `plural` from `@/core/text` and a local `kindCount` that keeps audio uncountable.
- `src/lib/faq-tables.ts`: the errors FAQ is parsed from the bullet list under `If something goes wrong`, two columns from each bullet.
- `src/scripts/check-faq.ts`: the same bullet parsing, so the checker still compares the built FAQ with the README.
- `src/scripts/liquid.ts`: the tour liquid geometry now uses the new `ShapeParams`, `paths.bounds` and `RIM_INSET`, matching `LiquidGenerate.tsx`.
- `scripts/sync-app.mjs`: the branch is read with `git rev-parse --abbrev-ref HEAD` and the run fails on `HEAD`. `SOURCE` and the audit never write `detached`.
- `docs/sync-audit.md`: regenerated by the sync.
