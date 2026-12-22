import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { highlightCode } from "./highlight-code.ts";

type Node = {
  type: string;
  tagName?: string;
  /** Set instead of tagName on tags written as JSX. */
  name?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const textOf = (node: Node): string =>
  node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");

/** Width and height from the header of a WebP file. */
export function webpSize(file: string): { width: number; height: number } | undefined {
  const b = readFileSync(file);
  if (b.toString("latin1", 8, 12) !== "WEBP") return undefined;
  switch (b.toString("latin1", 12, 16)) {
    case "VP8X":
      return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
    case "VP8L": {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    case "VP8 ":
      return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  }
}

const isImage = (node: Node) => node.tagName === "img" || node.name === "img";
const isBlank = (node: Node) => node.type === "text" && !node.value?.trim();

/**
 * Articles show an image as a figure, and a figure inside a paragraph is not valid HTML:
 * the browser moves it, and React then has to build the whole page again. So a paragraph
 * with images becomes the images with paragraphs around them.
 */
function liftImages(node: Node): Node[] {
  if (node.tagName !== "p" || !node.children?.some(isImage)) return [node];
  const out: Node[] = [];
  let text: Node[] = [];
  const flush = () => {
    if (!text.every(isBlank)) out.push({ ...node, children: text });
    text = [];
  };
  for (const child of node.children) {
    if (isImage(child)) {
      flush();
      out.push(child);
    } else text.push(child);
  }
  flush();
  return out;
}

/**
 * Prepares article HTML at build time: colours code blocks, and gives local images
 * their size so the text does not jump while they load.
 */
export function rehypeArticle() {
  const visit = (node: Node, parent?: Node) => {
    if (node.tagName === "code" && parent?.tagName === "pre") {
      const classes = ([] as unknown[]).concat(node.properties?.className ?? []).map(String);
      const lang = classes.find((c) => c.startsWith("language-"))?.slice(9) ?? "";
      if (lang === "mermaid") return;
      node.properties = {
        ...node.properties,
        dataLang: lang || "code",
        dataHtml: highlightCode(textOf(node), lang).join("\n"),
      };
      node.children = [];
      return;
    }
    if (node.tagName === "img" && typeof node.properties?.src === "string") {
      const src = node.properties.src;
      const file = join(process.cwd(), "public", src);
      if (src.startsWith("/") && src.endsWith(".webp")) {
        if (!existsSync(file)) throw new Error(`Image not found: ${src}`);
        node.properties = { ...node.properties, ...webpSize(file) };
      }
    }
    node.children?.forEach((child) => visit(child, node));
    node.children = node.children?.flatMap(liftImages);
  };
  return (tree: Node) => visit(tree);
}
