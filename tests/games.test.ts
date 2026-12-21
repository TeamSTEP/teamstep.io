import assert from "node:assert/strict";
import { test } from "node:test";
import { toFeaturedStage, toGameLinks } from "../src/lib/games.ts";

test("the press kit button jumps to the press kit section", () => {
  const stage = toFeaturedStage({
    data: {
      slug: "demo",
      title: "Demo",
      subtitle: "Puzzle",
      description: "A demo.",
      platforms: [],
      pressKit: { factSheet: {} },
    },
  } as unknown as Parameters<typeof toFeaturedStage>[0]);
  assert.equal(stage.ctas.at(-1)?.href, "/games/demo/#press-kit");
});

test("each game card title maps to its game page", () => {
  const games = [{ data: { title: "Witch One", slug: "witch-one" } }];
  assert.deepEqual(toGameLinks(games as unknown as Parameters<typeof toGameLinks>[0]), {
    "Witch One": "/games/witch-one/",
  });
});
