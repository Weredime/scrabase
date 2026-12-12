# Scrabase web app

The browsable front end of **Scrabase**, an unofficial archive and statistics site for
[Scratch](https://scratch.mit.edu). It is a static single-page app at
<https://scrabase.weredime.dev>, and it reads data **only** from the same-origin JSON
API at `/v1` (documented at `/docs`). Images (avatars, thumbnails) load from Scratch's CDN.

Scrabase is an independent project, not affiliated with the Scratch Foundation.

## Pages

The app is served at the site root. Old `/app/...` links redirect to the same path without `/app`.

| Path | What it shows |
|---|---|
| `/` | "Jump to" box (username, ID, or pasted scratch.mit.edu link), live index counts over the `/v1/live/counts` WebSocket with "+N a minute" growth, teasers for Leaderboards, Forums and Statistics |
| `/users/[username]?tab=` | Profile header (avatar, rank, country, joined, Scratch Team badge), featured project, About me, What I'm working on; tabs: `projects`, `favorites`, `studios` (by relation), `followers`, `following`, `comments`, `forum` (per-forum counts and ranks, running-total chart with day/week/month and forum filter, recent posts and topics), `history` |
| `/projects/[id]?tab=` | Title, thumbnail, author, remix lineage, stats, instructions, notes; stats-over-time small multiples; tabs: `remixes` (whole tree, indented, or direct only), `studios`, `comments` (expandable replies), `history` |
| `/studios/[id]?tab=` | Header, description; tabs: `projects`, `members` (host / managers / curators), `followers`, `comments`, `history` |
| `/forums` | Categories and forums with topic and post counts |
| `/forums/[forumId]?page=` | Topic list (sticky first), numbered pagination |
| `/forums/topic/[topicId]?page=` | Posts, 20 per page as on Scratch, with sanitised HTML and a link to each post's revisions |
| `/forums/post/[postId]` | One post plus every recorded revision |
| `/leaderboards?forum=` | All-forums leaderboard, or one forum's via the picker; magnitude bars |
| `/stats` | Yearly column charts for forum posts, topics, comments and new users; the current year is lighter and marked partial |

There is no search endpoint, so the jump box only does exact matches. A bare number is
ambiguous, so the box offers it as a project, studio, topic or user.

Every object view handles four states. **Unknown** objects (404) get a friendly message and
a link to look on Scratch. **Stubs** (`_meta.last_scraped` is null) show what's known plus a
"Not crawled yet" badge. **Deleted** objects get a "Deleted on Scratch" badge. Failures show
the error with a **Try again** button. Loading states use skeletons.

## Commands

```sh
npm install          # or: npm ci
npm run dev          # http://localhost:5173/ (Vite proxies /v1, /docs and the WebSocket to the live API)
npm run check        # svelte-kit sync + svelte-check, warnings are failures
npm run build        # static output in dist/
./build.sh           # clean, reproducible build into dist/ with sanity checks (see below)
node scripts/serve-dist.mjs [port]   # serve dist/ locally: SPA fallback, /v1 proxied
```

`build.sh` uses the `node` on PATH if it is new enough for Vite 8 (`^20.19` or `>=22.12`).
Otherwise it downloads a pinned Node into `./.node`. It then runs `npm ci`, `svelte-check`
and the build. It fails if `dist/index.html` or the hashed entry chunks are missing, if anything still references the old `/app/` prefix,
or if anything points at localhost.

`scripts/serve-dist.mjs` also has a test-only `/__viewport?w=390&h=…&src=/…` page that
wraps the app in an iframe of exact size. Headless Chrome won't make windows narrower than
about 500px, so this is how the 390px screenshots were taken.

## Stack and dependencies

All are dev dependencies, pinned exactly in `package.json` and `package-lock.json`.
Nothing ships at runtime except the compiled app.

| Package | Version |
|---|---|
| `@sveltejs/kit` | 2.70.4 (latest 2.x) |
| `svelte` | 5.59.2 (runes) |
| `@sveltejs/adapter-static` | 3.0.11 |
| `@sveltejs/vite-plugin-svelte` | 7.3.2 |
| `vite` | 8.4.0 |
| `svelte-check` | 4.7.8 |
| `typescript` | 6.0.3 |

There's no UI framework, no CSS framework and no chart library.

## Architecture

```
src/
  app.html, app.css          shell + design tokens (light/dark) and shared classes
  routes/                    one thin +page.svelte per URL; ssr/prerender off (+layout.ts)
  lib/
    api.ts                   fetch wrapper: relative /v1 URLs, timeouts, {error} parsing, 60s memo cache
    resource.svelte.ts       Resource<T> (one object) and Paged<T> ("Load more" by offset), rune-based
    live.svelte.ts           /v1/stats + /v1/live/counts WebSocket with backoff, falls back to polling
    links.ts                 every internal URL, built with resolve() from $app/paths
    jump.ts                  parses the jump box input
    sanitize.ts              allowlist sanitiser for forum HTML
    format.ts, chart.ts, types.ts
    components/              shared UI, charts, and per-area folders (user/, project/, studio/, forum/)
```

**Routing and base path.**
- The app has no base path, and adapter-static writes a SPA with `fallback: 'index.html'`.
- `+layout.ts` turns off SSR and prerendering, so every route renders in the browser from
  that one shell.
- Internal links go through `links.ts`, which calls `resolve('/users/[username]', …)`, so
  the route IDs are type-checked. The only link to the API's own pages is `/docs`.
- API calls use relative `/v1/...` URLs. In development, Vite proxies `/v1` (including the
  WebSocket) to the live API.

**Data loading.**
- Each route renders a view component inside `{#key id}`. The view creates its `Resource` or
  `Paged` loaders when it initialises, and they abort their requests when it is destroyed.
- Tabs are URL state (`?tab=`), so they can be linked to and are real `<a>` links.
- A tab's lists load only when the tab opens.
- List pages use "Load more" with `offset`. Forum topic and post lists use numbered pages,
  as Scratch does.
- Responses are memoised for a minute, so switching tabs doesn't refetch.

## Design decisions

- **The Scratch 3.0 website's design language, in dark red.** It borrows the language, not
  the brand:
  - a solid coloured 50px nav bar
  - a centred 942px column
  - a pale tinted page (`#fbf1f2`)
  - white rounded "boxes" with a header strip
  - pill buttons and pill tabs
  - "Helvetica Neue", Helvetica, Arial
  - thumbnail grids with title and owner under each
  - a profile header with avatar, name and a meta row

  It uses no Scratch logo, cat, sprites, wordmark styling, images or CSS. The wordmark is
  plain bold "Scrabase".
- **Tokens on `:root`.** Dark mode follows `prefers-color-scheme`, with a `data-theme`
  override hook. It uses dark tinted surfaces, and `#f26d6d` for accents and chart marks.
  The brand red `#a51d2d` is the light-mode series colour.
- **Charts are hand-rolled SVG and follow the dataviz method.** Every chart is single-series
  in brand red, so no categorical palette was needed. Each chart has:
  - one y-axis, with a 0 baseline for columns
  - columns at most 24px wide, with 4px rounded tops and square bases
  - 2px lines
  - hairline solid gridlines
  - direct labels only on the peak and the latest value, with a surface halo so labels never
    collide with columns
  - a tooltip on every mark (crosshair for lines; keyboard via focus and arrow keys)
  - a **Table** view for every chart
  - text in ink tokens, never in the series colour

  Project views, loves, favorites and remixes differ by orders of magnitude, so they are four
  small multiples rather than a dual-axis chart. The partial current year is drawn at reduced
  opacity and marked `*`.
- **Forum HTML is sanitised** before `{@html}`, using an allowlist:
  - `<script>`, `<style>`, `<iframe>`, forms and the like are removed.
  - Unknown tags are unwrapped.
  - Only `href`, `src`, `alt`, `title`, `bb-*` classes and `text-align`/`color` styles
    survive.
  - URLs must be http(s).
  - Links to scratch.mit.edu users, projects, studios, topics and posts are rewritten to the
    matching Scrabase page.

  Bios, notes and comments are plain text. Their URLs and @mentions are linked by building
  text nodes, never via HTML.
- **Accessibility.**
  - Semantic landmarks and a skip link.
  - Visible `:focus-visible` rings.
  - Alt text on content images; decorative thumbnails beside a text link are hidden from
    assistive tech.
  - `aria-current` on nav, tabs and pagination.
  - The line chart is a keyboard `slider`.
  - The live counts update visually every tick, but screen readers get an `aria-live`
    summary at most once a minute, so they aren't flooded.
- **Avatars for bare user references.** Comments, posts and leaderboards only give
  `{id, username}`, so their avatars use Scratch's CDN URL pattern
  (`cdn2.scratch.mit.edu/get_image/user/{id}_60x60.png`), the same host and pattern as the
  API's `avatar_url`.
- **Honest data.**
  - "Comments" and "New users" on the stats page say they only cover what has been
    archived so far.
  - Studio "added at" times are not shown, because they record when the link was first
    archived, not when it was made.
  - If the remix tree times out on the server, the page offers direct remixes only.
