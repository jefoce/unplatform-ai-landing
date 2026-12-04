# App diff at 20ee806d

Old pin `932766c3`, new pin `20ee806d` on branch `0.6.0` (2026-12-02T19:36:52+02:00). The glass branch is merged into `0.6.0` at `c52bf615`. One row for every file changed under `src/` since the old pin. Diff stat is `git diff --numstat 932766c3..20ee806d -- src`.

Verdict: **updated** means the snapshot source text now carries the change (the scene rebuild is still pending). **not shown** means no landing element adopts this change, with the reason.

| File | Diff | Verdict | Reason |
|---|---:|---|---|
| `src/features/generator/generate/tool-bar-run.ts` | +21 -5 | not shown | `startToolBarRun` returns the record and a duplicate flag, no scene element |
| `src/features/generator/options/SettingsTrigger.tsx` | +3 -3 | not shown | trigger is `flex-1` and truncates, no scene element |
| `src/features/generator/panel/SettingsRow.tsx` | +1 -1 | updated | row drops `flex-wrap` and `justify-end`, keeps `gap-2` |
| `src/features/generator/panel/VideoToolSettings.tsx` | +1 -1 | updated | row drops `flex-wrap` and `justify-end`, keeps `gap-2` |
| `src/features/generator/panel/use-video-tool-bar.ts` | +8 -1 | not shown | duplicate run toasts `Already queued`, hook logic |
| `src/features/history/details/DetailsSettings.tsx` | +1 -1 | updated | settings row drops `justify-end` and gains `data-details-settings` |
| `src/features/history/details/ImageSettings.tsx` | +1 -1 | not shown | settings row drops `justify-end`, not vendored |
| `src/features/image-generator/ToolBarControls.tsx` | +1 -1 | not shown | image controls drop `justify-end`, `gap-2` becomes `gap-1` |
| `src/features/image-generator/use-tool-bar.ts` | +8 -1 | not shown | duplicate run toasts `Already queued`, hook logic |
| `src/features/tools/tool-run-guard.ts` | +20 -2 | not shown | active run must match version, engine, inputs and tool options |
| `src/server/edits/append-version.ts` | +12 -0 | not shown | server edit stack, not vendored |
| `src/server/fs/temp-dir.ts` | +56 -0 | not shown | server temp dirs, not vendored |
| `src/server/fs/temp-sweep.ts` | +35 -17 | not shown | server temp sweep, not vendored |
| `src/server/jobs/custom-endpoint-upload.ts` | +58 -0 | not shown | server upload repair, not vendored |
| `src/server/jobs/tool-job-payload.ts` | +84 -0 | not shown | server job payload, not vendored |
| `src/server/jobs/tool-new-item.ts` | +1 -1 | not shown | server queue, not vendored |
| `src/server/jobs/tool-reconcile.ts` | +94 -3 | not shown | server reconcile, not vendored |
| `src/server/jobs/tool-run-local.ts` | +4 -70 | not shown | server local run, not vendored |
| `src/server/jobs/tool-run-outputs.ts` | +11 -2 | not shown | server outputs, not vendored |
| `src/server/jobs/tool-run-remote.ts` | +18 -16 | not shown | server remote run, not vendored |
| `src/server/models/sweep.ts` | +39 -5 | not shown | server sweep model, not vendored |
| `src/server/paths.ts` | +46 -23 | not shown | server paths, not vendored |
| `src/server/providers/custom/body.ts` | +12 -2 | not shown | custom provider body, not vendored |
| `src/server/providers/custom/image.ts` | +8 -2 | not shown | custom image provider, not vendored |
| `src/server/providers/custom/video.ts` | +8 -2 | not shown | custom video provider, not vendored |
| `src/server/tools/blur-background/run.ts` | +2 -2 | not shown | blur tool run, not vendored |
| `src/server/tools/blur-background/subject.ts` | +8 -2 | not shown | blur subject inference, not vendored |
| `src/server/tools/mask/run.ts` | +1 -1 | not shown | mask tool run, not vendored |
| `src/server/tools/mask/upload.ts` | +3 -60 | not shown | mask upload, not vendored |
| `src/server/tools/matting/run.ts` | +1 -0 | not shown | matting run, not vendored |
| `src/server/tools/smooth-motion/run.ts` | +8 -2 | not shown | smooth run, not vendored |
| `src/server/tools/source-ref.ts` | +50 -0 | not shown | tool source ref, not vendored |
| `src/server/tools/video/frames.ts` | +17 -28 | not shown | video frames, not vendored |
| `src/server/tools/video/run-video.ts` | +14 -8 | not shown | video run, not vendored |

## Visible changes in 242fc110

- `DetailsSettings.tsx`: `<div className="flex flex-wrap justify-end gap-2">` becomes `<div data-details-settings className="flex flex-wrap gap-2">`.
- `ImageSettings.tsx`: `<div className="flex flex-wrap justify-end gap-2">` becomes `<div className="flex flex-wrap gap-2">`.
- `ToolBarControls.tsx`: `<div className="flex min-w-0 flex-wrap items-center justify-end gap-2" data-image-controls>` becomes `<div className="flex min-w-0 flex-wrap items-center gap-1" data-image-controls>`.
