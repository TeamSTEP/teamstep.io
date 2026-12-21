# Game press kit: design (approved 2026-12-21)

## Intent
Give press and creators one page per game with copyable facts and downloadable assets.

## Goals
- Optional per game; every section and field within it is optional.
- One ZIP download of the kit, built from the same data as the page.
- Matches the landing page's visual style, kept simple.

## Non-goals
- Video files in the repo or ZIP (they are lossless and large): link to an external download.
- Gated access, analytics, CMS.

## Approaches
- **Chosen:** assets in `public/games/<slug>/press/`, ZIP generated at build time. Always matches the page.
- Hand-made ZIP hosted elsewhere: smaller repo, but drifts from the page.
- ZIP built in the browser: more client code, fragile for large files.

## Design
- Optional `pressKit` block in the game YAML. No block, no page.
- Images are discovered from `press/{screenshots,key-art,logos}/`, named `<slug>-<type>-<variant>`.
- Page at `/games/<slug>/press/`, ZIP at `/games/<slug>/press-kit.zip` (stored, uncompressed; no added dependency), linked from the game page.
- Shared studio bio, logo, press email (hello@teamstep.io) and socials in `src/site.config.ts`.
- Missing sections are hidden; unannounced fact sheet fields show "TBA".
- Copy comes from the Meltdown Steam page; anything it does not state is placeholder text.
- Unused Steam crops move to `art/steam/meltdown/`.

## Update: one page per game
The press page is now the game page at `/games/<slug>/`, for every game; `/press/` is removed.
All press kit content lives in `pressKit.factSheet` and renders as the `#press-kit` section.
`sections` in the game YAML is for custom widgets only (see README).
