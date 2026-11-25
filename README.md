# Hannah landing

Static HTML/CSS/JavaScript. No build step or package installation is required.

## Preview

From this directory run `python3 -m http.server 8080`, then open http://localhost:8080/. Production: https://hannah.vanthlabs.org/. GitHub Pages publishes the root of the main branch.

## vanthlabs/ — company site, option 3 (Grainy Gradients)

Branch `rebrand/grainy-gradients` only. A proposal for vanthlabs.org: the company page for every product, not just Hannah. Open http://localhost:8080/vanthlabs/ with the preview server above. Nothing outside `vanthlabs/` and this section changed.

- **Harmony between products.** Hannah (plum, lilac, ivory, Inter), Complia (ink, teal, brass, warm paper, Inter) and CoFinder (monochrome, Geist, the bird) keep their own palette, type and logo inside their showcases. Vanth Labs adds the light: one weather engine fixed behind the page eases into each product's palette while its section is in view (`data-weather` on each section, palettes in `main.js`). The light leans away from the text column and dims on narrow screens so body text keeps its contrast.
- **Motion.** The sky drifts (WebGL, 40% resolution, 30 fps cap, paused when the tab is hidden); hero type rises on load and the condensed line "breathes" on Bricolage's width axis; product tiles fan out on hover; scroll-driven entrances where `animation-timeline: view()` exists (visible at rest elsewhere); Hannah's recording plays only while on screen; Complia's card walks pending evidence → human signature → reviewed and approved; CoFinder's deck swipes. `prefers-reduced-motion` freezes all of it and keeps every state readable.
- **Without WebGL or JavaScript.** A CSS sky with the same stops (registered custom properties, so it still cross-fades); every section is complete without the script.
- **Files.** `index.html`, `styles.css`, `main.js`, `favicon.svg`; fonts self-hosted in `vanthlabs/fonts/` (Bricolage Grotesque, Instrument Sans, DM Mono, Geist; licences in `fonts/OFL.txt`); Complia's symbol inlined unchanged from `complia/interfaz/public/marca/simbolo-reverso.svg`; CoFinder's bird inlined unchanged from `cofinder-web/src/components/brand/cofinder-mark.tsx`. Hannah's recording and Inter come from `../assets/`, so copy those along if the folder moves to its own repository.
- **Copy.** Product claims are taken from each product's own site (Hannah's landing, Complia's portada, CoFinder's home). Complia and CoFinder showcase content is marked as fictitious or example.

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
