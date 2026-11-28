# Mindy Caito Portfolio Export

Portable static-site export of the current portfolio prototype.

## Main files

- `index.html` — main portfolio homepage
- `about/index.html` and `contact/index.html` — About and Contact
- `wild-hawaii/index.html` — Wild Hawaii case study
- `salty-babe-shop/index.html` — Salty Babe Shop case study
- `sun-drenched/index.html` — Sun Drenched case study
- `gostly-ai/index.html` — Gostly AI case study
- `Portfolio Home Palette B.dc.html` — editable mirror of the current homepage
- `assets/` — wordmarks, portraits, and local font files
- `uploads/` — project imagery and video source files
- `image-slot.js` and `support.js` — runtime used by the prototype's image slots and interactions

## Preview locally

From this folder, run:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`. The public pages use folder URLs like `/about/` and `/gostly-ai/`. Only the folder URLs are served: the old `about.html` and `* Case Study.dc.html` filenames no longer exist.

## New case-study skeletons

The Sun Drenched and Gostly AI homepage cards link to their case-study pages. Each includes image placeholders, project-specific writing prompts, and an interactive mobile preview of its separate prototype. Their shared layout and preview behavior live in `assets/case-study-skeleton.css` and `assets/case-study-skeleton.js`; image-slot IDs are unique to each project.

| Project | Prototype repository | Public prototype |
| --- | --- | --- |
| Sun Drenched | https://github.com/NicRios/sundrenched | https://nicrios.github.io/sundrenched/ |
| Gostly AI | https://github.com/NicRios/analyst-inside | https://nicrios.github.io/analyst-inside/ |

The prototypes are starter pages. Replace the prompts and image placeholders with approved project material as each case study develops.

## Importing into another tool

Import or upload the entire folder so relative asset paths remain intact. Use `index.html` as the homepage entry point. The project is plain HTML, CSS, and JavaScript and does not require a build step.
