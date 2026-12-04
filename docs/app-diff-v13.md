# App diff at 24deb5a5

Old pin `20ee806d`, new pin `24deb5a5` on branch `0.6.0` (2026-12-03T22:23:52+02:00). One row for every file changed under `src/` since the old pin, from `git diff --numstat 20ee806d..24deb5a5 -- src`. 165 files: 24 vendored modules, 15 raw source mirrors, 79 server files. The review counted 159 files at `4952080bf`; the two commits after it touch only `src/server/` and add 6 rows, none vendored.

Verdict: **updated** means the snapshot text carries the change (the scene rebuild is still pending). **not shown** means no landing element adopts this change, with the reason.

| File | Diff | Verdict | Reason |
|---|---:|---|---|
| `src/app/api/health/route.ts` | +2 -0 | not shown | app shell, not vendored |
| `src/app/globals.css` | +8 -11 | not shown | theme source, tokens.css and glass.css regenerated from it |
| `src/core/api/image.ts` | +2 -1 | not shown | not vendored, no landing scene adopts it |
| `src/core/constants.ts` | +13 -5 | updated | adds VIDEO_FRAME_WINDOW and TOOL_MEMORY_BUDGET_BYTES, one-line fastTiming |
| `src/core/presets/common/options.ts` | +21 -1 | updated | adds imageComplexityOptions and the complexity labels |
| `src/core/presets/image/flux/family.ts` | +2 -0 | updated | adds maskTransport guide |
| `src/core/presets/image/gemini/family.ts` | +2 -0 | updated | adds maskTransport guide |
| `src/core/presets/image/index.ts` | +4 -0 | updated | registers the two 2.6 presets |
| `src/core/presets/image/openai/family.ts` | +2 -0 | updated | adds maskTransport guide |
| `src/core/presets/image/openai/gpt-image-2.5-flare.ts` | +2 -0 | updated | marks deprecated, replacedBy gpt-image-2.6-flare |
| `src/core/presets/image/openai/gpt-image-2.5-sunburst.ts` | +2 -0 | updated | marks deprecated, replacedBy gpt-image-2.6-sunburst |
| `src/core/presets/image/openai/gpt-image-2.6-flare.ts` | +33 -0 | updated | new GPT Image 2.6 Flare preset |
| `src/core/presets/image/openai/gpt-image-2.6-sunburst.ts` | +33 -0 | updated | new GPT Image 2.6 Sunburst preset |
| `src/core/presets/image/seedream/family.ts` | +2 -0 | updated | adds maskTransport guide |
| `src/core/presets/image/types.ts` | +19 -0 | updated | adds complexity, deprecated and replacedBy to ImagePreset |
| `src/core/presets/model-successors.ts` | +298 -0 | not shown | not vendored, no landing scene adopts it |
| `src/core/presets/reuse-notice.ts` | +58 -0 | not shown | not vendored, no landing scene adopts it |
| `src/core/presets/reuse-price.ts` | +132 -0 | not shown | not vendored, no landing scene adopts it |
| `src/core/presets/video/types.ts` | +10 -0 | updated | adds deprecated and replacedBy to VideoPreset |
| `src/core/progress.ts` | +67 -0 | updated | new progressView phase and percent helper |
| `src/core/schemas/image-record.ts` | +2 -1 | updated | adds the complexity field |
| `src/core/tools/tool-output.ts` | +22 -7 | not shown | not vendored, no landing scene adopts it |
| `src/core/validation/image.ts` | +32 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/generate/generate-button-content.tsx` | +16 -3 | updated | swaps Spinner for ProgressMark |
| `src/features/generator/generate/use-tool-run-state.ts` | +10 -4 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/model/ModelPicker.tsx` | +3 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/options/SettingsOptionPopover.tsx` | +1 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/options/SettingsTrigger.tsx` | +1 -1 | updated | trigger drops justify-center |
| `src/features/generator/panel/VideoToolModel.tsx` | +1 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/prompt/PromptField.tsx` | +4 -2 | updated | raw source mirror updated for the scenes |
| `src/features/generator/references/ReferenceItem.tsx` | +33 -10 | not shown | not vendored, no landing scene adopts it |
| `src/features/generator/store/store.ts` | +13 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/actions/image-actions.ts` | +38 -7 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/actions/record-actions.ts` | +54 -10 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/actions/regenerate-actions.ts` | +117 -7 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/actions/reuse-swap.ts` | +38 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/details/EditStripList.tsx` | +1 -1 | updated | raw source mirror updated for the scenes |
| `src/features/history/details/EditStripRow.tsx` | +1 -1 | updated | raw source mirror updated for the scenes |
| `src/features/history/details/EditStripRunRow.tsx` | +43 -29 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/details/ImageSettings.tsx` | +31 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/details/VersionList.tsx` | +26 -4 | updated | raw source mirror updated for the scenes |
| `src/features/history/details/thumb-item.ts` | +5 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/details/version-strip.ts` | +3 -5 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/list/FeedSection.tsx` | +4 -0 | updated | raw source mirror updated for the scenes |
| `src/features/history/list/JobRow.tsx` | +12 -3 | updated | raw source mirror updated for the scenes |
| `src/features/history/list/RunBadge.tsx` | +1 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/list/job-types.ts` | +2 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/list/jobs-model.ts` | +8 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/list/use-open-record-at-version.ts` | +15 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/history/status/ActiveStatus.tsx` | +1 -0 | updated | raw source mirror updated for the scenes |
| `src/features/history/status/StatusPill.tsx` | +14 -9 | updated | uses ProgressMark and progressPhase |
| `src/features/history/status/status-view.ts` | +55 -5 | not shown | not vendored, no landing scene adopts it |
| `src/features/image-generator/ImagePromptControls.tsx` | +3 -3 | updated | raw source mirror updated for the scenes |
| `src/features/image-generator/ImageReferenceItem.tsx` | +7 -0 | updated | raw source mirror updated for the scenes |
| `src/features/image-generator/LiquidGenerate.tsx` | +2 -7 | updated | drops the disabled liquid tone |
| `src/features/image-generator/image-draft.ts` | +42 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/image-generator/image-picker-models.ts` | +6 -2 | not shown | not vendored, no landing scene adopts it |
| `src/features/image-generator/image-submit-input.ts` | +1 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/image-generator/options/ComplexityChip.tsx` | +59 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/image-generator/options/ImageOptionsRow.tsx` | +3 -2 | updated | raw source mirror updated for the scenes |
| `src/features/image-generator/store.ts` | +13 -10 | not shown | not vendored, no landing scene adopts it |
| `src/features/media-picker/picker/GenerationTile.tsx` | +23 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/media-picker/references/ReferenceVersionChip.tsx` | +11 -0 | updated | raw source mirror updated for the scenes |
| `src/features/media-picker/references/ReferenceVersionColumn.tsx` | +3 -1 | updated | raw source mirror updated for the scenes |
| `src/features/media-picker/references/ReferenceVersionRow.tsx` | +3 -1 | updated | raw source mirror updated for the scenes |
| `src/features/shared/open-record-at-version.ts` | +36 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/studio/Studio.tsx` | +2 -0 | updated | raw source mirror updated for the scenes |
| `src/features/tools/mask/mask-layer-row.tsx` | +15 -1 | updated | raw source mirror updated for the scenes |
| `src/features/tools/tool-activity-primary.tsx` | +11 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/tools/tool-footer-state.ts` | +38 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/tools/tool-run-activity.ts` | +4 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/tools/upscale-summary.tsx` | +7 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/updates/AboutSection.tsx` | +13 -1 | not shown | not vendored, no landing scene adopts it |
| `src/features/updates/WebsiteIntroToast.tsx` | +61 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/updates/links.ts` | +1 -0 | not shown | not vendored, no landing scene adopts it |
| `src/features/updates/website-intro.ts` | +55 -0 | not shown | not vendored, no landing scene adopts it |
| `src/lib/api/health.ts` | +1 -0 | not shown | not vendored, no landing scene adopts it |
| `src/lib/open-record-at-version.ts` | +32 -0 | not shown | not vendored, no landing scene adopts it |
| `src/lib/storage-keys.ts` | +1 -0 | not shown | not vendored, no landing scene adopts it |
| `src/lib/use-hover-preview.ts` | +59 -0 | not shown | not vendored, no landing scene adopts it |
| `src/server/jobs/tool-run-bytes.ts` | +59 -0 | not shown | server, not vendored |
| `src/server/jobs/tool-run-local.ts` | +2 -1 | not shown | server, not vendored |
| `src/server/jobs/tool-run-outputs.ts` | +2 -210 | not shown | server, not vendored |
| `src/server/jobs/tool-run-store.ts` | +282 -0 | not shown | server, not vendored |
| `src/server/providers/custom/body.ts` | +1 -3 | not shown | server, not vendored |
| `src/server/providers/openrouter/images.ts` | +2 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/image-job.mjs` | +119 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/job.ts` | +72 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/read.ts` | +56 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/render.mjs` | +621 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/run.ts` | +34 -73 | not shown | server, not vendored |
| `src/server/tools/blur-background/runner.ts` | +2 -2 | not shown | server, not vendored |
| `src/server/tools/blur-background/session-worker.mjs` | +4 -0 | not shown | server, not vendored |
| `src/server/tools/blur-background/session.ts` | +70 -1 | not shown | server, not vendored |
| `src/server/tools/blur-background/subject.ts` | +1 -0 | not shown | server, not vendored |
| `src/server/tools/clean-up/compose.ts` | +1 -1 | not shown | server, not vendored |
| `src/server/tools/clean-up/engine.ts` | +57 -0 | not shown | server, not vendored |
| `src/server/tools/clean-up/image-job.mjs` | +364 -0 | not shown | server, not vendored |
| `src/server/tools/clean-up/run.ts` | +6 -9 | not shown | server, not vendored |
| `src/server/tools/clean-up/session-worker.mjs` | +6 -0 | not shown | server, not vendored |
| `src/server/tools/clean-up/session.ts` | +31 -1 | not shown | server, not vendored |
| `src/server/tools/mask/apply.ts` | +3 -7 | not shown | server, not vendored |
| `src/server/tools/matting/client.ts` | +96 -0 | not shown | server, not vendored |
| `src/server/tools/matting/engine.ts` | +43 -2 | not shown | server, not vendored |
| `src/server/tools/matting/green-batch.ts` | +17 -2 | not shown | server, not vendored |
| `src/server/tools/matting/image-job.mjs` | +301 -0 | not shown | server, not vendored |
| `src/server/tools/matting/preprocess.mjs` | +1 -1 | not shown | server, not vendored |
| `src/server/tools/matting/run.ts` | +16 -15 | not shown | server, not vendored |
| `src/server/tools/matting/session-worker.mjs` | +3 -1 | not shown | server, not vendored |
| `src/server/tools/matting/session.ts` | +21 -31 | not shown | server, not vendored |
| `src/server/tools/matting/types.ts` | +17 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/engine-process.ts` | +6 -4 | not shown | server, not vendored |
| `src/server/tools/onnx/image-bytes.mjs` | +43 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/image-decode.mjs` | +215 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/image-job.ts` | +34 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/infer-protocol.ts` | +14 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/mask-ops.mjs` | +302 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/model-pool.ts` | +4 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/source-meta-worker.mjs` | +30 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/source-meta.ts` | +105 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/tensors.mjs` | +0 -42 | not shown | server, not vendored |
| `src/server/tools/onnx/tiling.mjs` | +270 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/upscale-pixels.mjs` | +106 -0 | not shown | server, not vendored |
| `src/server/tools/onnx/worker-core.mjs` | +14 -2 | not shown | server, not vendored |
| `src/server/tools/restore/color-lab.mjs` | +150 -0 | not shown | server, not vendored |
| `src/server/tools/restore/engine.ts` | +106 -0 | not shown | server, not vendored |
| `src/server/tools/restore/face-geometry.mjs` | +192 -0 | not shown | server, not vendored |
| `src/server/tools/restore/image-job.mjs` | +684 -0 | not shown | server, not vendored |
| `src/server/tools/restore/lab.ts` | +1 -1 | not shown | server, not vendored |
| `src/server/tools/restore/run.ts` | +58 -42 | not shown | server, not vendored |
| `src/server/tools/restore/session-worker.mjs` | +6 -0 | not shown | server, not vendored |
| `src/server/tools/restore/session.ts` | +46 -1 | not shown | server, not vendored |
| `src/server/tools/segment/embeddings.ts` | +79 -18 | not shown | server, not vendored |
| `src/server/tools/segment/preprocess.mjs` | +122 -15 | not shown | server, not vendored |
| `src/server/tools/segment/sam2.ts` | +27 -33 | not shown | server, not vendored |
| `src/server/tools/segment/segmenter.ts` | +27 -162 | not shown | server, not vendored |
| `src/server/tools/smooth-motion/run.ts` | +27 -28 | not shown | server, not vendored |
| `src/server/tools/smooth-motion/session.ts` | +76 -7 | not shown | server, not vendored |
| `src/server/tools/smooth-motion/smooth-frames.ts` | +3 -3 | not shown | server, not vendored |
| `src/server/tools/smooth-motion/smooth-raw.ts` | +224 -0 | not shown | server, not vendored |
| `src/server/tools/smooth-motion/stream.ts` | +78 -0 | not shown | server, not vendored |
| `src/server/tools/source.ts` | +14 -13 | not shown | server, not vendored |
| `src/server/tools/upscale/engine.ts` | +76 -136 | not shown | server, not vendored |
| `src/server/tools/upscale/image-job.mjs` | +121 -0 | not shown | server, not vendored |
| `src/server/tools/upscale/preprocess.mjs` | +3 -2 | not shown | server, not vendored |
| `src/server/tools/upscale/realesr.ts` | +72 -4 | not shown | server, not vendored |
| `src/server/tools/upscale/run.ts` | +10 -10 | not shown | server, not vendored |
| `src/server/tools/upscale/session-worker.mjs` | +3 -1 | not shown | server, not vendored |
| `src/server/tools/video/encode.ts` | +0 -68 | not shown | server, not vendored |
| `src/server/tools/video/frame-store.ts` | +109 -0 | not shown | server, not vendored |
| `src/server/tools/video/frames.ts` | +8 -78 | not shown | server, not vendored |
| `src/server/tools/video/memory-budget.ts` | +11 -0 | not shown | server, not vendored |
| `src/server/tools/video/mock.ts` | +3 -0 | not shown | server, not vendored |
| `src/server/tools/video/pipeline.ts` | +4 -0 | not shown | server, not vendored |
| `src/server/tools/video/raw-frames.ts` | +90 -12 | not shown | server, not vendored |
| `src/server/tools/video/raw-matting.ts` | +2 -1 | not shown | server, not vendored |
| `src/server/tools/video/raw-upscale.ts` | +209 -0 | not shown | server, not vendored |
| `src/server/tools/video/raw-video.ts` | +71 -0 | not shown | server, not vendored |
| `src/server/tools/video/run-video.ts` | +24 -22 | not shown | server, not vendored |
| `src/ui/Button.tsx` | +1 -1 | updated | primary disabled uses the accent-disabled tokens |
| `src/ui/CheckItem.tsx` | +46 -6 | not shown | not vendored, no landing scene adopts it |
| `src/ui/ProgressMark.tsx` | +26 -0 | updated | new spinner and ring mark |
| `src/ui/ProgressRing.tsx` | +1 -1 | updated | exports ProgressTone |
| `src/ui/Spinner.tsx` | +3 -1 | updated | exports SpinnerTone |
| `src/ui/accent-button.ts` | +1 -1 | updated | disabled classes use the accent-disabled tokens |
