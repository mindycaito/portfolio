# Mindy Caito Portfolio Export

Portable static-site export of the current portfolio prototype.

## Main files

- `index.html` — main portfolio homepage
- `about.html` — about page (shares the homepage's CSS block; see note at the top of its `<style>`)
- `Wild Hawaii Case Study.dc.html` — Wild Hawaii case study
- `Portfolio Home Palette B.dc.html` — editable mirror of the current homepage
- `assets/` — wordmarks, portraits, and local font files
- `uploads/` — project imagery and video source files
- `image-slot.js` and `support.js` — runtime used by the prototype's image slots and interactions

## Preview locally

From this folder, run:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Importing into another tool

Import or upload the entire folder so relative asset paths remain intact. Use `index.html` as the homepage entry point. The project is plain HTML, CSS, and JavaScript and does not require a build step.

