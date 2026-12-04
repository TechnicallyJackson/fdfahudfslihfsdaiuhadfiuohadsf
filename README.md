# TechTools Simulations

A static, browser-based collection of interactive learning simulations:

- Sorting algorithms: bubble, insertion, and merge sort.
- Binary, decimal, and hexadecimal number systems.
- Logic gates and truth tables.
- Sound waves, frequency, and waveform timbre.
- Flexbox and CSS Grid layout.

Open `index.html` in a browser to explore the simulations. No build step, server, or dependency installation is required. The site can also be published directly with GitHub Pages.

## Developer preview

On the simulations hub, type `key` and enter the developer key in the prompt to open `dev.html`. The key is set in `assets/hub.js` as `DEV_MENU_KEY`. The page uses a short-lived cookie as a convenience gate; it is client-side only and is not security for sensitive content.

To preview a manually added simulation, place its HTML file under `simulations/` and open `dev.html?src=simulations/your-file.html`. The preview iframe is sandboxed and has no upload control.
