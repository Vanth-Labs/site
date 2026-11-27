# Hannah landing

Static HTML/CSS/JavaScript. No build step or package installation is required.

## Preview

From this directory run `python3 -m http.server 8080`, then open http://localhost:8080/. Production: https://hannah.vanthlabs.org/. GitHub Pages publishes the root of the main branch.

## vanthlabs/ — company site, option 3 (Grainy Gradients)

The company page for vanthlabs.org, covering every product, served from `/vanthlabs/` until it moves to its own domain. Hannah's own landing (the root of this repo) is untouched. Locally: http://localhost:8080/vanthlabs/ with the preview server above.

- **Products and harmony.** Complia (ink, teal, brass, warm paper, Inter), Hannah (plum, lilac, ivory, Inter), Kbit Slot (paper, ink, orange, Barlow Condensed and IBM Plex Mono) and CoFinder (monochrome, Geist, the bird) keep their own palette, type and logo inside their showcases. Vanth Labs adds the light: one weather engine fixed behind the page eases into each product's palette while its section is in view (`data-weather`, palettes in `main.js`). The light leans away from the text column and dims on narrow screens.
- **Hero.** A deck of cards with Complia as the face; Hannah, Kbit Slot, CoFinder and unnamed cards sit behind it and riffle now and then to show there are more projects. Hovering spreads the deck.
- **Lab.** `lab.js` draws a figure on the SMPL-X skeleton (the 55 rest joints and kinematic tree Hannah's frontend already ships in `src/retarget/smplxRest.json`) and poses it with per-joint rotations, fingers included. Views follow the usual pipeline picture: keypoints, skeleton, body. The body is an approximate surface in the style of an SMPL-X render (grey, quad grid), skinned to that skeleton: the SMPL-X mesh is non-commercial and not redistributable, and the action-library clips come from non-commercial mocap, so neither is used. Gestures are keyed by hand; a training slider blends random motion with them; wrists leave trails; drag or arrow keys turn it. Labelled as an illustration on the page. three.js r160 is vendored in `vendor/` (MIT) and loaded only when the section gets close.
- **Languages.** Spanish at `vanthlabs/` and English at `vanthlabs/en/`, linked by an ES / EN switch in the header and `hreflang` tags. Both pages share `styles.css`, `main.js` and `lab.js`; the few strings the scripts write (Complia's states, Kbit Slot's tasks, the lab's sentences) follow the page's `lang`. Edit copy in both `index.html` files.
- **Copy.** Plain and declarative, meant to be edited by hand. Product facts come from each product's own site; Kbit Slot's from its pitch notes (its repository is not on this machine). Complia, Kbit Slot and CoFinder showcases are marked as fictitious or example.
- **Motion and fallbacks.** Sky at 40% resolution and 30 fps, paused when hidden; scroll-driven entrances where supported; Hannah's recording plays only on screen; Complia's card walks evidence → signature → approval; Kbit Slot's grid moves one product at a time. `prefers-reduced-motion` freezes all of it. Without WebGL the sky falls back to CSS and the lab shows a sentence instead of the figure; without JavaScript every section is still complete.
- **Files.** `index.html`, `styles.css`, `main.js`, `lab.js`, `favicon.svg`, `vendor/three.module.min.js`; fonts self-hosted in `fonts/` (licences in `fonts/OFL.txt`). Complia's symbol and CoFinder's bird are inlined unchanged from their repositories. Hannah's recording and Inter come from `../assets/`, so copy those along if the folder moves to its own repository.

## Current scope

`index.html`, `landing.css`, `main.js`: approved ivory/plum landing, prioritizing Hannah's body language and desktop assistance. Current Vanth Encuentro endorsement. Final Hannah symbol remains open; compare both families at `../design/rebrand/comparacion-logos.html`.

The rejected avatar viewer, procedural greeting, VRM copy, Three.js bundle and tooling have been removed. The website shows existing product recordings. Avatar choice belongs to the app user, not to a fixed character sold by the landing.

## Page motion

The hero recording window and its HTML backing sheet settle in perspective as the visitor scrolls. Native CSS transforms plus one requestAnimationFrame per scroll update; no external library needed for this isolated effect. Mobile and reduced-motion preferences keep the composition static. No character rig or generated gesture runs in the browser.

References: [Motion scroll](https://motion.dev/docs/scroll) and [14islands progressive WebGL](https://github.com/14islands/codrops-scroll-rig-tutorial). Used as page-animation references; no template code copied.

## Product recordings

Existing files under `assets/media/`, with their previous-version appearance retained. Play on request, only one video at a time, pause hidden/offscreen. No JavaScript retains native video controls and every demo.

## Installation

Original installer URLs and command text unchanged. OS keyboard tabs select a dedicated Bash/PowerShell terminal panel with readable monospace text and its own copy button. Clipboard failure selects the command for manual copying. Without JavaScript all OS commands remain visible.

`styles.css` and the secondary `/about/`, `/brand/`, `404.html` pages remain outside this landing correction. Parent `.impeccable/review/correction/` holds development-only browser evidence.

## Check

`node --check main.js`. Browser checked at 1440px, 390px and 320px: viewer absent, video playback, demo selection, OS keyboard navigation, exact copied command, no-JS and reduced-motion paths, no horizontal overflow. Installers were not executed.
