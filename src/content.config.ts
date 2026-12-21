import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { sectionSchema } from "./lib/game-sections";

const platformSchema = z.object({
  platform: z.enum(["steam", "itch", "gog", "epic", "browser", "newgrounds"]),
  tier: z.enum(["demo", "full", "free", "dlc"]),
  label: z.string(),
  url: z.string().url(),
  available: z.boolean(),
});

const pressKitSchema = z.strictObject({
  factSheet: z
    .strictObject({
      developer: z.string(),
      publisher: z.string(),
      genre: z.string(),
      platforms: z.string(),
      releaseDate: z.string(),
      price: z.string(),
      modes: z.string(),
      languages: z.string(),
      website: z.string(),
      storeLink: z.string().url(),
      hook: z.string(),
      description: z.string(),
      features: z.array(z.string()),
      trailer: z.strictObject({
        embedUrl: z.string().url().optional(),
        downloadUrl: z.string().url().optional(),
      }),
      credits: z.array(z.string()),
    })
    .partial(),
});

const games = defineCollection({
  loader: glob({ pattern: "**/*.{yaml,yml}", base: "./src/content/games" }),
  schema: z.object({
    kind: z.literal("original"),
    title: z.string(),
    slug: z.string(),
    subtitle: z.string(),
    description: z.string(),
    phase: z.enum(["shipping", "released", "prototype", "paused", "legacy"]),
    featured: z.boolean(),
    sortOrder: z.number(),
    platforms: z.array(platformSchema),
    media: z.object({
      poster: z.string(),
      loop: z.string().optional(),
      trailer: z.string().url().optional(),
    }),
    pressKit: pressKitSchema.optional(),
    sections: z.array(sectionSchema).default([]),
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: "**/*.{yaml,yml}", base: "./src/content/portfolio" }),
  schema: z.object({
    kind: z.literal("portfolio"),
    title: z.string(),
    slug: z.string(),
    client: z.string(),
    year: z.number(),
    description: z.string(),
    sortOrder: z.number(),
    caseUrl: z.string().url().optional(),
    media: z.object({
      poster: z.string(),
    }),
  }),
});

export const collections = { games, portfolio };
