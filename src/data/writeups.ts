import { topicName, type ExhibitMeta } from "./article";
import type { MdxProps } from "./mdx";
import { lazy, type ComponentType } from "react";

/** One column of the strip under the title: what happened, in one sentence. */
export type WriteupStep = { name: string; text: string; tools?: string };

export type WriteupMeta = ExhibitMeta & {
  slug: string;
  title: string;
  date: string;
  platform: "HackTheBox" | "TryHackMe" | "VulnHub" | "CTF" | "Other";
  type: "Machine" | "Challenge" | "Sherlock" | "Fortress" | "Endgame" | "Pro Lab";
  category?:
    | "Reverse Engineering"
    | "Web"
    | "Crypto"
    | "Pwn"
    | "Forensics"
    | "Hardware"
    | "Misc"
    | "Mobile"
    | "OSINT"
    | string;
  os?: "Linux" | "Windows" | "Web" | "Misc";
  difficulty: "Very Easy" | "Easy" | "Medium" | "Hard" | "Insane";
  tags: string[];
  /** Shown on cards. */
  excerpt: string;
  /** 120 to 155 characters for search results and share cards. */
  description: string;
  updated?: string;
  readTime: string;
  retired?: boolean;
  rating?: number;
  hasAutoScript?: boolean;
  url?: string;
  steps?: WriteupStep[];
};

export type Writeup = WriteupMeta;

// Eager: load only frontmatter metadata export via ?meta so full MDX stays code-split.
const mdxModules = import.meta.glob<WriteupMeta>("./writeups/*.mdx", {
  eager: true,
  query: "?meta",
  import: "frontmatter",
});

// Lazy: code-split each writeup MDX into its own on-demand chunk.
const contentLoaders = import.meta.glob<{
  default: ComponentType<MdxProps>;
  frontmatter: WriteupMeta;
}>("./writeups/*.mdx");

export const writeupsMeta: WriteupMeta[] = Object.values(mdxModules)
  .map((mod) => mod)
  .filter((p) => p && p.slug)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

/** "Temple - TryHackMe Writeup" becomes "Temple". */
export const writeupName = (w: WriteupMeta) => w.shortTitle ?? w.title.replace(/ - .*$/, "");

/** Older web machines have no category. */
export const writeupTopic = (w: WriteupMeta) => topicName(w.category ?? "Web");

/** "Web, Linux", without the system when it is not a real one. */
export const writeupTags = (w: WriteupMeta) =>
  [writeupTopic(w), w.os === "Linux" || w.os === "Windows" ? w.os : null]
    .filter(Boolean)
    .join(", ");

export function getWriteupMeta(slug: string): WriteupMeta | undefined {
  return writeupsMeta.find((p) => p.slug === slug);
}

const loadedWriteupComponents: Record<string, ComponentType<MdxProps>> = {};
const lazyWriteupComponents: Record<string, ComponentType<MdxProps>> = {};

function findWriteupKey(slug: string): string | undefined {
  return Object.keys(contentLoaders).find((k) => k.endsWith(`/${slug}.mdx`));
}

export async function getWriteupContent(slug: string): Promise<Writeup | undefined> {
  const key = findWriteupKey(slug);
  if (!key) return undefined;

  const mod = await contentLoaders[key]();
  loadedWriteupComponents[slug] = mod.default;
  return getWriteupMeta(slug);
}

export function getWriteupComponent(slug: string): ComponentType<MdxProps> {
  if (loadedWriteupComponents[slug]) {
    return loadedWriteupComponents[slug];
  }
  if (!lazyWriteupComponents[slug]) {
    const key = findWriteupKey(slug);
    if (key) {
      lazyWriteupComponents[slug] = lazy(async () => {
        const mod = await contentLoaders[key]();
        loadedWriteupComponents[slug] = mod.default;
        return { default: mod.default };
      });
    }
  }
  return lazyWriteupComponents[slug] || (() => null);
}
