import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { shareImage } from "../src/lib/og-image.ts";

const poster = async () => {
  const stripe = await sharp({ create: { width: 400, height: 40, channels: 3, background: "#00ff00" } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 400, height: 400, channels: 3, background: "#ff0000" } })
    .composite([{ input: stripe, top: 0, left: 0 }])
    .png()
    .toBuffer();
};

test("the share image is a 1200x630 JPEG", async () => {
  const { width, height, format } = await sharp(await shareImage(await poster())).metadata();
  assert.deepEqual({ width, height, format }, { width: 1200, height: 630, format: "jpeg" });
});

test("the whole poster stays visible", async () => {
  const [red, green] = await sharp(await shareImage(await poster()))
    .extract({ left: 600, top: 10, width: 1, height: 1 })
    .raw()
    .toBuffer();
  assert.ok(green > 200 && red < 60, `top of the poster was cropped: ${red},${green}`);
});
