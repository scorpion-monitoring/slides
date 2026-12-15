# Scorpion slide decks

Slide decks about [Scorpion](https://scorpion.bi.denbi.de/), the service registry and KPI tracker for research infrastructures. The decks are written in [Slidev](https://sli.dev) and share one pool of slides. A landing page finds decks by audience, topic and date.

## Quick start

Needs Node 24 and pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm exec playwright install chromium   # once; the build renders slide previews with it
pnpm dev        # landing page; opening a deck starts it with hot reload
pnpm check      # metadata, facet values and slide imports
pnpm build      # whole site into dist/
pnpm preview    # serve dist/ the way GitHub Pages does
```

Set `SITE_BASE=/slides/` for `build` and `preview` to use a path other than `/`. Set `SITE_REPOSITORY` for `build` if **Create a deck** should propose decks in another GitHub repository.

## Add a deck

Without Slidev knowledge: open **Create a deck** on the landing page, choose slides, and propose the deck on GitHub.

By hand:

1. Create `decks/<deck-id>/slides.md`. Copy the first block (title, description, date, author, audience, topics) from `decks/scorpion-introduction/slides.md`.
2. Import shared slides from `slides/`. Put slides that only this deck needs in `decks/<deck-id>/custom/`.
3. Use audience and topic values from `facets.yaml`, or add new ones there.
4. Run `pnpm check`.

Speaker notes are published with the deck.

## Deployment

Every push to `main` publishes to GitHub Pages. This needs **Settings → Pages → Source: GitHub Actions** once.

## Credits

The idea of assembling decks from shared slides comes from [EduSlides](https://github.com/EduBricksHub/EduSlides).
