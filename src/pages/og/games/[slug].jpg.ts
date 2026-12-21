import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import path from "node:path";
import { shareImage } from "../../../lib/og-image";

export const getStaticPaths = async () => {
  const games = await getCollection("games");
  return games.map(({ data }) => ({
    params: { slug: data.slug },
    props: { poster: data.media.poster },
  }));
};

export const GET: APIRoute<{ poster: string }> = async ({ props }) =>
  new Response(new Uint8Array(await shareImage(path.join(path.resolve("public"), props.poster))), {
    headers: { "Content-Type": "image/jpeg" },
  });
