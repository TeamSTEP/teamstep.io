import { site } from "../site.config.ts";
import type { PressKit } from "./press.ts";

export interface MetaGame {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  platforms: { url: string; available: boolean }[];
  pressKit?: PressKit;
}

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

const isoDate = (date = "") => {
  const [, day, monthName, year] = date.match(/^(\d{1,2}) (\w+) (\d{4})$/) ?? [];
  const month = MONTHS.indexOf(monthName?.toLowerCase() ?? "") + 1;
  return month ? `${year}-${String(month).padStart(2, "0")}-${day.padStart(2, "0")}` : undefined;
};

const offer = (price = "", url?: string) => {
  const [, amount, priceCurrency] = price.match(/^(\d+(?:\.\d+)?) ([A-Z]{3})$/) ?? [];
  return amount ? { "@type": "Offer", price: amount, priceCurrency, url } : undefined;
};

export const gameMeta = (game: MetaGame, screenshots: string[] = []) => {
  const facts = game.pressKit?.factSheet ?? {};
  const absolute = (path: string) => new URL(path, site.url).href;
  const description = game.description.trim();
  const image = absolute(`/og/games/${game.slug}.jpg`);
  const studio = { "@type": "Organization", name: site.name, url: site.url };

  const jsonLd = Object.fromEntries(
    Object.entries({
      "@context": "https://schema.org",
      "@type": "VideoGame",
      name: game.title,
      description,
      url: absolute(`/games/${game.slug}/`),
      image,
      applicationCategory: "Game",
      genre: facts.genre ?? game.subtitle,
      gamePlatform: facts.platforms,
      datePublished: isoDate(facts.releaseDate),
      offers: offer(facts.price, facts.storeLink),
      screenshot: screenshots.length > 0 ? screenshots.map(absolute) : undefined,
      sameAs: game.platforms.filter((p) => p.available).map((p) => p.url),
      author: studio,
      publisher: studio,
    }).filter(([, value]) => value !== undefined),
  );

  return {
    title: `${game.title} | ${site.name}`,
    description,
    image,
    imageAlt: `${game.title} key art`,
    jsonLd,
  };
};
