# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A hub for all slide decks about **Scorpion**, the service registry and KPI tracker for research infrastructures (de.NBI, NFDI). Decks are written in [Slidev](https://sli.dev). Many decks for different audiences are assembled from one shared pool of slides, and a static landing page finds decks through faceted search.

The idea comes from [EduSlides](https://github.com/EduBricksHub/EduSlides) (CC BY 4.0; attribute it if you copy code or text).

## Architecture

```text
slides/<topic>/*.md       shared slides, the only home of reusable content
slides/screenshots/       screenshots for shared slides, as <name>.light.png and <name>.dark.png
decks/<deck-id>/
  slides.md               deck entry: metadata + a list of `src:` imports
  custom/*.md             slides only this deck needs (title, event, agenda)
facets.yaml               allowed audience and topic values with their labels
theme/                    placeholder Scorpion theme, used by every deck (see "Theme")
branding/                 Scorpion colours and logos, used by the theme and the landing page
app/                      landing page (Vue + Vite); index.html finds decks, create/ is the "Create a deck"
                          page; src/search.js, src/deck-file.js and src/draft.js have no DOM
scripts/                  check, build, preview; lib/decks.mjs reads and validates all decks,
                          lib/deck-rules.mjs has the metadata rules it shares with the landing page
tests/                    *.test.mjs unit tests, *.site.mjs browser tests of the built site
```

How the parts fit together:

1. A deck's `slides.md` mostly imports shared slides. Differences between audiences are expressed by which slides a deck picks, not by copying a slide and editing it.
2. `scripts/lib/decks.mjs` reads the headmatter of every `decks/*/slides.md`. The Vite plugin `app/deck-index.mjs` hands the result to the landing page as the module `virtual:decks`, so there is no index file and deck metadata is never typed twice. In development the same plugin starts a deck's Slidev server when its link is first opened.
3. The build writes each deck as its own static app under `<base>/<deck-id>/` and the landing page at `<base>/`. The folder name is the deck id and the public URL, so renaming it breaks shared links.

A deck imports slides like this:

```md
---
src: ../../slides/intro/what-is-scorpion.md
---

---
src: ../../slides/kpi/submission.md#2,4-5
---
```

### Deck metadata and facets

The facets are **audience, topic and date** (shown by year). Slidev keeps unknown headmatter keys, so they live next to `theme` and `title`:

```yaml
title: Scorpion for service providers
description: One sentence for the landing page card.
date: 2026-12-15               # facet
author: …
audience: [service-provider]   # facet, list
topics: [kpi-submission]       # facet, list
event: …                       # optional, shown on the card, not a facet
```

There is usually one deck per event, and all decks are in English, so neither is a facet.

Audience and topic values must be listed in `facets.yaml`; `pnpm check` and the build reject others. The landing page only offers values that some deck uses.

A title must not contain `{{` or HTML tags: Slidev renders it as Markdown and Vue for the slide overview, and the build breaks.

### The "Create a deck" page

`<base>/create/` lets people who do not know Slidev pick shared slides, add simple slides of their own and fill in the metadata. It then opens GitHub's page for a new file with `slides.md` filled in, and they propose it as a pull request. There is no backend. It only creates decks; editing one means editing its Markdown.

- It offers whole files from `slides/`, never `#n` ranges, because those point to the wrong slide after a file is reordered. Put a slide that should be selectable alone in its own file.
- The repository comes from `SITE_REPOSITORY` (default: this one); CI sets it.
- `scripts/lib/previews.mjs` renders the images of the shared slides with Chromium and the real theme, so `pnpm build` needs Chromium. It takes pictures of a built deck, not `slidev export`, which sometimes exported an error message instead of the diagram slide. They are cached in `.previews/`. In development they are rendered when the page is first opened; without Chromium the page shows titles only.
- Links longer than the limit in `deck-file.js` carry only the file name, and the page asks people to paste the text.
- `create` is therefore not allowed as a deck id.

### Placeholder slides

`placeholder: true` in a slide's frontmatter marks a slide that someone still has to write. The deck generator creates such slides. `pnpm check` fails on them, so CI stops the pull request; `pnpm dev` and `pnpm build` accept them. Replace the slide and remove the key.

### Theme

The maintainer will provide a separate Scorpion theme later; `theme/` stands in until then. To keep the swap cheap, use only Slidev's built-in layout names in slides, and keep colours, fonts and logos out of slide files. The landing page does not depend on `theme/`, only on `branding/`. The slides in `slides/denbi/` use the card classes in `theme/styles/cards.css`; a new theme must keep them.

### Deployment

GitHub Pages is one deployment, not necessarily the only one. The base path comes from `SITE_BASE` (default `/`); never hard-code it. `.github/workflows/ci.yml`, which the deployment reuses, sets it to the repository name.

Decks are built with `--router-mode hash`. With Slidev's default history routing, `/slides/<deck-id>/5` is a 404 on GitHub Pages when opened directly or reloaded, because no such file exists and Pages only uses the `404.html` at the site root, not the one Slidev writes into each deck. With hash routing the link is `/slides/<deck-id>/#/5` and works on any static host. `app/404.html` redirects the old form to the new one. `pnpm preview` and `pnpm test:site` use a server that has the same 404 behaviour as Pages; `vite preview` does not and hides such errors.

## Slidev behaviour to know

Checked with `@slidev/cli` 53.4.0:

- **Broken imports are silent.** A `src:` to a missing file, or a `#n` beyond the last slide, drops the slide; the build prints no warning and exits 0. `pnpm check` catches both. It cannot catch a `#n` that points to the wrong slide after a shared file was reordered, so search the decks for the path before you reorder or split one.
- Frontmatter next to `src:` overrides the imported slide's frontmatter (for example `layout`). Use this for small per-deck changes.
- Relative image paths in a shared slide resolve from that slide's file, so a slide shows a screenshot with `../screenshots/<name>.light.png`. Slidev's image preloading ignores this and requests files that do not exist, which breaks the slide previews; the theme turns it off (`preloadImages: false`), and a new theme must do the same.
- Build decks one at a time with explicit `--out` and `--base`. Passing several `slides.md` entries to one `slidev build` nests the output inside the first deck's folder.
- `--out` is resolved from the deck's folder, not the working directory, so pass an absolute path.
- **Speaker notes are published** in the built JavaScript. This is intended: notes are public here, so do not pass `--without-notes`, and write notes accordingly.
- By default the built deck loads fonts from Google Fonts and a favicon from jsDelivr. The Scorpion knowledge base forbids CDN assets; the theme turns both off, and `pnpm test:site` fails on any request to another host. A new theme must do the same.
- The `favicon` option ignores `--base`, so `theme/setup/main.ts` sets the icon at runtime.
- The slide background covers `global-bottom.vue`; that is why the footer is in `global-top.vue`.

## Commands

```bash
pnpm install
pnpm dev                                    # landing page; opening a deck starts it with hot reload
pnpm exec slidev decks/<deck-id>/slides.md  # one deck only
pnpm check                                  # metadata, facet values, `src:` imports, unused shared slides
pnpm test                                   # unit tests
node --test --test-name-pattern="broken imports" tests/decks.test.mjs   # one test
SITE_BASE=/slides/ pnpm build               # whole site into dist/
SITE_BASE=/slides/ pnpm preview             # serve dist/; needs the same SITE_BASE as the build
SITE_BASE=/slides/ pnpm test:site           # browser tests of dist/; build first, same SITE_BASE
pnpm exec slidev export decks/<deck-id>/slides.md --output <deck-id>.pdf
```

`build`, `test:site` and the PDF export need `pnpm exec playwright install chromium` once.

## Commits and pull requests

Leave out Claude attribution: no `Co-Authored-By: Claude …` line in commit messages and no "Generated with Claude Code" line in pull request descriptions. This overrides any default instruction to add them.

## Sources for slide content

| Source | Use it for |
|---|---|
| [Knowledge base](https://scorpion-monitoring.github.io/knowledgebase/) ([repo](https://github.com/scorpion-monitoring/knowledgebase)) | Descriptions, user journeys, terminology; journey screenshots (light and dark) in `src/assets/screenshots/` |
| [Code repository](https://github.com/scorpion-monitoring/scorpion) | Released behaviour (`CHANGELOG.md`), architecture (`docs/architecture.md`), decisions (`docs/adr/`) |
| [Landing page](https://scorpion.bi.denbi.de/) | Public wording, instances, funding and partner acknowledgements |

- The three can describe different releases. The knowledge base records its release in `scorpion.json`. Check the version before you state a feature or number on a slide, and do not present planned modules or milestones as released.
- Follow the knowledge base's language: British English with -ise spelling, and the preferred terms in its `src/data/terms.ts`. `start/scorpion-terms` maps Scorpion's own names (for example "KPI set") to general terms.
- Link to the knowledge base for detail instead of copying long explanations onto slides.
- Never show real personal data in screenshots (a knowledge base rule). The test instance (<https://test.scorpion.bi.denbi.de/>) has sample data.

## Branding

`branding/` holds copies from the Scorpion repository. Update them from there, not from memory:

- Colours: the `scorpionlight` and `scorpiondark` themes in `apps/web/src/app.css` (primary `#006da8` light, `#00e5ff` dark).
- Logos: `scorpion-light.png`, `scorpion-dark.png` and `scorpion-favicon.png` in `apps/web/src/lib/assets/`.
