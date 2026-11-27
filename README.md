# Hannah landing

Static HTML/CSS/JavaScript. No build step or package installation is required.

## Preview

From this directory run `python3 -m http.server 8080`, then open http://localhost:8080/. Production: https://hannah.vanthlabs.org/. GitHub Pages publishes the root of the main branch.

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
