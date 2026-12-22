export const SITE_URL = "https://asbawy.com";
export const SITE_NAME = "Asbawy Blog";

type PageHead = {
  /** Text for the browser tab and search results. */
  title: string;
  /** Text for share cards. Falls back to `title`. */
  shareTitle?: string;
  description: string;
  /** Address of the page, starting with a slash. */
  path: string;
  /** Name of the share image in /og, without the extension. */
  image?: string;
  type?: "website" | "article";
  jsonLd?: Record<string, unknown>;
};

/** Share image name for a page: "/logs/badsuccessor" becomes "logs-badsuccessor". */
export function ogImageName(path: string): string {
  return path.replace(/^\//, "").replace(/\//g, "-") || "home";
}

/** One place for title, description, canonical and share tags, so no page can miss one. */
export function pageHead({
  title,
  shareTitle = title,
  description,
  path,
  image = ogImageName(path),
  type = "website",
  jsonLd,
}: PageHead) {
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const imageUrl = `${SITE_URL}/og/${image}.png`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: shareTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:image", content: imageUrl },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: shareTitle },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: shareTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: jsonLd
      ? [{ type: "application/ld+json", children: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }]
      : [],
  };
}

export function articleJsonLd(a: {
  type?: "BlogPosting" | "TechArticle";
  title: string;
  description: string;
  path: string;
  published?: string;
  updated?: string;
  tags?: string[];
}) {
  const url = `${SITE_URL}${a.path}`;
  const person = { "@type": "Person", name: "Asbawy", url: `${SITE_URL}/about` };
  return {
    "@context": "https://schema.org",
    "@type": a.type ?? "BlogPosting",
    headline: a.title,
    description: a.description,
    image: `${SITE_URL}/og/${ogImageName(a.path)}.png`,
    datePublished: a.published,
    dateModified: a.updated ?? a.published,
    author: person,
    publisher: person,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: a.tags?.join(", "),
    inLanguage: "en",
  };
}
