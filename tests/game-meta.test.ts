import assert from "node:assert/strict";
import { test } from "node:test";
import { gameMeta } from "../src/lib/game-meta.ts";

const game = {
  slug: "demo",
  title: "Demo",
  subtitle: "Puzzle",
  description: "A demo game.\n",
  platforms: [
    { url: "https://store.example.com/demo", available: true },
    { url: "https://store.example.com/soon", available: false },
  ],
};

test("a game has its own title, description and cover image", () => {
  const meta = gameMeta(game);
  assert.equal(meta.title, "Demo | Team STEP");
  assert.equal(meta.description, "A demo game.");
  assert.equal(meta.image, "https://teamstep.io/og/games/demo.jpg");
  assert.equal(meta.jsonLd.url, "https://teamstep.io/games/demo/");
  assert.equal(meta.jsonLd.genre, "Puzzle");
  assert.deepEqual(meta.jsonLd.sameAs, ["https://store.example.com/demo"]);
});

test("unknown facts are left out of the search data", () => {
  const { jsonLd } = gameMeta(game);
  for (const key of ["datePublished", "offers", "gamePlatform", "screenshot"]) {
    assert.equal(key in jsonLd, false, key);
  }
});

test("facts and screenshots enrich the search data", () => {
  const { jsonLd } = gameMeta(
    {
      ...game,
      pressKit: {
        factSheet: {
          genre: "Indie",
          platforms: "Windows (Steam)",
          releaseDate: "9 November 2026",
          price: "5.99 USD",
          storeLink: "https://store.example.com/demo",
        },
      },
    },
    ["/games/demo/press/screenshots/a.jpg"],
  );
  assert.equal(jsonLd.genre, "Indie");
  assert.equal(jsonLd.gamePlatform, "Windows (Steam)");
  assert.equal(jsonLd.datePublished, "2026-11-09");
  assert.deepEqual(jsonLd.offers, {
    "@type": "Offer",
    price: "5.99",
    priceCurrency: "USD",
    url: "https://store.example.com/demo",
  });
  assert.deepEqual(jsonLd.screenshot, ["https://teamstep.io/games/demo/press/screenshots/a.jpg"]);
});

test("a vague release date is not published", () => {
  const { jsonLd } = gameMeta({ ...game, pressKit: { factSheet: { releaseDate: "Soon" } } });
  assert.equal("datePublished" in jsonLd, false);
});
