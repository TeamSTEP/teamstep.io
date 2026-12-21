import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { site, socialLinks } from "../site.config.ts";
import { createZip, type ZipEntry } from "./zip.ts";

const ASSET_FOLDERS = ["screenshots", "key-art", "logos"] as const;

const IMAGE_FILE = /\.(png|jpe?g|webp|svg)$/i;

const FACTS = {
  developer: "Developer",
  publisher: "Publisher",
  genre: "Genre",
  platforms: "Platforms",
  releaseDate: "Release date",
  price: "Price",
  modes: "Modes",
  languages: "Languages",
  website: "Website",
  storeLink: "Store link",
} as const;

export const studioLogo = "/teamstep-logo.png";

export type AssetFolder = (typeof ASSET_FOLDERS)[number];

export interface PressKit {
  factSheet: Partial<Record<keyof typeof FACTS, string>> & {
    hook?: string;
    description?: string;
    features?: string[];
    trailer?: { embedUrl?: string; downloadUrl?: string };
    credits?: string[];
  };
}

export interface PressGame {
  slug: string;
  title: string;
  pressKit: PressKit;
}

export interface PressAsset {
  file: string;
  url: string;
  path: string;
}

const publicRoot = () => path.resolve("public");

export const listAssets = (slug: string, publicDir = publicRoot()) => {
  const list = (folder: AssetFolder): PressAsset[] => {
    const urlPath = `games/${slug}/press/${folder}`;
    const directory = path.join(publicDir, urlPath);
    if (!existsSync(directory)) return [];

    return readdirSync(directory)
      .filter((file) => IMAGE_FILE.test(file))
      .sort()
      .map((file) => ({
        file,
        url: `/${urlPath}/${encodeURIComponent(file)}`,
        path: path.join(directory, file),
      }));
  };

  return Object.fromEntries(
    ASSET_FOLDERS.map((folder) => [folder, list(folder)]),
  ) as Record<AssetFolder, PressAsset[]>;
};

export const factRows = ({ title, pressKit }: PressGame): [string, string][] => [
  ["Title", title],
  ...Object.entries(FACTS).map(([key, label]): [string, string] => [
    label,
    pressKit.factSheet[key as keyof typeof FACTS] ?? "TBA",
  ]),
];

const bullets = (items: string[] = []) => items.map((item) => `- ${item}`).join("\n");

export const pressText = (game: PressGame) => {
  const { hook, description, features, trailer, credits } = game.pressKit.factSheet;

  const blocks: [string, string | undefined][] = [
    ["FACT SHEET", factRows(game).map(([label, value]) => `${label}: ${value}`).join("\n")],
    ["HOOK", hook],
    ["DESCRIPTION", description?.trim()],
    ["FEATURES", bullets(features)],
    ["TRAILER", trailer?.downloadUrl ?? trailer?.embedUrl],
    ["CREDITS", bullets(credits)],
    ["ABOUT THE STUDIO", site.press.bio],
    [
      "PRESS CONTACT",
      [site.contactEmail, ...socialLinks.map((s) => `${s.label}: ${s.href}`)].join("\n"),
    ],
  ];

  return blocks
    .filter(([, body]) => body)
    .map(([heading, body]) => `${heading}\n\n${body}\n`)
    .join("\n");
};

export const buildZip = (game: PressGame, publicDir = publicRoot()) => {
  const entries: ZipEntry[] = [{ name: "fact-sheet.txt", data: Buffer.from(pressText(game)) }];

  for (const [folder, assets] of Object.entries(listAssets(game.slug, publicDir))) {
    entries.push(
      ...assets.map((a) => ({ name: `${folder}/${a.file}`, data: readFileSync(a.path) })),
    );
  }

  const logo = path.join(publicDir, studioLogo);
  if (existsSync(logo)) {
    entries.push({ name: `studio${studioLogo}`, data: readFileSync(logo) });
  }

  return createZip(entries);
};
