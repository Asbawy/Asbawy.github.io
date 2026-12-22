import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { listContent, parseContent } from "./build/content-meta.ts";
import { rehypeArticle } from "./build/rehype-article.ts";

/**
 * Serves `*.mdx?meta` as a small module with only the frontmatter (and the calculated
 * reading time), so lists do not have to load full articles.
 */
function mdxFrontmatterOnlyPlugin(): Plugin {
  const prefix = "\0mdx-meta:";
  const suffix = ".meta.js";
  return {
    name: "mdx-frontmatter-only",
    enforce: "pre",
    async resolveId(source, importer) {
      if (!source.endsWith(".mdx?meta")) return null;
      const cleanSource = source.slice(0, -"?meta".length);
      const resolved = await this.resolve(cleanSource, importer, { skipSelf: true });
      if (!resolved) return null;
      return `${prefix}${resolved.id}${suffix}`;
    },
    load(id) {
      if (!id.startsWith(prefix) || !id.endsWith(suffix)) return null;
      const filePath = id.slice(prefix.length, -suffix.length);
      this.addWatchFile(filePath);
      const { data } = parseContent(readFileSync(filePath, "utf-8"));
      return `export const frontmatter = ${JSON.stringify(data)};`;
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [
    mdxFrontmatterOnlyPlugin(),
    tanstackStart({
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: true,
        crawlLinks: true,
        autoSubfolderIndex: false,
        concurrency: 4,
        // "?q=" and "#part" links point at pages that are already in the list.
        filter: ({ path }) => !/[?#]|\/$/.test(path) || path === "/",
      },
      pages: listContent().map(({ path }) => ({ path, prerender: { enabled: true } })),
    }),
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    react(),
    mdx({
      exclude: /\?meta$/,
      remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
      rehypePlugins: [rehypeSlug, rehypeArticle],
      providerImportSource: "@mdx-js/react",
    }),
  ],
  resolve: {
    alias: {
      "@": join(process.cwd(), "src"),
    },
  },
});
