import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { buildZip, type PressGame } from "../../../lib/press";

export const getStaticPaths = async () => {
  const games = await getCollection("games");
  return games.flatMap(({ data }) =>
    data.pressKit
      ? [{ params: { slug: data.slug }, props: { game: { ...data, pressKit: data.pressKit } } }]
      : [],
  );
};

export const GET: APIRoute<{ game: PressGame }> = ({ props }) =>
  new Response(buildZip(props.game), {
    headers: { "Content-Type": "application/zip" },
  });
