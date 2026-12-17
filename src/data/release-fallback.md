## 0.6.0 - 2026-12-16

Local image and video tools, a version stack for every edit, mask editing with any model, and many new models.

### Added

- **Tools.** Run Upscale, Remove background, Clean up, Restore, Blur background, Depth map and Smooth motion on any image or video from the Tools group in the model picker, the card menu, the viewer or a selection. Every tool action reads Generate, and the result is a new version of the item. A tool runs on the version shown in the viewer, uploaded files work as tool inputs, and a tool the version cannot run stays in the menu and says why.
- **Tool models.** Every tool offers Fast, Balanced, Quality and Anime model tiers where the role has them, downloads a missing model inline or in an upfront dialog with each pack's size and license, and lists the tool, model and settings in History.
- **Upscale** an image or a video 2x or 4x (Real-ESRGAN, with Fast, Quality and Anime tiers). Large images run in tiles.
- **Remove background** with Fast, Balanced or Quality (BiRefNet Lite), with a soft or hard edge, and save a PNG with transparency. On video it replaces the background with green.
- **Clean up** erases what you paint and blends the fill into the untouched pixels. Built-in Clean up previews the fill before you apply, and a custom ComfyUI workflow with UPAI Clean up appears in its model choices.
- **Restore** repairs faces (GFPGAN), removes noise (NAFNet) or colorizes a black-and-white photo, on images and on videos, frame by frame with smoothing over time.
- **Blur background** blurs by depth (Depth Anything V3 Small) and keeps the subject sharp. A large live preview shows the result, and moving Focus shows the depth as a field of dots.
- **Depth map** turns an image or a video into a grayscale depth map.
- **Smooth motion** makes a video smoother at 2x or 4x, or slows it to half speed.
- **ComfyUI tools.** Tool workflows from the ComfyUI pack (SeedVR2, BiRefNet HR, GMFSS, UPAI Clean up and UPAI Mask) appear in their tool or engine menus, under ComfyUI, next to the built-in engines.
- **Mask editing.** Paint numbered areas on an image, with brush, erase, shapes and click-to-select, then grow, shrink, feather or invert. Keep up to 8 areas and 50 undo steps, or export the mask as PNG. Give each area its own text and reference picture, and drag a picture onto an area to link it or onto empty canvas to add one. The prompt fills one line per area and keeps typed text when areas change. A mask draft survives a reload. A custom endpoint reports which mask tools it offers and the editor hides the rest. Any model can edit through a mask: it gets the form it supports, and the result is blended back so the rest of the image stays as it was. A mask edit lands as a version on the same item, with the model's raw output kept as a sub-version. A ComfyUI workflow with UPAI Mask appears in the mask model picker and uploads the mask with the job.
- **Versions.** Every edit joins one version stack on its item: pick the cover, compare with the previous version or the original, use any version as a reference or a tool input, or export every version. Hold `\` to compare with the parent or `Shift+\` with the original. Switching versions keeps zoom and pan, the original version cannot be deleted, and deleting a version with children asks first.
- **References.** Reference tiles and the start, end and tool input slots show a version chip when the item has more than one version, so the version you pick is the file the next job sends.
- **Selection.** The selection bar offers Reference, Upscale, Download, Delete and Clear. A single selected item offers Reference. Reference sends an item into the open tool input, and an item of the wrong media kind says which media the tool takes.
- **New models.**
  - Video: FLUX 3.1 Video, Seedance 2.5 Flash, Seedance 2.0 Mini, Gemini Omni 1.2 Flash, MiniMax H3 and Happy Wan.
  - Image: FLUX 3.1 Image, Nano Banana 3, Seedream 5.5, MiniMax H3 Image, and GPT Image 2.6 Flare and Sunburst.
- **Model icons** for each provider in the model picker, the Model card and the details.
- **Model downloads.** Built-in models download on first use, with progress, resume, license and size. Settings > Storage lists them, with Delete. The installer carries one copy of the ONNX runtime, and model packs stay out of the installer.
- **Engine device.** Settings picks Auto, CPU or GPU for local tools, and local models run on the fastest measured device.
- **Transparency.** Transparent images show a checkerboard behind them in the viewer, the version stack, the tiles and the picker. Saving a transparent image as JPEG is refused, so pick PNG or WebP.
- **Viewer.** Opens at once from the grid thumbnail, and a version shows its stage thumb until you zoom past 100%.
- **Glass setting:** Full, Light or Off. Linux offers Light and Off. Full drops to Light when frames run slow.
- **Jobs button** next to Filter, listing everything running or waiting (generations, tools and downloads), with its queue position and Cancel. A custom ComfyUI tool run shows the pack's queue position and progress. A second local run waits and names the tool that holds the queue.
- **Reconnect.** The app shows Reconnecting while the local server restarts, then resumes without a reload.
- **Short tour.** About links to the Unplatform website, and the first-open toast offers Show me and Not now.
- **Demo mode** replays recorded runs, so a demo needs no key and sends no request.

### Changed

- **Security:** the desktop background process inherits only allowlisted environment names, so secrets and mock switches stay out.
- **Deprecated models move to their successors.** Nano Banana 2, 2 Lite, Pro and the original move to Nano Banana 2.1. FLUX 3 Klein moves to FLUX 3.1 Image, GPT Image 2 to GPT Image 2.6 Sunburst, and Wan 3.0 Prime to Wan 3.0. The picker hides them, History keeps the old names and prices, and Reuse or Regenerate switches to the successor with a notice and Undo. Undo restores the old model for this draft.
- **Prices:**
  - Model rows show a starting price (`$0.03/s+`).
  - Generate shows the struck list price next to the final price when there's a discount.
  - Estimates count every input image a run sends.
  - Local runs show no price in the picker unless the endpoint sets one, and Free in History and details. Amounts under a cent keep three decimals, and a missing price shows Unknown.
- **History.** History filters by origin, so Tools entries sit apart from generations, and items are sorted by latest activity, so an item you just edited comes to the top.
- **Cancel:** a paid run can be cancelled only in the short grace window before it's sent. Local tools can always be cancelled, stop at once including video tools, and the next starts right away.
- **Errors** collect in one indicator with a readable message, and the raw text under Details.
- **ComfyUI endpoints** say when they serve no models, when a workflow is out of date and how to fix it, and when ComfyUI was reset or is older than supported.
- Closing the window quits the app on Windows and Linux. macOS keeps it running.
- **References.** A reference links through the native file dialog, an OS drop or a connected folder, and copies bytes only when no link is possible.
- **Local tools** run in their own processes at lower priority, so the app stays responsive while they work. A crash stops only that tool, and a tool running when the app quits stops instead of restarting.
- **Progress:** a run shows a ring and a percent only for real progress. Waiting, saving and unknown progress show one spinner.
- **Disk use.** Image tool runs write only the final result, so they wear the disk less.
- **Folder move:** the old downloads folder moves to videos once, and stored paths are repaired.
- **The interface:** a refreshed prompt bar, one control height per size, solid borders, stronger glass tints, and in-app confirmation dialogs instead of browser prompts. The web context menu is replaced outside text fields.

### Fixed

- Clearing the prompt, deleting an endpoint and stopping a paid job ask first.
- The image price estimate counts the prompt text the run really sends.
- Dragging across buttons and labels no longer selects their text.
- A card whose thumbnail fails shows a neutral placeholder.
- A preview thumbnail stays painted while the full image loads, so opening an image no longer flashes.
- A pending card stays still when reduced motion is on.
- Thumbnails on the hidden tab stay loaded, so switching tabs doesn't reload them.
- Muted text is easier to read on glass.
- A restart no longer reports an already finished job as done again.

### Known issues

- After several long video tool runs, the app keeps up to about 1.1 GB of memory until restart. A later version moves video decode and encode into its own process.
