# blueai.tech

Source for the BlueAI website. Plain HTML, CSS and JavaScript — no build step.

- `index.html` — page content
- `styles.css` — design and motion
- `main.js` — interactions (nav, scroll reveals, counters, console and pipeline animations)

## Preview locally

    python3 -m http.server 4173

Then open http://localhost:4173.

## Deploy

Hosted on GitHub Pages from the `main` branch. Every push to `main` redeploys the site.

## Before launch

- Remove the temporary `noindex` robots tag in `index.html` when the domain points here.
- Put the Web3Forms access key into the contact form's hidden `access_key` field in `index.html` (replace `YOUR_ACCESS_KEY`).
