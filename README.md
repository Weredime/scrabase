# <img src="static/brand/scrabase-mark.svg" alt="Scrabase logo" align="right" width="112">Scrabase

[![](https://img.shields.io/badge/website-scrabase.weredime.dev-a51d2d.svg?style=flat-square)](https://scrabase.weredime.dev)
[![](https://img.shields.io/badge/API-docs-3168cf.svg?style=flat-square)](https://scrabase.weredime.dev/docs)
[![](https://img.shields.io/badge/built%20with-SvelteKit-ff3e00.svg?style=flat-square&logo=svelte&logoColor=white)](https://svelte.dev)
[![](https://img.shields.io/badge/license-AGPL--3.0-blue.svg?style=flat-square)](LICENSE)

## About

Scrabase is an unofficial archive of [Scratch](https://scratch.mit.edu). It keeps profiles, projects, studios, comments and the discussion forums, along with every version of them it has seen, so you can look something up and see how it has changed.

This repository is the website. It's a static single-page app that gets everything from Scrabase's public JSON API at `/v1`. The API is documented at [scrabase.weredime.dev/docs](https://scrabase.weredime.dev/docs).

> [!NOTE]
> Only the website is open source. The crawler that collects Scrabase's data isn't, because of abuse. The data itself is still free to use through the [public API](https://scrabase.weredime.dev/docs).

Scrabase isn't affiliated with the Scratch Foundation.

<div align="center">

![Scrabase homepage](.github/readme-images/home.png)

</div>

### What's on the site

- **Forums**: every category, forum and topic, new posts and topics, and search across all posts.
- **Projects** and **Studios**: the newest ones, the most viewed, loved and followed, the fastest rising, and new comments.
- **Scratchers**: leaderboards for forum posts, comments, project views and followers, filterable by forum and country.
- **Insights**: year-by-year counts and records.
- **Search**: usernames, links, IDs and forum posts from one box.
- **Profiles, projects and studios**: their details, lists, comments and full change history.

### File structure

- `src/routes`: one folder per page, using SvelteKit's file-based routing.
- `src/lib/components`: shared UI, with a folder per area (`forum`, `project`, `studio`, `user`, `insights`, `wrapped`…).
- `src/lib`: API access (`api.ts`, `resource.svelte.ts`), links (`links.ts`), formatting, types and the HTML sanitiser.
- `static`: the logo and brand files, fonts and the favicon.
- `scripts`: a small server for trying out a production build locally.

## Development

You'll need Node 20.19 or newer.

```sh
git clone https://github.com/Weredime/scrabase.git
cd scrabase
npm install
npm run dev
```

The dev server runs at <http://localhost:5173> and talks to the live API, so you see real data without running anything else.

Other commands:

```sh
npm run check   # type-check (warnings count as failures)
./build.sh      # clean production build into dist/, with checks
node scripts/serve-dist.mjs   # serve dist/ locally
```

## Credits

Scrabase builds on the work of others, including [ScratchDB](https://scratchdb.lefty.one) by DatOneLefty, [ScratchPost](https://scratchpost.quuq.dev) by RedSpaceCat, [ocular](https://github.com/jeffalo/ocular) by jeffalo and [postpercent](https://github.com/rirurin/postpercent) by CatsUnited/Rirurin. Avatars and thumbnails come from Scratch, and projects play in [TurboWarp](https://turbowarp.org).

## License

The code is licensed under the [GNU Affero General Public License v3.0](LICENSE). If you run a modified version of this site for other people to use, you have to make your source code available to them.

The Scrabase name and logo (everything in `static/brand/`) are copyrighted by the Scrabase Project, therefore not under the AGPL. Please don't use them for your own version of the site. The Fredoka font in `static/fonts/` has its own license ([OFL](static/fonts/OFL.txt)).
