# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

There is no build, bundler, test suite, linter, or `package.json`. The site is plain HTML/CSS/JS served from disk.

```bash
python3 -m http.server 4173   # then open http://127.0.0.1:4173/
```

Port 4173 is the one used throughout this project's history. Always serve from the repo root — every asset path is relative.

## How work happens here

Mindy is a designer refining her own portfolio; the site is itself a work sample, so visual polish is the product. The loop is: she asks for a change, you make it, she previews and sends back annotated screenshots. Two things follow from that.

**Scope every change to the breakpoint band she named.** This is the single most repeated instruction in this project's history — "mobile only", "for desktop only", "tablet breakpoint ONLY", almost always with "don't change anything else" attached. Desktop has been signed off and is treated as frozen: *"Don't mess up the desktop experience when making these changes."* Put the change inside the media query for the named band; editing a shared base rule to fix mobile leaks into desktop and will be caught.

Breakpoint bands (they differ per file — match the file you are in):
- `index.html` / `about/index.html` — mobile `max-width:720px`, tablet `max-width:900px`, desktop `min-width:901px` (with `min-width:721px` rules for tablet-and-up).
- `wild-hawaii/index.html` — 1024 / 900 / 720 / 480; desktop means ≥1025px, and ~1200px is the reference width.

**Match effort to the size of the ask.** A color, a single value, a swap to an existing asset: make the edit and confirm in a line — no screenshots, no harness. Save verification rigor for layout and responsive work. Requests are frequently analysis-only ("don't make any changes, just share options", "without making any changes to code or css, review and make recommendations") — honor that literally. If you notice a *separate* problem while in a file (dead rule, unused asset, blocked font), mention it and stop; don't fix it unasked.

Consistency over novelty: a styling change (color, stroke, shadow, card treatment, icon badge) should be applied everywhere that element type appears, not just the section under discussion. No design feature that lives in exactly one place.

## Verifying responsive work

`--window-size=390,…` does **not** produce a 390px viewport — headless Chrome on macOS clamps the window to ~500px and crops the image, which looks exactly like broken CSS. Render narrow layouts by loading the page in a fixed-width `<iframe>` centered in a much wider window (`--window-size=900,…`), then crop to the iframe. Add `--allow-file-access-from-files` so the parent page can measure computed styles inside the frame.

For "don't change desktop" work, diff against a control copy with the change reverted, with animations, transitions, videos, and remote iframes frozen — the drifting orbs and marquee make every otherwise-identical capture differ. A control copy in the scratchpad needs `support.js`, `image-slot.js`, **and** `assets/` symlinked beside it; a missing `image-slot.js` renders every slot as a black box and reports a huge phantom diff. Sanity-check by diffing the live file against itself first.

Preview panes have repeatedly served stale content ("is the preview serving stale cache? i dont see half the content"). When something looks missing or malformed in a preview but not in Chrome, suspect the cache before chasing a CSS bug.

## Git

Remote is `github.com/mindycaito/portfolio` (private). Work lands on a topic branch named for the work (`wild-hawaii-before-after`, `responsive-fluid-pass`) and merges to `main` via PR. **Other sessions push to this remote**, so pull before starting rather than assuming local `main` is current. Push only when asked. Commit subjects read `Page or area: what changed` in lowercase prose (e.g. `Wild Hawaii: unify After list item styling`).

## The DC document format

Every page (`index.html`, every `<page>/index.html`, and the remaining `*.dc.html` drafts) is the same kind of document, exported from a design tool:

- `<script src="./support.js">` in `<head>` — a **generated** React-based runtime (`// GENERATED from dc-runtime/src/*.ts — do not edit`). The `dc-runtime` source is not in this repo; never hand-edit `support.js`.
- `<x-dc>` wraps the whole page template.
- `<helmet data-dc-atomics>` holds the Google Fonts links, `<script src="./image-slot.js">`, and **one `<style>` block that is the page's entire stylesheet**. There is no external CSS file.
- A trailing `<script type="text/x-dc" data-dc-script data-props="...">` defines `class Component extends DCLogic` with `componentDidMount()` / `renderVals()` — scroll reveals, carousels, and other interactions live there.

`support.js` parses that structure and mounts the template through React, which causes the biggest gotcha below.

`image-slot.js` defines the `<image-slot>` element used for every image well. Attributes: `shape`, `radius`, `mask`, `fit`, `placeholder`, `src`, `id`, `credit`, `credit-href`. A slot with no `src` draws a dashed placeholder outline; its shadow DOM exposes parts `frame`, `image`, `ring`, `empty`, `loading`, `credit`, so restyle through `image-slot::part(ring)` rather than editing the component.

## Pages

**Hand-authored site pages** — `index.html`, `about/index.html`. Class-based CSS, shared tokens (`--content-edge`, `.wrap`, `.fullbleed`), fluid `clamp()` type. `about/index.html`'s base CSS is a **verbatim copy** of `index.html`'s (a comment at the top of its `<style>` says so) — a change to a shared token or component on the homepage must be re-copied there.

**Design-tool exports** — `wild-hawaii/index.html`, `salty-babe-shop/index.html`, `sun-drenched/index.html`, `gostly-ai/index.html`, `contact/index.html` (design-tool exports; the old root `* Case Study.dc.html`, `about.html` and `contact.html` redirect stubs were removed, so only the folder URLs are served). **Drafts** — `Case Study Template.dc.html`, `Portfolio Home.dc.html`, `Portfolio Home Palette B.dc.html`, `Canvas.dc.html`. Layout lives in **inline `style=` attributes**; the `<style>` block mostly carries responsive overrides with `!important`.

Site graph: `index.html` → `about/`, `contact/`, `wild-hawaii/`, `salty-babe-shop/`, `sun-drenched/`, `gostly-ai/`; those pages link back to `../`. `Portfolio Home*.dc.html`, `Case Study Template.dc.html`, and `Canvas.dc.html` are drafts unreachable from `index.html`, linking only to each other.

## Gotchas that have cost real time

**Two copies of a `.dc.html` page; only one renders.** Some exports wrap the page in `<div class="dv-opts">` holding several `<div class="dv-opt">` design options. CSS hides `:first-child` and renders `:last-child` full-bleed, so every live rule is scoped `.dv-opts>.dv-opt:last-child …`. `wild-hawaii/index.html` is the only page shaped this way today: `#1a` is the dead alternate, `#1b` is live. Both copies hold near-identical markup, so a grep returns two hits and an edit can silently land on the dead one — no error, no visual change. Find the boundary with `grep -n 'class="dv-opt"'` and confirm your target line is after the last match. Do not trust remembered line numbers; the boundary moves every time CSS is added at the top of the file.

**`[style*="..."]` selectors never match in `.dc.html` pages.** React re-serializes inline styles when it renders (`repeat(3,1fr)` → `repeat(3, 1fr)`), so attribute-substring matches against the authored string always fail, silently. This once killed the entire mobile layer of the Wild Hawaii case study. Dead rules of this shape still remain in `salty-babe-shop/index.html` (7) and Wild Hawaii (1). Add a real class (the `wh-` prefix convention) and hook the rule onto that; class-, element-, and `nav`-based selectors are fine.

## Asset directories

`assets/` — final imagery referenced by pages, named `<project>-<role>.<ext>` (e.g. `wild-hawaii-gallery-turtle.jpg`), plus wordmark SVGs and `assets/fonts/`. `uploads/` — raw source media. `scraps/` — throwaway traces and experiments, referenced by no page.
