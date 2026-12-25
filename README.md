# blueai.tech

Source for the BlueAI website. Plain HTML, CSS and JavaScript, with no build step.

- `index.html`: page content
- `styles.css`: design tokens first (color, type, space, motion), then one block per section
- `main.js`: navigation, the example task, the OpsFlow example, once-only motion and the contact form
- `404.html`, `robots.txt`, `sitemap.xml`: not-found page and search basics
- `assets/`: icons and the link-preview image

## Rules the page follows

- Motion comes from the tokens in `:root`: springs, durations, one stagger. It plays once, never loops, and is off when the visitor prefers reduced motion.
- The star only appears on a line, as a pointer. Red only means "this needs fixing".
- OpsFlow figures and screens are examples and keep their "Illustrative product view" caption.

## Preview locally

    python3 -m http.server 4173

Then open http://localhost:4173.

## Deploy

Hosted on GitHub Pages from the `main` branch. Every push to `main` redeploys the site.

## Still to do

- The contact form cannot send until the Web3Forms access key replaces `YOUR_ACCESS_KEY` in `index.html`.
