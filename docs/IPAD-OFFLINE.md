# iPad standalone edition

The iPad edition is generated from the same source files as the main SigmaMath site. Do not edit `SigmaMath-Offline.html` by hand.

## What is included

- One self-contained HTML file. Open it from OneDrive or Files on the iPad with no internet connection.
- All question generators and topic data from `assets/`.
- KaTeX and its styles, bundled locally in the HTML.
- All 1,191 TMUA image questions (332 past-paper images and 859 Mega bank Paper 1 images) embedded as base64 WebP data URIs, so TMUA image questions display offline.
- The full practice interface, hints, worked examples, step-by-step solutions, review list, tests, progress tracking, adaptive difficulty, custom topics and themes.
- The site fonts (Fraunces and Outfit, variable WOFF2) embedded as base64 data inside the HTML, so headings and body text match the live site offline. Font files and their SIL Open Font Licence texts live in `scripts/fonts/`.
- No first-party or third-party CSS, JavaScript, font or iframe requests at runtime.
- No report button, report form, report endpoint, CAPTCHA script or CAPTCHA endpoint.
- No NumWorks calculator button or popup. The simulator is an external service and is not bundled, so the offline edition hides it.

## Whiteboard

Every question card has a **Whiteboard** button in its header. The whiteboard is the same shared module as the website (`assets/whiteboard.js` and the whiteboard styles in `assets/styles.css`), so drawings behave the same online and offline. It opens full screen and is saved locally on the device.

- **Question:** the current question sits in the middle of the board, behind your ink, like a picture on the board. **Question** shows or hides it.
- **Draw:** pen, highlighter, pixel eraser and whole-stroke eraser.
- **Shapes:** line, arrow, rectangle, ellipse, text labels and a pan tool. Hold the right mouse button (or the middle button) and drag to pan with any tool. The mouse wheel also pans.
- **Colours and size:** seven colours, pen thickness and eraser size sliders.
- **Pictures:** **Add image**, paste with Ctrl+V, or drag an image onto the board. **Select** moves and resizes a picture with the corner handles. **Crop** crops the selected picture. **Delete** removes it.
- **Paper:** plain or graph paper, with a grid-size slider for the graph paper.
- **View:** zoom in, zoom out and reset view (40%–400%). Trackpad pinch or Ctrl/⌘ + scroll zooms around the pointer. Two fingers pan and pinch-zoom on a touch screen.
- **History:** undo and redo for strokes, shapes, text, pictures, crops and erases. **Clear** asks for a second tap. Esc closes the board.
- **Input:** Apple Pencil, mouse or a finger draws. Two fingers pan and pinch-zoom.
- **Saving:** each question has its own board, keyed by question code. Boards are stored under `sigmamath_whiteboard_v3`. Older `sigmamath_web_whiteboard_v1` and `sigmamath_ipad_whiteboard_v2` (and v1) drawings are migrated on first load. Corrupt or incomplete saved items are discarded.

## TMUA preparation

The TMUA section has three separate question sets:

- **Real TMUA questions (360):** all questions from the 2016–2023 and Specimen past papers. 28 are written out in full with hints and worked solutions; 332 are shown as the original question images and marked against the official answer key. Click or tap an image to open the lightbox.
- **Mega bank (Paper 1) (859):** all Paper 1 topics from the Mega TMUA Question Bank, shown as original question images and marked against the answer key. A question can have more than one topic tag. Click or tap an image to open the lightbox.
- **Practice questions (generated):** 330 easier local questions with full worked solutions. The 28 written-out real questions also have parametric templates, used by **New practice question**.

Every question has an optional **3:45 timer** that starts when the question loads. Use the **Timer on / Timer off** buttons to turn it on or off. **Pause** stops it and hides the question and options. The timer also pauses automatically when the tab or window loses focus. Each question card has **Whiteboard** and **Present** buttons, and the whiteboard shows the current TMUA question in the middle of the board.

## Settings

The gear button in the top bar uses the same `.icon-btn` style as the theme button. The dialog uses the site's colour tokens, display and body fonts and card shadow, and works in light and dark themes.

- **Progress:** back up progress as JSON and restore from a backup file. Restoring replaces `alevel_maths_v1` and reloads the app.
- **Whiteboard:** open the whiteboard for the current question or clear the board and the current question's annotations.
- **Updates:** optional online version check against the published HTML, only when you press **Check for updates**. No network request is made when the page loads. Offline, it reports that the app still works. A newer build shows a download link; you replace the HTML file in OneDrive yourself.
- **Keyboard:** Esc closes the dialog, Tab stays inside it, and focus returns to the settings button when it closes.

## Build and publish

Run from the repository root:

```sh
SOURCE_SHA="$(git rev-parse HEAD)" node scripts/build-offline.mjs
```

This writes `SigmaMath-Offline.html` in the repository root. The GitHub Actions workflow runs on relevant pushes to `main`, then publishes the generated file to the root of the `ipad-offline` branch.

Published file:
`https://github.com/friendcodes/sigmamath/blob/ipad-offline/SigmaMath-Offline.html`

## Progress and updates

SigmaMath stores progress under the existing `alevel_maths_v1` local-storage key. Keeping that key unchanged allows the updated edition to reuse the same browser storage when the preview environment shares its storage origin.

The standalone page also provides **Back up progress** and **Restore backup** controls. A backup is a JSON file containing the saved app state. Before replacing the HTML file, export a backup if you want an additional safeguard. After opening the replacement, use Restore backup if the preview environment does not retain the previous browser storage.

The updater checks the published HTML version when the device is online. If a newer build exists, it offers a download link. It cannot silently overwrite a file stored in OneDrive: download the replacement HTML and replace the old file in OneDrive yourself. The learning app itself continues to work offline.

## Verification

The build script fails if:

- a required asset or embedded font file is missing;
- index.html no longer references an asset the build expects to inline;
- any first-party CSS/JS asset, Google Fonts request, external script, external stylesheet, external iframe or external media source remains;
- the CAPTCHA script or report/CAPTCHA endpoints remain configured;
- the report modal, offline version meta, settings dialog, progress tools, whiteboard tools, embedded TMUA images or the TMUA image lightbox are missing.

After each build, the generated file should be opened in the target iPad preview and on a desktop browser.


### HTML filtering implementation

The build script validates the generated HTML before writing the standalone file. It removes `script` and `style` raw-text elements with the `stripRawTextElements` scanner in `scripts/build-offline.mjs`, then performs its markup checks. The scanner handles tag-name boundaries and closing tags explicitly; keep this logic in sync with any changes to the build validation. Do not replace it with a regular-expression-based HTML parser.
