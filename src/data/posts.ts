import type { ExhibitMeta } from "./article";
import type { MdxProps } from "./mdx";
import { lazy, type ComponentType } from "react";

export type PostMeta = ExhibitMeta & {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  severity: "Low" | "Medium" | "High" | "Critical";
  /** Shown on cards. */
  excerpt: string;
  /** 120 to 155 characters for search results and share cards. */
  description: string;
  updated?: string;
  readTime: string;
  /** Title for cards, when the full title is too long. */
  cardTitle?: string;
  /** Line under the title on the article page. Falls back to `summary`. */
  subtitle?: string;
  /** Sculpture picture in /images/museum, without "-day" or "-night". */
  art?: string;
  /** Lines on the white wall label: the first one is the heading. */
  label?: string[];
};

// We no longer include the React Component in the Post type because loader data must be serializable.
export type Post = PostMeta;

// Eager: load only the frontmatter metadata export via ?meta so full MDX stays code-split.
const mdxModules = import.meta.glob<PostMeta>("./posts/*.mdx", {
  eager: true,
  query: "?meta",
  import: "frontmatter",
});

// Lazy: code-split each MDX article into its own on-demand chunk.
const contentLoaders = import.meta.glob<{
  default: ComponentType<MdxProps>;
  frontmatter: PostMeta;
}>("./posts/*.mdx");

export const postsMeta: PostMeta[] = Object.values(mdxModules)
  .map((mod) => mod)
  .filter((p) => p && p.slug)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export function getPostMeta(slug: string): PostMeta | undefined {
  return postsMeta.find((p) => p.slug === slug);
}

const loadedPostComponents: Record<string, ComponentType<MdxProps>> = {};
const lazyPostComponents: Record<string, ComponentType<MdxProps>> = {};

function findPostKey(slug: string): string | undefined {
  return Object.keys(contentLoaders).find((k) => k.endsWith(`/${slug}.mdx`));
}

export async function getPostContent(slug: string): Promise<Post | undefined> {
  const key = findPostKey(slug);
  if (!key) return undefined;

  const mod = await contentLoaders[key]();
  loadedPostComponents[slug] = mod.default;
  return getPostMeta(slug);
}

export function getPostComponent(slug: string): ComponentType<MdxProps> {
  if (loadedPostComponents[slug]) {
    return loadedPostComponents[slug];
  }
  if (!lazyPostComponents[slug]) {
    const key = findPostKey(slug);
    if (key) {
      lazyPostComponents[slug] = lazy(async () => {
        const mod = await contentLoaders[key]();
        loadedPostComponents[slug] = mod.default;
        return { default: mod.default };
      });
    }
  }
  return lazyPostComponents[slug] || (() => null);
}
