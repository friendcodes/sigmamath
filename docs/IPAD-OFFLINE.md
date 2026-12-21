# iPad standalone edition

The iPad edition is generated from the same source files as the main SigmaMath site. Do not edit `SigmaMath-Offline.html` by hand.

## What is included

- All question generators and topic data from `assets/`.
- KaTeX and its styles, bundled locally in the HTML.
- The full practice interface, hints, worked examples, step-by-step solutions, review list, tests, progress tracking, adaptive difficulty, custom topics and themes.
- No first-party CSS or JavaScript requests at runtime.
- No report form, report endpoint, CAPTCHA script or CAPTCHA endpoint.
- An iPad-only whiteboard with Apple Pencil/finger drawing, selectable colours, adjustable pen thickness, undo, clear, automatic local saving, a pixel eraser and a whole-stroke eraser.

The NumWorks calculator simulator is an external service. It opens when internet access is available; it is not bundled into the HTML.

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

The build script fails if a required asset reference is missing, if any first-party CSS/JS asset is left external, or if the CAPTCHA/report endpoints are still configured. The generated file should be opened in the target iPad preview after each material app change.
