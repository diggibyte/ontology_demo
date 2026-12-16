# Genie Ontology · Stockholm Databricks User Group

Static, interactive session site for "Turning Business Knowledge into Trusted Context with Genie Ontology" (16 Dec 2026).
The look and feel (theme, icons, Stockholm skyline) is reused from the World Tour site.

## Structure
- `app/static/` – the deployable site (`index.html`, `styles.css` shared theme, `site.css` session components, `app.js`, `skyline.js`)
- `src/` – `index.template.html` plus the icon sprite and skyline partials; run `python3 src/build.py` to regenerate `app/static/index.html`
- `app/app.py` – zero-dependency static server (Databricks Apps compatible)

## Run locally
    cd app && DATABRICKS_APP_PORT=8765 python3 app.py   # http://localhost:8765

## Deploy as a Databricks App
    databricks bundle deploy -p <profile> && databricks bundle run dug_genie_ontology -p <profile>

## Publish on GitHub Pages
`.github/workflows/pages.yml` publishes `app/static` on every push to `main`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
Site URL: https://diggibyte.github.io/ontology_demo/

## Presenting
Slide mode is on by default: each chapter is split into sections, one per screen.
- → / PageDown / Space (or a presenter clicker): next section, then the next chapter
- ← / PageUp: previous section
- S: switch between slides and scrolling · F: full screen
- Deep links: `#/problem/2` opens chapter 01, section 2
A new slide starts at each `.page-head`, `.ig-head`, `.hero`, `.event`, `.topic-head`, `.callout`, `.gruber`, `.mv-split` or `.qa` block (see `SPLIT` in `app.js`).
