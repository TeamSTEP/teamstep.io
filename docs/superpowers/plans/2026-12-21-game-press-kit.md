# Game press kit: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** Optional press kit page and ZIP download per game.
**Architecture:** `src/lib/press.ts` reads one game's text and asset folders; a static page and a static ZIP endpoint both use it.
**Tech Stack:** Astro 7 static output, a store-only ZIP writer (`src/lib/zip.ts`, no dependency), `node:test`.
**Spec:** `docs/superpowers/specs/2026-12-21-game-press-kit-design.md`

## Global Constraints
- Arrow functions only; comments only when code cannot say it.
- Every press kit section and field is optional; missing facts show `TBA`, missing sections are hidden.
- No video in repo or ZIP. Placeholders are written as `[Placeholder: …]`.
- Commit nothing unless asked.

## Review Focus
- Game with `pressKit` but no `press/` folder: page and ZIP build with text only.
- Stray files (`.DS_Store`, `.psd`) in asset folders: ignored.
- Game without `pressKit`: no page, no ZIP, no link.
- Empty asset folder: section hidden.
- Partial fact sheet: missing fields read `TBA`.

## Tasks

### 1. Assets
- [ ] Rename into `public/games/meltdown/press/{key-art,logos,screenshots}/`; move unused Steam crops to `art/steam/meltdown/`.

### 2. Data layer (`src/lib/press.ts`, `tests/press.test.ts`)
Produces: `listAssets(slug, publicDir?) -> Record<"screenshots"|"keyArt"|"logos", {file,url,path}[]>`,
`factRows(data) -> [label, value][]`, `pressText(data) -> string`, `buildZip(data, publicDir?) -> Uint8Array`.
- [ ] Failing tests for the Review Focus cases, then implement; `pnpm test`.
- [ ] Add `pressKit` schema to `src/content.config.ts`, studio bio to `src/site.config.ts`.

### 3. Page, ZIP route, content
- [ ] `src/pages/games/[slug]/press.astro`, `src/pages/games/[slug]/press-kit.zip.ts`, link from `[slug].astro`.
- [ ] Meltdown `pressKit` block from the Steam page; README section.
- [ ] `pnpm build`, inspect ZIP and built HTML.
