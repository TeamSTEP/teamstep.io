# Team STEP landing site

Astro + Vercel marketing site for [teamstep.io](https://teamstep.io).

## Quick start

```bash
pnpm install
pnpm dev
```

Open the URL Astro prints (usually `http://localhost:4321`).

## Design system

See [`docs/design-system-workflow.md`](docs/design-system-workflow.md).

- **Published (default / CI / prod):** `pnpm ds:use-published` — needs a GitHub Packages token (`.npmrc.example`)
- **Local co-dev** (sibling `brand-assets` clone): `pnpm ds:use-local` → `pnpm dev:all`

## Adding content

### Games

1. Copy an existing file under `src/content/games/` (e.g. `meltdown.yaml`).
2. Fill in `title`, `slug`, copy, `phase`, `platforms`, and `media`.
3. Put art under `public/games/<slug>/` and point `media.poster` (and optional `loop` / `trailer`) at those paths.
4. Set `featured: true` on at most one game for the landing hero / featured stage. Use `sortOrder` for Quest Log order.

The game also gets a static page at `/games/<slug>/` from `src/pages/games/[slug]/index.astro` — no extra routing step. Its 1200×630 social share image is generated from `media.poster` at build time (`src/pages/og/games/[slug].jpg.ts`).

Schema lives in `src/content.config.ts`.

### Game page blocks

The header (title, cover, description, store buttons) and studio contact are automatic. Custom widgets come from `sections` in the game's YAML, shown in the order listed. Each block needs a `title`.

| `type` | Fields |
| --- | --- |
| `text` | `lead`, `body` |
| `list` | `items` |
| `video` | `url` (embeddable player URL), `downloadUrl` |
| `links` | `items`: `label`, `url`, optional `platform` (`bluesky`, `youtube`, `reddit`, `steam`, `discord`) for an icon |
| `embed` | `url`, `height`, optional maximum `width`, optional `theme: dark` for embeds that have a dark version |
| `html` | `code`: a raw snippet. It runs any script it contains, so only paste ones you trust |

A new block type needs a schema in `src/lib/game-sections.ts`, a component in `src/components/game/sections/`, and a line in `GameSections.astro`.

### Press kits

Add `pressKit.factSheet` to a game's YAML to show a press kit section at `/games/<slug>/#press-kit`, with a ZIP at `/games/<slug>/press-kit.zip`. All press kit content goes here, not in `sections`. Every game uses the same fields, all optional:

- Table rows (missing ones show `TBA`): `developer`, `publisher`, `genre`, `platforms`, `releaseDate`, `price`, `modes`, `languages`, `website`, `storeLink`
- `hook`, `description`, `features` (list), `credits` (list)
- `trailer`: `embedUrl`, `downloadUrl`

Gallery images are picked up from folders. Name them `<slug>-<type>-<variant>`:

```
public/games/<slug>/press/
  screenshots/   6–12 gameplay shots, 1920×1080 or larger, no watermarks or promo text
  key-art/       <slug>-key-art-titled-landscape, -titled-portrait, -textless-wide
  logos/         transparent PNG/SVG: <slug>-logo-on-dark, <slug>-logo-on-light
```

Host trailers elsewhere and set `trailer.downloadUrl`. The studio bio and contact come from `src/site.config.ts`. Run `pnpm test` to check the page data and ZIP code.

### Pages

- Landing composition: `src/pages/index.astro` (sections + site knobs from `src/site.config.ts`).
- New static route: add `src/pages/<name>.astro` (or a folder with `index.astro`).
- Dynamic routes: add `src/pages/.../[param].astro` with `getStaticPaths`, same pattern as games.
- Shared chrome (layout, meta): `src/layouts/BaseLayout.astro`.

### Feeds (BBS board)

Tabs are driven by a registry — you do not touch the design system package.

1. **List source** (API-backed, e.g. Bluesky / YouTube / Substack):
   - Add a fetcher in `src/lib/feed/` that returns `BBSItem[]`.
   - Register it in `src/lib/feed/fetchers.ts`.
   - Add a `kind: "list"` entry to `FEED_SOURCES` in `src/lib/feed/sources.ts` (labels, icon, optional list layout).
2. **Iframe source** (e.g. Discord widget):
   - Add a `kind: "iframe"` entry with `buildSrc()` (and `title`) in `FEED_SOURCES`.
3. Put handles / channel IDs / server IDs in `src/site.config.ts` when the fetcher or embed needs them.

The client island is `src/components/SignalBoard.tsx`; the proxy is `GET /api/feed?source=<id>`.

Substack already has a fetcher — enable it by adding a tab entry in `FEED_SOURCES`.

The Reddit tab lists the latest posts and comments of `site.social.reddit.username`. Reddit no longer serves RSS or logged-out JSON, so the fetcher uses the OAuth API with an app-only token: set `REDDIT_CLIENT_ID` and `REDDIT_CLIENT_SECRET` (locally in `.env`, in production as Vercel environment variables) from a Reddit app approved for Data API access. Without them the tab shows the retry state.

## Stack

- Astro 7 (static pages + `/api/feed` on Vercel)
- `@teamstep/design-system` (React components / tokens)
- Content: YAML collections under `src/content/`
