# App diff at 932766c3

Old pin `ae5ef239`, new pin `932766c3`. One row for every changed app file the landing vendors or mirrors (the data-src files, `EXTRA_MODULES` and `SOURCE_ONLY`). Diff stat is `git diff --numstat ae5ef239..932766c3`.

Verdict: **updated** means the landing element now carries what the app shows at the pin. **not shown** means no landing element adopts this change, with the reason.

| File | Diff | Verdict | Reason |
|---|---:|---|---|
| `src/core/tools/smooth-motion-rules.ts` | +2 -4 | not shown | no scene element points at this file |
| `src/features/generator/credits/CreditsBadge.tsx` | +9 -4 | updated | balance button now uses rounded-control glass-control from the pin |
| `src/features/generator/generate/GenerateButton.tsx` | +129 -145 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/generator/model/ModelBadge.tsx` | +12 -3 | not shown | no scene element points at this file |
| `src/features/generator/model/ModelPickerTrigger.tsx` | +28 -14 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/generator/options/AspectRatioPopover.tsx` | +6 -15 | updated | trigger data-src moved to the SettingsTrigger block |
| `src/features/generator/options/DurationPopover.tsx` | +6 -10 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/generator/options/ResolutionPopover.tsx` | +13 -21 | updated | trigger data-src moved to the SettingsTrigger block |
| `src/features/generator/panel/GeneratorPanel.tsx` | +71 -8 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/generator/panel/ModeTabs.tsx` | +3 -3 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/generator/panel/PanelHeader.tsx` | +5 -3 | updated | header and settings button data-src moved, rounded-control glass-control adopted |
| `src/features/generator/panel/SettingsRow.tsx` | +1 -1 | updated | settings row is flex-wrap justify-end |
| `src/features/generator/prompt/ClearDraftButton.tsx` | +1 -1 | updated | clear button is rounded-control with hover tokens |
| `src/features/generator/prompt/PromptField.tsx` | +6 -3 | updated | prompt card is concentric and the footer is rounded-b-[inherit] |
| `src/features/generator/references/AddReferenceTile.tsx` | +1 -1 | updated | add tile is concentric |
| `src/features/generator/references/MaskReferenceCard.tsx` | +3 -3 | not shown | no scene element points at this file |
| `src/features/generator/references/ReferenceThumb.tsx` | +8 -2 | updated | thumb is rounded-control |
| `src/features/generator/references/ReferenceThumbBody.tsx` | +3 -3 | updated | thumb overlay is bg-scrim/40 |
| `src/features/generator/references/ReferencesGrid.tsx` | +53 -36 | updated | grid is min-h-36 concentric glass-control p-4 |
| `src/features/generator/references/SortableReference.tsx` | +158 -9 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/history/details/DetailsActionButtons.tsx` | +2 -2 | updated | icon buttons are rounded-control |
| `src/features/history/details/DetailsActions.tsx` | +4 -4 | updated | reuse and more controls are rounded-chip and rounded-control |
| `src/features/history/details/DetailsPanel.tsx` | +91 -96 | updated | panel and header data-src moved, cost chip is rounded-control |
| `src/features/history/details/DetailsPrompt.tsx` | +7 -4 | updated | copy button is rounded-chip, prompt box is max-h-32 and data-src moved |
| `src/features/history/details/DetailsSettings.tsx` | +2 -2 | updated | settings row is justify-end, setting chip is rounded-control |
| `src/features/history/details/InputThumb.tsx` | +4 -4 | updated | thumb is rounded-control and the overlay is bg-scrim |
| `src/features/history/details/PromptSlot.tsx` | +4 -2 | updated | prompt chips are rounded-chip |
| `src/features/history/filters/FilterPopover.tsx` | +8 -8 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/history/list/FeedSection.tsx` | +54 -35 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/history/list/HistoryList.tsx` | +134 -5 | updated | list is relative with absolute rows at the measured pitch |
| `src/features/history/list/HistoryRow.tsx` | +61 -9 | updated | row root and details wrapper data-src moved, details wrapper is flex |
| `src/features/history/list/HistoryRowMedia.tsx` | +43 -9 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/history/list/HistoryToolbar.tsx` | +21 -13 | updated | history pill is rounded-control without glass |
| `src/features/history/list/MasonryGrid.tsx` | +11 -7 | not shown | no scene element points at this file |
| `src/features/history/list/ViewToggle.tsx` | +21 -58 | updated | view toggle is drawn by SegmentedControl at the pin |
| `src/features/history/list/ZoomSlider.tsx` | +4 -1 | not shown | no scene element points at this file |
| `src/features/history/list/tile-radius.ts` | +2 -2 | not shown | no scene element points at this file |
| `src/features/history/selection/SelectionToolbar.tsx` | +1 -1 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/history/status/PendingEffect.tsx` | +17 -2 | not shown | no scene element points at this file |
| `src/features/history/status/StatusPill.tsx` | +14 -3 | not shown | no scene element points at this file |
| `src/features/image-generator/ImageCountStepper.tsx` | +5 -2 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/image-generator/ImagePromptBar.tsx` | +8 -270 | not shown | no scene element points at this file |
| `src/features/image-generator/ImagePromptControls.tsx` | +36 -21 | not shown | no scene element points at this file |
| `src/features/image-generator/ImageReferenceItem.tsx` | +10 -0 | not shown | no scene element points at this file |
| `src/features/image-generator/ImageReferences.tsx` | +17 -30 | not shown | no scene element points at this file |
| `src/features/media-picker/picker/PickerBody.tsx` | +7 -1 | not shown | no scene element points at this file |
| `src/features/media-picker/picker/PickerTabs.tsx` | +13 -10 | not shown | no scene element points at this file |
| `src/features/media-picker/tiles/MediaTile.tsx` | +6 -10 | not shown | no scene element points at this file |
| `src/features/media-picker/tiles/MediaTileBadges.tsx` | +1 -1 | not shown | no scene element points at this file |
| `src/features/media-picker/tiles/MediaTileControls.tsx` | +1 -1 | not shown | no scene element points at this file |
| `src/features/media-picker/tiles/MediaTilePreview.tsx` | +6 -4 | not shown | no scene element points at this file |
| `src/features/media-picker/tiles/tile-classes.ts` | +22 -8 | not shown | no scene element points at this file |
| `src/features/media-picker/uploads/UploadTile.tsx` | +3 -3 | updated | upload circle is bg-surface-2 |
| `src/features/media-picker/uploads/UploadsGrid.tsx` | +3 -1 | not shown | no scene element points at this file |
| `src/features/player/LazyVideoPlayButton.tsx` | +1 -1 | updated | play button uses border-line-strong, text-fg and bg-scrim |
| `src/features/preview/MediaPreviewModal.tsx` | +36 -8 | updated | backdrop is bg-scrim/80 |
| `src/features/preview/PreviewAudio.tsx` | +2 -2 | not shown | no scene element points at this file |
| `src/features/preview/PreviewAudioWave.tsx` | +1 -1 | not shown | no scene element points at this file |
| `src/features/preview/PreviewBody.tsx` | +6 -2 | not shown | no scene element points at this file |
| `src/features/preview/PreviewHeader.tsx` | +2 -2 | updated | kind badge is rounded-chip bg-scrim/40 |
| `src/features/preview/StageImage.tsx` | +154 -0 | not shown | no scene element points at this file |
| `src/features/shared/references/ReferenceTileList.tsx` | +10 -42 | not shown | shown, but the diff is outside the class and ring pass |
| `src/features/studio/Studio.tsx` | +20 -18 | updated | panel sets --inset and --r-outer for concentric |
| `src/features/tools/blur-focus-row.tsx` | +72 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/blur-panel.tsx` | +31 -5 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/clean-up/clean-up-actions.tsx` | +97 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/clean-up/clean-up-body.tsx` | +47 -53 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/clean-up/clean-up-engine-picker.tsx` | +4 -2 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/clean-up/clean-up-footer.tsx` | +11 -11 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/clean-up/clean-up-stage.tsx` | +67 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/edit-stage.tsx` | +28 -12 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-edit-actions.tsx` | +1 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-edit-body.tsx` | +76 -38 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-edit-footer.tsx` | +1 -2 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-edit-stage.tsx` | +3 -1 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-tool-buttons.tsx` | +6 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/mask-toolbar.tsx` | +2 -4 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/mask/use-mask-editor.ts` | +8 -8 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/model-option-row.tsx` | +1 -1 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/model-option.tsx` | +1 -12 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/model-select.tsx` | +16 -19 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/option-row.tsx` | +4 -4 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/panels/use-blur-panel.ts` | +30 -51 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/panels/use-restore-panel.ts` | +3 -2 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/panels/use-smooth-panel.ts` | +7 -2 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/restore-panel.tsx` | +51 -49 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/restore-rows.tsx` | +6 -6 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/smooth-mode-row.tsx` | +13 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/smooth-mode-rows.tsx` | +50 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/smooth-panel.tsx` | +36 -45 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/tool-panel-footer.tsx` | +172 -73 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/tools-menu-item.tsx` | +3 -1 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/tools/tools-menu-row.tsx` | +1 -0 | not shown | tool panel data or markup, no scene element renders this state |
| `src/features/workspace/IslandTabs.tsx` | +74 -0 | updated | image island settings button and focus-visible classes adopted |
| `src/features/workspace/WorkspaceIsland.tsx` | +21 -64 | not shown | no scene element points at this file |
| `src/ui/Button.tsx` | +10 -8 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/Chip.tsx` | +4 -5 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/EndpointBadge.tsx` | +1 -1 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/Modal.tsx` | +4 -1 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/SegmentedControl.tsx` | +74 -0 | updated | segmented control markup replaces the old ViewToggle markup |
| `src/ui/Slider.tsx` | +11 -1 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/Tooltip.tsx` | +4 -2 | not shown | shared primitive changed below the markup a scene renders |
| `src/ui/accent-button.ts` | +2 -1 | not shown | shared primitive changed below the markup a scene renders |

Totals: 103 changed files, 29 updated, 74 not shown.
