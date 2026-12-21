import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionSchema } from "../src/lib/game-sections.ts";

test("a known block is accepted", () => {
  const block = { type: "embed", title: "Store", url: "https://example.com/w", height: 190 };
  assert.deepEqual(sectionSchema.parse(block), block);
});

test("an unknown block type is rejected", () => {
  assert.equal(sectionSchema.safeParse({ type: "carousel", title: "x" }).success, false);
});

test("a misspelled field is rejected", () => {
  const block = { type: "list", title: "x", items: ["a"], itmes: ["b"] };
  assert.equal(sectionSchema.safeParse(block).success, false);
});

test("an embed can ask for its dark theme", () => {
  const block = { type: "embed", title: "Chart", url: "https://example.com/c", height: 1, theme: "dark" };
  assert.deepEqual(sectionSchema.parse(block), block);
});

test("press kit content cannot be written as a custom block", () => {
  for (const block of [
    { type: "facts", title: "x" },
    { type: "gallery", title: "x", folder: "logos" },
  ]) {
    assert.equal(sectionSchema.safeParse(block).success, false, block.type);
  }
});
