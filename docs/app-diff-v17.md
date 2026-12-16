# App diff at 16879e4f0

Old pin `d59e58a9`, new pin `16879e4f0` on branch `0.6.0` (2026-12-15T10:38:50+02:00). `origin/0.6.0` local ref is `16879e4f03b64a5d005b3b4925accb20a631c988`. The `git fetch` failed with `EPERM` on `../VideoGen/.git/FETCH_HEAD`, so `origin/0.6.0` was not refreshed. The local `0.6.0` branch is 6 commits ahead (`84e1fa32`, including unpushed `133c106f5` and `c6cfe43a9`); those commits are not used.

Vendored files: 327 snapshot modules and 207 `SOURCE_ONLY` mirrors, 477 unique app source files (57 also mirrored as raw text), plus `README.md` and the regenerated `tokens.css` and `glass.css`: 499 rows. App diff at the two pins: 41 added, 140 changed, 294 unchanged. Verdicts: 129 Kept, 44 Adapted, 1 Replaced, 325 No landing effect.

Verdict: **Kept** means the landing keeps the vendored text and needs no edit. **Adapted** means landing code or a scene was changed to follow it. **Replaced** means the app replaced the old API and the landing now uses the new one. **No landing effect** means no landing element or code path surfaces the change.

| File | Diff | Landing elements | Verdict | Reason |
|---|---:|---|---|---|
| `README.md` | `+11 -4` | `src/scripts/check-faq.ts` | Kept | App README refreshed at the pin, the landing FAQ parser reads it at build. |
| `src/core/api/edits.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/api/export.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/api/folders.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/api/image.ts` | `+9 -7` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/api/tools.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/api/uploads.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/api/video.ts` | `+6 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/brand-icons.ts` | `+21 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/core/brands.ts` | `+84 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/core/catalog.ts` | `+32 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/constants.ts` | `+11 -9` | `app-video/VideoHistory.astro`, `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro`, `parts/ImagePromptBar.astro`, `render.ts`, `src/components/scenes/app-video/VideoHistory.astro`, `src/components/scenes/app-video/VideoRow.astro`, `src/components/scenes/app-video/VideoRunningRow.astro`, `src/components/scenes/parts/ImagePromptBar.astro`, `src/components/scenes/render.ts`, `src/data/flows/image/references.ts`, `src/data/flows/window.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/core/download-failure.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/edits/edit-stack-types.ts` | `+5 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/edits/full-output.ts` | `+131 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/edits/version-tree.ts` | `+79 -110` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/errors.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/feed/grid-item.ts` | `+15 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/feed/history-filters.ts` | `+58 -13` | `src/components/scenes/shared.ts` | Adapted | `shared.ts` sorts the feed cards with `sortRecords`, so an edited record moves to the top by its activity time. |
| `src/core/guards.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/mask/areas.ts` | `+29 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/mask/frame.ts` | `+163 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/mask/guide-text.ts` | `+4 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/mask/prompt.ts` | `+68 -8` | `parts/MaskAreaLayer.astro`, `src/data/flows/tools/magic-mask.ts` | Adapted | New at the pin, `MaskAreaLayer.astro` renders per-area text from its helpers for the mask flow. |
| `src/core/mask/regions.ts` | `+1 -5` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/mask/transport.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/media/aspect.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/media/drag-payload.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/media/file-names.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/media/geometry.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/media/media-kinds.ts` | `+0 -0` | `src/data/flows/window.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/media/media-types.ts` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts`, `src/data/flows/window.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/media/output-size.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/models/builtin-models-extra.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/models/builtin-models.ts` | `+0 -0` | `src/content/site.ts`, `src/data/flows/window.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/models/model-constants.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/models/model-names.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/models/model-schema.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/models/model-types.ts` | `+5 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/plan-image-calls.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/binding.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/bindings.ts` | `+0 -0` | `src/data/flows/window.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/presets/common/display.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/icon.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/image-errors.ts` | `+33 -3` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/common/options.ts` | `+9 -4` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/common/output-sizes.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/pricing.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/reference-limits.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/transport.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/common/video-errors.ts` | `+54 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/common/video-limits.ts` | `+40 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/custom/index.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/flux/errors.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/flux/family.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/flux/flux-3-1-image.ts` | `+39 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/flux/flux-3-image-klein.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/errors.ts` | `+8 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/family.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-2.5-flash-image.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-3-pro-image.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-3.1-flash-image.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-3.1-flash-lite-image.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-nano-banana-2.1.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/gemini/gemini-nano-banana-3.ts` | `+40 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/index.ts` | `+16 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/minimax/errors.ts` | `+18 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/minimax/family.ts` | `+31 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/minimax/minimax-h3-image.ts` | `+36 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/openai/errors.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/openai/family.ts` | `+10 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/openai/gpt-image-2.5-flare.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/openai/gpt-image-2.5-sunburst.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/openai/gpt-image-2.6-flare.ts` | `+3 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/openai/gpt-image-2.6-sunburst.ts` | `+3 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/openai/gpt-image-2.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/seedream/errors.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/seedream/family.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/seedream/seedream-5-0-flash.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/seedream/seedream-5-0-lite.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/seedream/seedream-5-0-pro.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/image/seedream/seedream-5-5.ts` | `+33 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/image/types.ts` | `+1 -1` | `src/data/flows/window.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/core/presets/index.ts` | `+19 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/model-successors.ts` | `+0 -0` | — | Kept | Unchanged since the old pin, added to the sync for Part B, no scene cites it yet. |
| `src/core/presets/reuse-price.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/video/flux/errors.ts` | `+33 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/flux/family.ts` | `+23 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/flux/flux-3-1-video.ts` | `+38 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/gemini/errors.ts` | `+39 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/gemini/family.ts` | `+23 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/gemini/gemini-omni-1.2-flash.ts` | `+42 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/minimax/errors.ts` | `+33 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/minimax/family.ts` | `+23 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/minimax/minimax-h3.ts` | `+33 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/seedance/errors.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/seedance/family.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/video/seedance/seedance-2.0-mini.ts` | `+68 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/seedance/seedance-2.0.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/video/seedance/seedance-2.5-flash.ts` | `+68 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/seedance/seedance-2.5.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/presets/video/types.ts` | `+4 -4` | `render.ts`, `shared.ts`, `src/components/scenes/render.ts`, `src/components/scenes/shared.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/core/presets/video/wan/errors.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/wan/family.ts` | `+35 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/wan/happywan.ts` | `+16 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/wan/wan-3.0-prime.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/presets/video/wan/wan-3.0.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/pricing/format.ts` | `+93 -28` | `render.ts`, `src/components/scenes/render.ts`, `src/data/flows/window.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/core/pricing/formulas.ts` | `+10 -3` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/pricing/from-price.ts` | `+190 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/core/pricing/quote.ts` | `+75 -3` | `src/data/flows/window.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/core/pricing/sku.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/pricing/source.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/pricing/types.ts` | `+19 -4` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/pricing/visibility.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/progress.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/prompt-tokens.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/protocol/upai-count.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/protocol/upai-masks.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/protocol/upai-tools.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/protocol/upai.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/provider-errors/helpers.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/provider-errors/types.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/providers/custom-messages.ts` | `+10 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/providers/types.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/record-source.ts` | `+46 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/custom-endpoint.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/edit-stack.ts` | `+10 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/folder-item.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/schemas/generation-record.ts` | `+5 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/image-record.ts` | `+74 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/preset-snapshot.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/schemas/record-source.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/schemas/tool-item-meta.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/schemas/tool-record.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/schemas/upload-item.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/secret-names.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/status-help.ts` | `+0 -0` | `app-video/VideoRunningRow.astro`, `render.ts`, `src/components/scenes/app-video/VideoRunningRow.astro`, `src/components/scenes/render.ts`, `src/data/flows/types.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/submit-state.ts` | `+31 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/text.ts` | `+0 -0` | `src/data/flows/window.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/core/tools/blur-background.ts` | `+3 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/clean-up-preview.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/clean-up.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/depth-map.ts` | `+26 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/mask/masks.ts` | `+0 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/core/tools/restore-gate.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/restore.ts` | `+28 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/smooth-motion-rules.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/core/tools/smooth-motion.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/tool-activity.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/tool-catalog.ts` | `+8 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/tool-inputs.ts` | `+5 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/tool-kind.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/tool-origin.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/tools/tool-settings.ts` | `+19 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/tools/tool-types.ts` | `+8 -16` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/transport.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/types.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/core/utility-types.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/core/validation/media.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/generator/credits/CreditsBadge.tsx` | `+4 -4` | `app-video/VideoIsland.astro`, `parts/ImageIsland.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/frames/FrameSlot.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/generator/frames/FrameSlotCard.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/frames/FrameSlots.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/generate/GenerateButton.tsx` | `+55 -41` | `app-video/VideoAction.astro`, `render.ts`, `src/components/scenes/render.ts` | Replaced | Drops `discount` and changes `demo.tool` to boolean. `render.ts` and `VideoAction.astro` call the new props. |
| `src/features/generator/generate/generate-button-content.tsx` | `+47 -85` | — | Adapted | Uses `GenerateActionLabel` and `GeneratePriceBlock`. `render.ts` drops the tool verb so the bar reads Generate. |
| `src/features/generator/model/ModelBadge.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/generator/model/ModelDescription.tsx` | `+0 -0` | `app-video/VideoGenerate.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/model/ModelGroupList.tsx` | `+0 -0` | `app-video/VideoGenerate.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/model/ModelPickerContent.tsx` | `+116 -3` | `app-video/VideoGenerate.astro` | Adapted | Search input and list move lines. `VideoGenerate.astro` cites them. Mirror only. |
| `src/features/generator/model/ModelPickerTrigger.tsx` | `+59 -23` | `app-video/VideoGenerate.astro`, `parts/ImagePromptBar.astro` | Adapted | Trigger uses `rounded-control` and a bar Chip. `VideoGenerate.astro` and `ImagePromptBar.astro` follow. Mirror only. |
| `src/features/generator/model/ModelToolRow.tsx` | `+2 -11` | `app-video/VideoGenerate.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/options/SettingsTrigger.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/generator/panel/GeneratorPanel.tsx` | `+2 -4` | `app-video/VideoAction.astro`, `app-video/VideoGenerator.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/panel/ModeTabs.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/panel/PanelHeader.tsx` | `+0 -0` | `app-video/VideoIsland.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/panel/SettingsRow.tsx` | `+0 -0` | `app-video/VideoGenerate.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/panel/VideoToolMode.tsx` | `+0 -0` | `app-video/VideoToolSlot.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/panel/VideoToolSettings.tsx` | `+0 -0` | `app-video/VideoGenerate.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/prompt/ClearDraftButton.tsx` | `+3 -1` | `app-video/VideoPrompt.astro`, `parts/ImagePromptBar.astro` | Adapted | Button line moves and keeps the disabled classes. `VideoPrompt.astro` and `ImagePromptBar.astro` follow. Mirror only. |
| `src/features/generator/prompt/PromptField.tsx` | `+103 -30` | `app-video/VideoPrompt.astro` | Adapted | Prompt card, footer and actions move lines. `VideoPrompt.astro` cites them. Mirror only. |
| `src/features/generator/references/AddReferenceTile.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/references/MaskReferenceCard.tsx` | `+2 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/generator/references/ReferenceCounters.tsx` | `+0 -0` | `app-video/VideoReferences.astro`, `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/generator/references/ReferenceThumb.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/references/ReferenceThumbBody.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/references/ReferencesGrid.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/references/SortableReference.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/generator/references/reference-icons.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/history/actions/CardActionButton.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/actions/CardActions.tsx` | `+0 -0` | `app-video/VideoRow.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/actions/card-action-styles.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/history/actions/card-action.ts` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/details/DetailsActionButtons.tsx` | `+0 -0` | `app-video/VideoDetails.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/details/DetailsActions.tsx` | `+0 -0` | `app-video/VideoDetails.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/details/DetailsPanel.tsx` | `+39 -86` | `app-video/VideoDetails.astro` | Adapted | Header moves to `DetailsPanelHeader`. `VideoDetails.astro` points at the new panel root. Mirror only. |
| `src/features/history/details/DetailsPanelHeader.tsx` | `+138 -0` | `app-video/VideoDetails.astro` | Adapted | New header module. `VideoDetails.astro` cites the header, title and price chip. Mirror only. |
| `src/features/history/details/DetailsPrompt.tsx` | `+0 -0` | `app-video/VideoDetails.astro`, `parts/PreviewSide.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/details/DetailsSettings.tsx` | `+7 -8` | `app-video/VideoDetails.astro`, `parts/PreviewSide.astro`, `render.ts` | Adapted | Setting badge switches to `SETTING_BADGE_CLASSES`. `render.ts` updates the chip classes. Mirror only. |
| `src/features/history/details/EditStripList.tsx` | `+12 -0` | `app-video/VideoDetails.astro` | Adapted | Strip list markup moves to line 98. `VideoDetails.astro` cites it. Mirror only. |
| `src/features/history/details/EditStripMeta.tsx` | `+48 -25` | `app-video/VideoDetails.astro` | Adapted | Meta uses one baseline row with the size, price and duration spans. `VideoDetails.astro` follows. |
| `src/features/history/details/EditStripOpenButton.tsx` | `+31 -5` | `app-video/VideoDetails.astro` | Adapted | Button adds container span and meta separation. `VideoDetails.astro` follows the new markup. |
| `src/features/history/details/EditStripRow.tsx` | `+62 -14` | `app-video/VideoDetails.astro` | Adapted | Row line class moves to line 78. `VideoDetails.astro` cites it and `MaskVersionEditButton` renders the Edit mask action. |
| `src/features/history/details/EditStripThumb.tsx` | `+2 -20` | `app-video/VideoDetails.astro` | Adapted | Thumb wrapper moves to line 34. `VideoDetails.astro` cites the new lines. |
| `src/features/history/details/InputThumb.tsx` | `+0 -0` | `app-video/VideoDetails.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/details/InputThumbs.tsx` | `+1 -1` | `app-video/VideoDetails.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/details/PromptSlot.tsx` | `+0 -0` | `render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/details/VersionList.tsx` | `+101 -34` | `app-video/VideoDetails.astro` | Adapted | Strip section moves below line 240. `VideoDetails.astro` cites the new lines. Mirror only. |
| `src/features/history/details/VersionPrice.tsx` | `+58 -0` | `app-video/VideoDetails.astro` | Adapted | New at the pin, the mask edit row renders the separator and price on its size line. `VideoDetails.astro` cites the markup. |
| `src/features/history/details/details-info.ts` | `+17 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/history/details/use-version-generation.ts` | `+32 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/history/filters/FilterChoice.tsx` | `+0 -0` | `shared.ts`, `src/components/scenes/shared.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/filters/FilterChoices.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/history/filters/FilterForm.tsx` | `+0 -0` | `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/filters/FilterPopover.tsx` | `+0 -0` | `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/filters/HistoryFilterForm.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/history/filters/OriginFilterChoice.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/history/list/CardVignette.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/list/FeedSection.tsx` | `+38 -2` | `app-video/VideoHistory.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/HistoryList.tsx` | `+0 -0` | `app-video/VideoHistory.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/HistoryModal.tsx` | `+45 -4` | `parts/HistoryModal.astro` | Adapted | Modal body offsets and card width change. `HistoryModal.astro` follows. Mirror only. |
| `src/features/history/list/HistoryRow.tsx` | `+0 -0` | `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/HistoryRowMedia.tsx` | `+0 -0` | `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/HistoryToolbar.tsx` | `+0 -0` | `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/ImageTileMedia.tsx` | `+0 -0` | `parts/ImageGrid.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/JobRow.tsx` | `+0 -0` | `app-video/VideoRow.astro`, `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/JobsPopover.tsx` | `+0 -0` | `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/JobsTrigger.tsx` | `+0 -0` | `app-video/VideoToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/list/MasonryGrid.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/history/list/ViewToggle.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/list/ZoomSlider.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/list/tile-radius.ts` | `+0 -0` | `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro`, `src/components/scenes/app-video/VideoRow.astro`, `src/components/scenes/app-video/VideoRunningRow.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/list/view-store.ts` | `+0 -0` | `app-video/VideoHistory.astro`, `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro`, `render.ts`, `src/components/scenes/app-video/VideoHistory.astro`, `src/components/scenes/app-video/VideoRow.astro`, `src/components/scenes/app-video/VideoRunningRow.astro`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/selection/SelectionStack.tsx` | `+0 -0` | `parts/SelectionBar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/selection/SelectionToolbar.tsx` | `+0 -0` | `parts/SelectionBar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/selection/SelectionToolbarActions.tsx` | `+0 -0` | `parts/SelectionBar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/selection/SelectionUpscaleAction.tsx` | `+1 -0` | `parts/SelectionBar.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/selection/selection-action-classes.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/history/status/ActiveStatus.tsx` | `+0 -0` | `app-video/VideoRunningRow.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/history/status/GraceCancel.tsx` | `+0 -0` | `app-video/VideoRunningRow.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/status/PendingEffect.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/status/StatusPill.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/history/status/status-tone.ts` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/image-generator/GenerateImagePromptBar.tsx` | `+6 -2` | `parts/ImagePromptBar.astro` | Adapted | Surface and body classes and lines change. `ImagePromptBar.astro` follows. Mirror only. |
| `src/features/image-generator/ImageCountStepper.tsx` | `+1 -1` | `parts/ImagePromptBar.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/image-generator/ImagePromptAddButtons.tsx` | `+9 -4` | `parts/ImagePromptBar.astro` | Adapted | Add and mask buttons move lines. `ImagePromptBar.astro` cites them. Mirror only. |
| `src/features/image-generator/ImagePromptBar.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/image-generator/ImagePromptControls.tsx` | `+6 -6` | `parts/ImagePromptBar.astro` | Adapted | Prompt row adds `@container` and moves lines. `ImagePromptBar.astro` follows. Mirror only. |
| `src/features/image-generator/ImageReferenceItem.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/image-generator/ImageReferences.tsx` | `+24 -4` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/image-generator/LiquidGenerate.tsx` | `+0 -0` | `parts/ImagePromptBar.astro`, `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/image-generator/ToolBarInput.tsx` | `+0 -0` | `app-video/VideoToolSlot.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/image-generator/ToolImagePromptBar.tsx` | `+17 -10` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/image-generator/ToolInputVersionBadge.tsx` | `+0 -0` | `app-video/VideoToolSlot.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/image-generator/liquid-shape.ts` | `+0 -0` | `src/scripts/liquid.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/image-generator/options/ImageOptionsRow.tsx` | `+0 -0` | `parts/ImagePromptBar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/media-picker/picker/MediaPicker.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/picker/PickerBody.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/picker/PickerContent.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/picker/PickerStaticTab.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/picker/PickerTabs.tsx` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/references/ReferenceVersionChip.tsx` | `+9 -10` | `parts/VersionChip.astro`, `parts/VersionPopover.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/media-picker/references/ReferenceVersionColumn.tsx` | `+0 -0` | `parts/VersionPopover.astro` | Adapted | Column line moves to 41. `VersionPopover.astro` cites it. Mirror only. |
| `src/features/media-picker/references/ReferenceVersionPreview.tsx` | `+6 -6` | `parts/VersionPopover.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/media-picker/references/ReferenceVersionRow.tsx` | `+30 -14` | `parts/VersionPopover.astro` | Adapted | Row geometry changes to `px-1 py-1.5`. `VersionPopover.astro` follows. Mirror only. |
| `src/features/media-picker/references/reference-versions.ts` | `+28 -0` | `parts/VersionPopover.astro` | Adapted | New at the pin, added to the sync for the fixed preview box. `VersionPopover.astro` sizes the box and column with `refVersionPreviewSize` and `REF_VERSION_PREVIEW_MAX`. |
| `src/features/media-picker/tiles/AudioTileBody.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/media-picker/tiles/MediaTile.tsx` | `+5 -4` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/media-picker/tiles/MediaTileAudio.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/media-picker/tiles/MediaTileBadges.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/media-picker/tiles/MediaTileControls.tsx` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/media-picker/tiles/MediaTilePreview.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/media-picker/tiles/tile-classes.ts` | `+0 -0` | `Picker.astro`, `parts/MaskPicker.astro`, `src/components/scenes/Picker.astro`, `src/components/scenes/parts/MaskPicker.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/features/media-picker/uploads/UploadTile.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/media-picker/uploads/UploadsGrid.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/models/download-progress.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/models/model-license-notice.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/models/model-license.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/models/model-state-label.tsx` | `+0 -0` | `render.ts` | Kept | Unchanged since the old pin, rendered in the tool engine menu rows. |
| `src/features/models/use-model-download.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/player/LazyVideoPlayButton.tsx` | `+0 -0` | `app-video/VideoRow.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/preview/MediaPreviewModal.tsx` | `+0 -0` | `parts/PreviewShell.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/preview/PreviewActionButton.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/PreviewAudio.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/PreviewAudioWave.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/PreviewBody.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/PreviewFooter.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/PreviewHeader.tsx` | `+0 -0` | `parts/PreviewHeader.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/preview/PreviewMeta.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/preview/StageImage.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/CustomEndpointSection.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointForm.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointIdentityFields.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointMenu.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointPriceField.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointRow.tsx` | `+11 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/settings/EndpointTestResult.tsx` | `+8 -3` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/settings/EngineSection.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/KeyLimitHint.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/ProviderLinkButton.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/SecretField.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/SecretFields.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/SecretSection.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/SettingsBody.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/SettingsModal.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/TestMessageLine.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/endpoint-draft.ts` | `+19 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/settings/settings-store.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/storage-section.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/storage-summary.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/use-endpoint-test.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/use-endpoints-draft.ts` | `+16 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/settings/use-secret-actions.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/use-secrets.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/settings/use-settings-draft.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/shared/GenerateActionLabel.tsx` | `+33 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/features/shared/GeneratePriceBlock.tsx` | `+56 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/features/shared/InlineErrorSlot.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/shared/ModelIcon.tsx` | `+54 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. |
| `src/features/shared/aspect-label.ts` | `+28 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/shared/history-version-store.ts` | `+21 -14` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/shared/history-viewer-store.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/shared/mask-regions-store.ts` | `+0 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/shared/references/ReferenceTileList.tsx` | `+0 -0` | `app-video/VideoReferences.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/studio/Studio.tsx` | `+2 -0` | `app-video/VideoGenerator.astro`, `app-video/VideoHistory.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/blur-focus-row.tsx` | `+28 -9` | `Blur.astro` | Adapted | Focus markup moves lines. `Blur.astro` cites it. Mirror only. |
| `src/features/tools/blur-panel.tsx` | `+11 -4` | `Blur.astro` | Adapted | Strength and focus rows move lines. `Blur.astro` cites them. The canvas depth dots wait for a real preview reference. Mirror only. |
| `src/features/tools/blur-preview-cache.ts` | `+87 -0` | — | No landing effect | New at the pin, transitive snapshot import of the blur panel. No landing element uses it. |
| `src/features/tools/blur-preview-renderer.ts` | `+342 -0` | — | No landing effect | New at the pin, transitive snapshot import of the blur panel. No landing element uses it. |
| `src/features/tools/blur-preview-state.ts` | `+7 -0` | — | No landing effect | New at the pin, transitive snapshot import of the blur panel. No landing element uses it. |
| `src/features/tools/blur-preview-store.ts` | `+43 -5` | — | No landing effect | Updated at the pin, transitive snapshot import of the blur panel. No landing element uses it. |
| `src/features/tools/clean-up/clean-up-actions.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/clean-up/clean-up-body.tsx` | `+0 -0` | `CleanUp.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/clean-up/clean-up-engine-picker.tsx` | `+0 -0` | `CleanUp.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/clean-up/clean-up-footer.tsx` | `+0 -0` | `CleanUp.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/clean-up/clean-up-stage.tsx` | `+0 -0` | `CleanUp.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/depth-panel.tsx` | `+76 -0` | `Depth.astro` | Adapted | New at the pin, rendered by `Depth.astro` for the depth-map flow with snapshot `OptionRow` and `Switch`. |
| `src/features/tools/download-dialog-actions.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/download-model-confirm-row.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/download-model-row.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/download-models-dialog.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/mask/edit-stage.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-action-bar.tsx` | `+9 -1` | `CleanUp.astro`, `MaskEditor.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-area-brush.tsx` | `+36 -38` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, `MaskAreaLayer.astro` mirrors the brush area pill. Mirror only. |
| `src/features/tools/mask/mask-area-controls.tsx` | `+113 -0` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, numbered pill and text field mirrored for the mask flow. Mirror only. |
| `src/features/tools/mask/mask-area-geometry.ts` | `+22 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-area-hit.ts` | `+0 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-area-layer.tsx` | `+20 -22` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, `MaskAreaLayer.astro` mirrors the area overlay order. Mirror only. |
| `src/features/tools/mask/mask-area-model.ts` | `+15 -4` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-area-pill.ts` | `+69 -0` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, pill positioning mirrored for the mask flow. Mirror only. |
| `src/features/tools/mask/mask-area-popover.tsx` | `+0 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-area-rect-thumb.tsx` | `+26 -0` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, reference thumb inside a rect area mirrored for the mask flow. Mirror only. |
| `src/features/tools/mask/mask-area-rect.tsx` | `+28 -33` | `parts/MaskAreaLayer.astro` | Adapted | New at the pin, rect area overlay mirrored for the mask flow. Mirror only. |
| `src/features/tools/mask/mask-doc.ts` | `+27 -5` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-brush-controls.tsx` | `+0 -0` | `parts/MaskToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-edit-actions.tsx` | `+0 -0` | `parts/MaskFooter.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-edit-body.tsx` | `+43 -7` | `MaskEditor.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-edit-footer.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-edit-stage.tsx` | `+2 -25` | `parts/MaskStage.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-editor-overlays.tsx` | `+49 -0` | `parts/MaskStage.astro` | Adapted | New at the pin, `MaskStage.astro` renders its area overlay. Mirror only. |
| `src/features/tools/mask/mask-history-buttons.tsx` | `+0 -0` | `parts/MaskToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-layer-reference.tsx` | `+50 -0` | `parts/MaskLayers.astro` | Adapted | New at the pin, `MaskLayers.astro` mirrors the reference thumb and unlink action. Mirror only. |
| `src/features/tools/mask/mask-layer-swatch.tsx` | `+0 -0` | `parts/MaskLayers.astro` | Adapted | New at the pin, `MaskLayers.astro` mirrors the swatch canvas. Mirror only. |
| `src/features/tools/mask/mask-layer-row.tsx` | `+8 -12` | `parts/MaskLayers.astro` | Adapted | Reference thumb moves to `MaskLayerReference`. `MaskLayers.astro` cites the new lines. Mirror only. |
| `src/features/tools/mask/mask-layers-list.tsx` | `+2 -0` | `parts/MaskLayers.astro` | Kept | Updated at the pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-magic-outline.tsx` | `+0 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/mask-refine-popover.tsx` | `+0 -0` | `parts/MaskToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-tool-buttons.tsx` | `+0 -0` | `parts/MaskToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/mask-toolbar.tsx` | `+0 -0` | `parts/MaskToolbar.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/mask/use-area-text.ts` | `+87 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/mask/use-mask-editor.ts` | `+49 -11` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/model-option-list.tsx` | `+3 -2` | `render.ts` | Adapted | Updated at the pin with the Built in and ComfyUI groups; `render.ts` renders the Upscale engine menu for Models download. |
| `src/features/tools/model-option-row.tsx` | `+2 -0` | `render.ts` | Kept | Updated at the pin, rendered in the tool engine menu rows. Mirror only. |
| `src/features/tools/model-option.tsx` | `+11 -13` | `render.ts` | Kept | Updated at the pin, rendered in the tool engine menu rows. Mirror only. |
| `src/features/tools/model-select.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/open-missing-models.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/option-row.tsx` | `+10 -2` | `parts/ToolChoice.astro`, `render.ts` | Adapted | Option text line moves to 108. `ToolChoice.astro` cites it and `render.ts` renders `Depth.astro` rows from it. |
| `src/features/tools/panel-layout.ts` | `+0 -0` | `Depth.astro`, `Restore.astro` | Kept | Unchanged since the old pin, panel width classes mirrored by the Depth map and Restore panels. |
| `src/features/tools/panel-source-row.tsx` | `+6 -9` | — | No landing effect | Updated at the pin, transitive snapshot import for the tool engine menus. Mirror only. |
| `src/features/tools/panel-tool-choice.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/panel-tool-option.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/panel-tool-options.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/tool-options.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import. Mirror only. |
| `src/features/tools/panels/types.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/panels/use-blur-focus.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/use-blur-panel.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/use-blur-settings.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/use-depth-panel.ts` | `+43 -0` | `Depth.astro` | Kept | New at the pin, cited by `Depth.astro` for the depth-map flow. |
| `src/features/tools/panels/use-restore-panel.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/use-smooth-panel.ts` | `+1 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/panels/use-tool-option-values.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/restore-custom-rows.tsx` | `+3 -0` | — | No landing effect | Updated at the pin with the ComfyUI group header and prefix; vendored as the Restore panel engine mirror. Mirror only. |
| `src/features/tools/restore-panel.tsx` | `+2 -0` | `Restore.astro` | Adapted | Updated at the pin, `Restore.astro` mirrors its rows and footer for image and video Restore. |
| `src/features/tools/restore-row.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/restore-rows.tsx` | `+3 -0` | `Restore.astro` | Kept | Updated at the pin with the Built in header; `Restore.astro` cites the radiogroup. Mirror only. |
| `src/features/tools/restore-status.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/smooth-mode-row.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/smooth-mode-rows.tsx` | `+0 -0` | `Smooth.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/smooth-panel.tsx` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/tools/tool-activity-store.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-cancel-button.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-download-section.tsx` | `+0 -0` | `Depth.astro`, `Restore.astro` | Kept | Unchanged since the old pin, the Depth map and Restore flows show its first-use download dialog. |
| `src/features/tools/tool-footer-state.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-group-header.tsx` | `+10 -0` | `render.ts` | Kept | New at the pin, rendered inside the tool engine menus. |
| `src/features/tools/tool-item-meta.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/tool-menu-items.tsx` | `+12 -1` | `ToolsMenu.astro` | Kept | Updated at the pin with Depth map and the video Restore entry; `ToolsMenu.astro` mirrors the catalog order. Mirror only. |
| `src/features/tools/tool-options-key.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-panel-footer.tsx` | `+14 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/tools/tool-panel-keys.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-run-activity.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-run-guard.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-run-status.ts` | `+2 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/tools/tool-run-target.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-run-types.ts` | `+5 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/tools/tool-run-version.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-run.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tool-source-rows.tsx` | `+29 -14` | — | No landing effect | Updated at the pin with the ComfyUI group header; vendored as the tool panel engine mirror. Mirror only. |
| `src/features/tools/tool-sources.tsx` | `+16 -0` | `render.ts` | Kept | Updated at the pin with the `ComfyUI ·` prefix; rendered by the engine menu. |
| `src/features/tools/tool-start-once.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/tools-menu-item.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/tools-menu-row.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/tools-menu.tsx` | `+0 -0` | `ToolsMenu.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/tools/use-blur-preview.ts` | `+121 -53` | — | No landing effect | Updated at the pin, transitive snapshot import; the canvas depth-dot preview is not rendered. |
| `src/features/tools/use-builtin-models.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/features/tools/use-panel-keydown.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/use-tool-model-download.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/features/tools/use-tool-runs.ts` | `+31 -5` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/features/tools/use-tool-sources.ts` | `+9 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. Mirror only. |
| `src/features/workspace/IslandTabs.tsx` | `+0 -0` | `parts/ImageIsland.astro` | Kept | Unchanged since the old pin, raw source mirror refreshed for the scenes, no class edit needed. Mirror only. |
| `src/features/workspace/WorkspaceIsland.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/lib/api/edits.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/folders.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/generations.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/idempotency.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/images.ts` | `+5 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/lib/api/media-urls.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/models.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/query.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/swr-keys.ts` | `+7 -0` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/lib/api/system.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/api/tools.ts` | `+10 -2` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/lib/api/uploads.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/audio-player.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/cn.ts` | `+14 -2` | `Picker.astro`, `Settings.astro`, `Smooth.astro`, `app-video/VideoDetails.astro`, `app-video/VideoPrompt.astro`, `app-video/VideoReferences.astro`, `app-video/VideoRow.astro`, `app-video/VideoRunningRow.astro`, `external/FinderWindow.astro`, `parts/ImageIsland.astro`, `parts/ImagePromptBar.astro`, `parts/MaskPicker.astro`, `parts/MaskStage.astro`, `parts/MaskToolbar.astro`, `parts/ToolChoice.astro`, `src/components/scenes/Picker.astro`, `src/components/scenes/Settings.astro`, `src/components/scenes/Smooth.astro`, `src/components/scenes/app-video/VideoDetails.astro`, `src/components/scenes/app-video/VideoPrompt.astro`, `src/components/scenes/app-video/VideoReferences.astro`, `src/components/scenes/app-video/VideoRow.astro`, `src/components/scenes/app-video/VideoRunningRow.astro`, `src/components/scenes/external/FinderWindow.astro`, `src/components/scenes/parts/ImageIsland.astro`, `src/components/scenes/parts/ImagePromptBar.astro`, `src/components/scenes/parts/MaskPicker.astro`, `src/components/scenes/parts/MaskStage.astro`, `src/components/scenes/parts/MaskToolbar.astro`, `src/components/scenes/parts/ToolChoice.astro` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/lib/feed-cache.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/feed/output-items.ts` | `+46 -8` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/lib/fetcher.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/format.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/history-feed-refresh.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/image-feed-refresh.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/local-store.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/lib/mask-version-edit.ts` | `+118 -0` | — | No landing effect | New at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/lib/media-support.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/notify.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/browser.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/context-menu.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/desktop-errors.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/desktop.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/index.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/link-paths.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/types.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/platform/update-schemas.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/lib/storage-keys.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/lib/wave-bars.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/AlphaChecker.tsx` | `+7 -3` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/ui/Button.tsx` | `+0 -0` | `shared.ts`, `src/components/Hero.astro`, `src/components/scenes/shared.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/Chip.tsx` | `+16 -4` | `render.ts`, `src/components/scenes/render.ts` | Adapted | Bar chip adds `text-sm/8`. `ImagePromptBar.astro` model chip follows the new line box. |
| `src/ui/DockedPanel.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/ui/EndpointBadge.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/IconButton.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/MaskVersionEditButton.tsx` | `+60 -0` | `parts/MaskVersionEditButton.astro`, `app-video/VideoDetails.astro` | Adapted | New at the pin, `VersionPopover.astro` and the mask version rows mirror its Edit mask action. Mirror only. |
| `src/ui/MediaPlaceholder.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/Modal.tsx` | `+0 -0` | `parts/PreviewShell.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/OptionPopover.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. Mirror only. |
| `src/ui/Popover.tsx` | `+1 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/ui/Price.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/ProgressBar.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/ProgressMark.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/ProgressRing.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/RatioIcon.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/RetryImage.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/SegmentedControl.tsx` | `+1 -1` | `render.ts`, `src/components/Hero.astro`, `src/components/scenes/render.ts` | Kept | Updated at the pin, rendered or cited at build, no landing edit needed. |
| `src/ui/Slider.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/Spinner.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/Tooltip.tsx` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/accent-button.ts` | `+0 -0` | `Settings.astro`, `src/components/scenes/Settings.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/control-size.ts` | `+0 -0` | `app-video/VideoPrompt.astro`, `src/components/scenes/app-video/VideoPrompt.astro` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/form/Switch.tsx` | `+0 -0` | `render.ts`, `src/components/scenes/render.ts` | Kept | Unchanged since the old pin, rendered or cited at build, no landing edit needed. |
| `src/ui/menu-surface.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/pointer-drag-controller.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/segmented-control.ts` | `+1 -1` | — | No landing effect | Updated at the pin, transitive snapshot import, no landing scene or code path uses it. |
| `src/ui/use-image-source.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/use-pointer-close-focus.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/use-pointer-drag.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/warning-surface.ts` | `+4 -0` | — | Kept | New at the pin, added to the sync for Part B, no scene cites it yet. Mirror only. |
| `src/ui/zoom-math.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/ui/zoom-store.ts` | `+0 -0` | — | No landing effect | No landing scene or code path uses it. |
| `src/styles/tokens.css` | `+17 -1` | all scenes, generated `@theme` | Adapted | Regenerated from `src/app/globals.css` at the pin, adds amber and warning surface tokens. |
| `src/styles/glass.css` | `+17 -1` | all glass scenes, generated utilities | Adapted | Regenerated from `src/app/globals.css` at the pin, adds `@utility glass-warning`. |

## Landing code touched outside the snapshot

- `scripts/sync-app.mjs`: added the v17 `EXTRA_MODULES`, the matching `SOURCE_ONLY` mirrors (including `DetailsPanelHeader.tsx` for the moved panel header), and `@utility glass-warning` in the glass prelude.
- `src/app-deps.d.ts`: ambient declarations for the app-only packages the transitive snapshot now imports (`swr`, `swr/infinite`, `zustand`, `zustand/middleware`, `sonner`, `@tauri-apps/*`). The landing still ships none of them.
- `src/components/scenes/render.ts`: `generateButton` and `toolActionButton` drop the removed `discount` prop and pass `demo.tool: true`; setting chips use the new `SETTING_BADGE_CLASSES` values and order, with `RatioIcon` cited under the aspect chip.
- `src/components/scenes/app-video/VideoAction.astro`: tool button uses the boolean tool demo and drops the unused discount and tool verb plumbing.
- `src/components/scenes/parts/ImagePromptBar.astro`: drops the removed `discount` prop and follows the moved bar, controls, add-button and clear-button source lines and classes.
- `src/components/scenes/parts/HistoryModal.astro`: follows the moved modal body and details panel lines and the new width class.
- `src/components/scenes/app-video/VideoDetails.astro`: follows the moved header, settings, version list, edit strip and meta source lines and classes.
- `src/components/scenes/app-video/VideoGenerate.astro`: follows the moved model trigger, search, list and bar chip source lines and classes.
- `src/components/scenes/app-video/VideoPrompt.astro`: follows the moved prompt card, footer and clear button source lines and classes.
- `src/components/scenes/Blur.astro`: follows the moved blur panel and focus row source lines.
- `src/components/scenes/parts/ToolChoice.astro`: follows the moved option row source line.
- `src/components/scenes/parts/MaskLayers.astro`: follows the moved mask layer row and reference source lines.
- `src/components/scenes/parts/VersionPopover.astro`: follows the moved reference version row and column source lines and padding classes.
- `src/scripts/check-arrange.ts`: the DetailsPanel root moved from line 249 to line 208 at the pin.
- `docs/sync-audit.md`: regenerated by the sync.
