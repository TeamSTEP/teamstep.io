import sharp from "sharp";

const SIZE = { width: 1200, height: 630 };

export const shareImage = async (poster: string | Buffer) => {
  const backdrop = sharp(poster).resize(SIZE).blur(30).modulate({ brightness: 0.5 });
  const art = await sharp(poster)
    .resize({ ...SIZE, fit: "inside" })
    .png()
    .toBuffer();

  return backdrop
    .composite([{ input: art }])
    .jpeg({ quality: 82 })
    .toBuffer();
};
