# Many Shades of Jade

Static site implemented from the Claude Design deck
**“Many Shades of Jade – Site Mockups”**
([project](https://claude.ai/design/p/60d12feb-36cf-4d24-a6f5-ebcbc302beef)).

No build step, no dependencies. Plain HTML, one stylesheet, one script.

**Live:** <https://aous-mohamad97.github.io/many-shades-of-jade/>

## Deploying

GitHub Pages serves `main` at the repository root — pushing to `main` publishes.
There is no CI step and nothing to build.

```bash
git push
```

`.nojekyll` is present so Pages serves every file verbatim instead of running
Jekyll over it.

Every page currently carries `<meta name="robots" content="noindex">` because
the placeholder figures below are live. **Remove that tag from all seven pages
when the real content lands** — until then the site is reachable by link but
won't be indexed.

## Run it

```bash
node serve.mjs
```

Then open <http://localhost:4173>. `serve.mjs` is a ~50-line static file server
that exists only so you can browse over `http://` instead of `file://` — it is
not part of the site. Any static host (Netlify, Pages, S3, cPanel) can serve
this directory as-is.

## Which mockup this is

The deck offered two home-page directions. Turn 2 built every inner page in
**`1a` — “Portal”: dark base, pink→cyan gradient, logo orb as hero**, so `1a` is
what's implemented here. `1c`'s dark phone frame became the mobile breakpoint
rather than a separate page. `1b` (the pastel editorial direction) is not built.

| Page | From mockup |
| --- | --- |
| `index.html` | `1a` home, with `1c` as the mobile layout |
| `work-with-me.html` | `2a` Work With Me / Media Kit |
| `rabbit-hole.html` | `2b` The Rabbit Hole Journey |
| `travel-lifestyle.html` | `2c`, first card |
| `favourites.html` | `2c`, second card |
| `contact.html` | `2c`, third card |
| `privacy.html` | not in the deck — the footer links to it, so it exists as a shell |

## Files

```
index.html … privacy.html   pages (nav + footer are inlined per page)
assets/css/site.css         all styles — tokens at the top
assets/js/site.js           nav, filters, reveals, meters, form
assets/logo.jpg             the orb, from the design project
serve.mjs                   local preview server
.claude/launch.json         dev-server entry for the Claude Code Browser pane
```

## Design tokens

Everything reads from custom properties at the top of `site.css`:

```
--pink #E86BE8   --lilac #C6A8F5   --sky #A8D8F0   --mint #7FE7D0
--ink  #0A0A0E   --paper #F7F4F2
--display Playfair Display   --ui Manrope   --mono IBM Plex Mono
```

Sections pick a palette with one class: `.t-dark` (default), `.t-paper`,
`.t-pastel`. Each sets `--txt`, `--txt-soft`, `--txt-mute`, `--rule`,
`--surface` and the placeholder colours, so components work in any of the three
without per-section overrides.

## Swapping the placeholders in

Per the brief, every photo is a striped box labelled with what belongs there.

**Photos.** Replace the `div` with an `img` and drop the `ph` classes, keeping
the aspect-ratio class if you want the crop preserved:

```html
<!-- before -->
<div class="ph ph--pink ph--4x5"><span class="ph__label">portrait — you, Bali</span></div>
<!-- after -->
<img class="ph--4x5" src="assets/portrait-bali.jpg" alt="Jade in Bali" width="800" height="1000">
```

**Chapter videos** (`rabbit-hole.html`) — replace each
`.chapter__media` block with the embed; it's already a 16:9 box.

**Portfolio tiles** (`index.html`) — the grid and the filter chips take any
number of tiles. Add tiles with a `data-tags` value matching a chip's
`data-filter` (`travel`, `wellness`, `lifestyle`, `collab`) and filtering picks
them up with no JS changes. Same mechanism on `travel-lifestyle.html`
(`bali`, `wellness`, `lessons`).

**Brand logos** (`work-with-me.html`) — six `.logo-slot` spans to replace with
`img`s.

**Numbers.** Every stat, rate, percentage and view count in the deck was a
placeholder and still is: follower counts and engagement rate in
`index.html`, package prices and the audience percentages
(`--pct` on `.meter__fill`) in `work-with-me.html`, item counts in
`favourites.html`.

**Media kit.** The download button on `work-with-me.html` points at
`assets/media-kit.pdf`. That file isn't in the repo — drop it in and the button
works. It's the one link on the site that currently 404s.

## Contact form

`contact.html` has no backend. As shipped, submitting composes an email in the
visitor's mail client with the fields filled in, and the form says so. To use a
real handler, add an endpoint and the browser will POST normally instead:

```html
<form class="form" data-contact-form data-endpoint="https://…" method="post" action="https://…">
```

`site.js` steps aside as soon as `data-endpoint` is present.

## Decisions worth knowing about

- **Contrast.** Seven small mono labels (footer, scroll cue, logo slots,
  article meta, muted eyebrows, “coming soon” kicker) came in between 3.1:1 and
  4.2:1 in the mockup. Opacities were nudged (`.42`→`.48`) and the light-theme
  muted grey darkened (`#8a8a95`→`#6d6d78`) so all text clears 4.5:1. Nothing
  else about the palette changed.
- **No About page was designed.** “About Jade” in the nav points at the About
  section on the home page, and “Read my full story →” points at The Rabbit Hole
  (the chapter series is the long-form version). If you want a standalone About
  page, that's a new design.
- **Nav is the union of the mockups.** `1a` and `2b` showed different link sets;
  turn 0 listed a six-page nav. All seven destinations are in one bar, which
  collapses to a hamburger below 1024px.
- **Content is exactly what the deck specified** — four portfolio tiles, three
  journal posts, four chapters. Nothing was invented to pad the grids out.
- **Nav and footer are duplicated per page.** Seven pages, no build step. If it
  grows past ten, reach for includes or a static generator.

## Verified

Across all seven pages at 1440 / 1024 / 860 / 390px: no horizontal overflow, one
`h1` each with no skipped heading levels, all form inputs labelled, every
internal link resolving (except `assets/media-kit.pdf`, above), all text at or
above 4.5:1. Keyboard: skip link, visible focus rings, Escape closes the mobile
nav. `prefers-reduced-motion` disables reveals, meter animation and smooth
scrolling. Without JavaScript the mobile nav renders stacked and open rather
than behind a dead button.
