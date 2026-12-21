import { z } from "astro/zod";

const title = z.string();
const url = z.string().url();

export const sectionSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("text"),
    title,
    lead: z.string().optional(),
    body: z.string().optional(),
  }),
  z.strictObject({ type: z.literal("list"), title, items: z.array(z.string()).min(1) }),
  z.strictObject({ type: z.literal("video"), title, url: url.optional(), downloadUrl: url.optional() }),
  z.strictObject({
    type: z.literal("links"),
    title,
    items: z
      .array(
        z.strictObject({
          platform: z.enum(["bluesky", "youtube", "reddit", "steam", "discord"]).optional(),
          label: z.string(),
          url,
        }),
      )
      .min(1),
  }),
  z.strictObject({
    type: z.literal("embed"),
    title,
    url,
    height: z.number().positive(),
    width: z.number().positive().optional(),
    theme: z.literal("dark").optional(),
  }),
  z.strictObject({ type: z.literal("html"), title, code: z.string() }),
]);

export type Section = z.infer<typeof sectionSchema>;
export type SectionOf<T extends Section["type"]> = Extract<Section, { type: T }>;
