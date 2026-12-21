import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { buildZip, factRows, listAssets, pressText, type PressGame } from "../src/lib/press.ts";

const unzip = (zip: Uint8Array) => {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "zip-")), "kit.zip");
  writeFileSync(file, zip);
  execFileSync("unzip", ["-tq", file]);
  return {
    names: execFileSync("unzip", ["-Z1", file], { encoding: "utf8" }).trim().split("\n").sort(),
    read: (name: string) => execFileSync("unzip", ["-p", file, name], { encoding: "utf8" }),
  };
};

const game: PressGame = {
  slug: "demo",
  title: "Demo",
  pressKit: {
    factSheet: { developer: "Team STEP", storeLink: "https://example.com/buy" },
  },
};

const makePublicDir = (files: string[]) => {
  const root = mkdtempSync(path.join(tmpdir(), "press-"));
  for (const file of files) {
    const target = path.join(root, "games/demo/press", file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, file);
  }
  return root;
};

test("a game without a press folder has no assets", () => {
  assert.deepEqual(listAssets("demo", makePublicDir([])), {
    screenshots: [],
    "key-art": [],
    logos: [],
  });
});

test("only image files are listed, in name order", () => {
  const root = makePublicDir([
    "screenshots/b.jpg",
    "screenshots/a.png",
    "screenshots/.DS_Store",
    "logos/source.psd",
  ]);
  const assets = listAssets("demo", root);
  assert.deepEqual(assets.screenshots.map((a) => a.url), [
    "/games/demo/press/screenshots/a.png",
    "/games/demo/press/screenshots/b.jpg",
  ]);
  assert.deepEqual(assets.logos, []);
});

test("missing facts read TBA", () => {
  const rows = Object.fromEntries(factRows(game));
  assert.equal(rows["Developer"], "Team STEP");
  assert.equal(rows["Release date"], "TBA");
  assert.equal(rows["Store link"], "https://example.com/buy");
});

test("the zip holds the text and the images", () => {
  const zip = unzip(buildZip(game, makePublicDir(["key-art/cover.png"])));
  assert.deepEqual(zip.names, ["fact-sheet.txt", "key-art/cover.png"]);
  assert.equal(zip.read("key-art/cover.png"), "key-art/cover.png");
  assert.match(zip.read("fact-sheet.txt"), /https:\/\/example\.com\/buy/);
});

test("a kit with no images still produces a zip", () => {
  assert.deepEqual(unzip(buildZip(game, makePublicDir([]))).names, ["fact-sheet.txt"]);
});

test("the text file is built from the fact sheet alone", () => {
  const text = pressText({
    ...game,
    pressKit: {
      factSheet: {
        developer: "Team STEP",
        hook: "The hook.",
        description: "The story.\n",
        features: ["Radio"],
        trailer: { downloadUrl: "https://example.com/t.mov" },
        credits: ["Art - A"],
      },
    },
  });
  assert.match(text, /HOOK\n\nThe hook\./);
  assert.match(text, /DESCRIPTION\n\nThe story\./);
  assert.match(text, /FEATURES\n\n- Radio/);
  assert.match(text, /TRAILER\n\nhttps:\/\/example\.com\/t\.mov/);
  assert.match(text, /CREDITS\n\n- Art - A/);
});

test("empty press kit parts are left out of the text file", () => {
  assert.doesNotMatch(pressText(game), /HOOK|FEATURES|TRAILER|CREDITS|ABOUT THE STUDIO/);
});
