import type { MdxProps } from "@/data/mdx";

import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { memo, Suspense, useState } from "react";
import { CyberLayout, Panel, Tag, tagVariantFor, handleTagClick } from "@/components/cyber/Layout";
import { getWriteupMeta, getWriteupContent, getWriteupComponent } from "@/data/writeups";
import { ArrowLeft, Swords, Flag, Server, Globe, Terminal, Cpu, Shield } from "lucide-react";
import { PlatformIcon, CategoryIcon, AutoScriptBadge } from "@/components/cyber/WriteupComponents";
import { ImageLightbox } from "@/components/cyber/ImageLightbox";
import { ShareButtons } from "@/components/cyber/ShareButtons";
import { AuthorBio } from "@/components/cyber/AuthorBio";
import { useSharedMdxComponents } from "@/components/cyber/SharedMdxComponents";
import { useArticleToc } from "@/hooks/use-article-toc";
import { TableOfContents } from "@/components/cyber/TableOfContents";
import { ReadingProgress } from "@/components/cyber/ReadingProgress";
import { NextReads } from "@/components/cyber/NextReads";
import { MobileToc } from "@/components/cyber/MobileToc";
import { articleJsonLd, pageHead } from "@/lib/seo";
import { Breadcrumbs } from "@/components/cyber/Breadcrumbs";

export const Route = createFileRoute("/writeups/$slug")({
  beforeLoad: async ({ params }) => {
    await getWriteupContent(params.slug);
  },
  loader: async ({ params }) => {
    const meta = getWriteupMeta(params.slug);
    if (!meta) throw notFound();
    const writeup = await getWriteupContent(params.slug);
    if (!writeup) throw notFound();
    return { slug: params.slug, writeup };
  },

  head: ({ params }) => {
    const w = getWriteupMeta(params.slug);
    if (!w) return {};
    const path = `/writeups/${params.slug}`;
    return pageHead({
      title: `${w.title} - Asbawy Blog`,
      shareTitle: w.title,
      description: w.description,
      path,
      type: "article",
      jsonLd: articleJsonLd({
        title: w.title,
        description: w.description,
        path,
        published: w.date,
        updated: w.updated,
        tags: w.tags,
      }),
    });
  },

  notFoundComponent: () => (
    <CyberLayout>
      <div className="p-10 font-sans text-sm text-muted-foreground">
        // writeup not found -{" "}
        <Link to="/writeups" className="text-foreground hover:text-foreground/80 transition-colors">
          return to feed
        </Link>
      </div>
    </CyberLayout>
  ),

  errorComponent: ({ error }) => (
    <CyberLayout>
      <div className="p-10 font-sans text-sm text-threat-high">
        // {error instanceof Error ? error.message : "Unknown error"}
      </div>
    </CyberLayout>
  ),
  component: WriteupPage,
});

/* ── Platform config ─────────────────────────────────── */

const platformConfig: Record<string, { color: string; icon: typeof Swords }> = {
  HackTheBox: { color: "text-lime-800 dark:text-[#9FEF00]", icon: Swords },
  TryHackMe: { color: "text-red-700 dark:text-[#FF6B6B]", icon: Flag },
  VulnHub: { color: "text-sky-700 dark:text-[#4FC3F7]", icon: Server },
  CTF: { color: "text-yellow-700 dark:text-[#FFD43B]", icon: Flag },
  Other: { color: "text-[#C792EA]", icon: Globe },
};

function difficultyColor(d: string) {
  switch (d) {
    case "Very Easy":
      return "text-[#00E5FF]";
    case "Easy":
      return "text-lime-800 dark:text-[#9FEF00]";
    case "Medium":
      return "text-yellow-700 dark:text-[#FFD43B]";
    case "Hard":
      return "text-[#FF4545]";
    case "Insane":
      return "text-[#C084FC]";
    default:
      return "text-foreground";
  }
}

function difficultyBg(d: string) {
  switch (d) {
    case "Very Easy":
      return "bg-[#00E5FF]/15 border-[#00E5FF]/40 shadow-[0_0_10px_rgba(0,229,255,0.2)] font-semibold";
    case "Easy":
      return "bg-[#9FEF00]/15 border-[#9FEF00]/40 shadow-[0_0_10px_rgba(159,239,0,0.2)] font-semibold";
    case "Medium":
      return "bg-[#FFD43B]/15 border-[#FFD43B]/40 shadow-[0_0_10px_rgba(255,212,59,0.2)] font-semibold";
    case "Hard":
      return "bg-[#FF4545]/15 border-[#FF4545]/40 shadow-[0_0_10px_rgba(255,69,69,0.2)] font-semibold";
    case "Insane":
      return "bg-[#A855F7]/20 border-[#A855F7]/50 shadow-[0_0_12px_rgba(168,85,247,0.35)] font-semibold";
    default:
      return "bg-foreground/10";
  }
}

function osIcon(os?: string) {
  switch (os) {
    case "Linux":
      return <Terminal className="h-3.5 w-3.5" />;
    case "Windows":
      return <Cpu className="h-3.5 w-3.5" />;
    case "Web":
      return <Globe className="h-3.5 w-3.5" />;
    default:
      return <Shield className="h-3.5 w-3.5" />;
  }
}

/* ── Main Component ──────────────────────────────────── */

const MemoizedWriteupMdx = memo(function MemoizedWriteupMdx({
  slug,
  components,
}: {
  slug: string;
  components: MdxProps["components"];
}) {
  const MDXContent = getWriteupComponent(slug) || (() => <div>Component not found</div>);
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-foreground/60 font-sans flex flex-col gap-4">
          <div className="h-4 bg-white/10 rounded w-3/4"></div>
          <div className="h-4 bg-white/10 rounded w-full"></div>
          <div className="h-4 bg-white/10 rounded w-5/6"></div>
          <div className="mt-8 text-sm">[ LOADING EXPLOIT CHAIN... ]</div>
        </div>
      }
    >
      <MDXContent components={components} />
    </Suspense>
  );
});

function WriteupPage() {
  const navigate = useNavigate();
  const { writeup } = Route.useLoaderData();
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const {
    headings,
    activeId: activeHeading,
    progress,
  } = useArticleToc("article", [2, 3], writeup.slug);

  const config = platformConfig[writeup.platform] || platformConfig.Other;

  const components = useSharedMdxComponents(setLightboxSrc);

  return (
    <CyberLayout>
      <ReadingProgress progress={progress} />

      <article className="px-6 md:px-10 py-10 max-w-7xl mx-auto glass-panel rounded-xl my-6 relative">
        <Breadcrumbs
          items={[
            { label: "Writeups", href: "/writeups" },
            {
              label: writeup.platform,
              href: "/writeups",
              search: { platform: writeup.platform },
            },
            { label: writeup.title },
          ]}
        />
        <Link
          to="/writeups"
          className="inline-flex items-center gap-2 font-sans text-[12px] text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> cd ../writeups
        </Link>

        <div className="mt-2 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-12">
          <div className="min-w-0 flex flex-col items-start">
            {/* Mission Briefing Card */}
            <div className="w-full rounded-xl border border-white/[0.08] bg-white/[0.02] p-6 mb-10 shadow-[0_0_15px_rgba(0,0,0,0.2)] relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-foreground/20 to-transparent opacity-50"></div>

              <div className="font-sans text-[12px] flex flex-wrap items-center gap-3 mb-4 tracking-wider">
                <span className="text-muted-foreground">{writeup.date}</span>
                <span className="text-muted-foreground">·</span>
                <span className={`flex items-center gap-1.5 ${config.color}`}>
                  <PlatformIcon platform={writeup.platform} className="h-4 w-4" />
                  {writeup.platform}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">{writeup.type}</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-foreground/60">{writeup.readTime}</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-bold leading-tight text-foreground tracking-tight mb-6">
                {writeup.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span
                  className={`font-sans text-[12px] px-2.5 py-1 rounded border ${difficultyBg(
                    writeup.difficulty,
                  )} ${difficultyColor(writeup.difficulty)} uppercase font-bold tracking-widest`}
                >
                  {writeup.difficulty}
                </span>
                {writeup.category && (
                  <span className="flex items-center gap-1.5 font-sans text-[12px] px-2.5 py-1 rounded border border-purple-500/30 bg-purple-500/10 text-purple-300 uppercase font-bold tracking-widest">
                    <CategoryIcon category={writeup.category} className="h-3.5 w-3.5" />
                    {writeup.category}
                  </span>
                )}
                {writeup.os && (
                  <span className="flex items-center gap-1.5 font-sans text-[12px] px-2.5 py-1 rounded border border-white/10 bg-white/5 text-muted-foreground uppercase font-bold tracking-widest">
                    {osIcon(writeup.os)} {writeup.os}
                  </span>
                )}
                {writeup.retired !== undefined && (
                  <span
                    className={`font-sans text-[12px] px-2 py-0.5 rounded border uppercase font-bold tracking-widest ${
                      writeup.retired
                        ? "border-foreground/10 text-muted-foreground bg-white/5"
                        : "border-[#9FEF00]/20 text-lime-800 dark:text-[#9FEF00] bg-[#9FEF00]/5"
                    }`}
                  >
                    {writeup.retired ? "retired" : "active"}
                  </span>
                )}
                {writeup.hasAutoScript && <AutoScriptBadge size="md" />}
              </div>

              <div className="flex flex-wrap gap-2">
                {writeup.tags?.map((t) => (
                  <Tag
                    key={t}
                    variant={tagVariantFor(t)}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleTagClick(t, navigate);
                    }}
                  >
                    {t}
                  </Tag>
                ))}
              </div>
            </div>

            {/* Share */}
            <div className="mb-8 w-full max-w-[75ch]">
              <ShareButtons title={writeup.title} path={`/writeups/${writeup.slug}`} />
            </div>

            {/* MDX Content */}
            <div className="w-full text-[16px]">
              <MemoizedWriteupMdx slug={writeup.slug} components={components} />
            </div>

            {/* Share bottom */}
            <div className="mt-16 w-full max-w-[75ch]">
              <ShareButtons title={writeup.title} path={`/writeups/${writeup.slug}`} />
            </div>

            <NextReads path={`/writeups/${writeup.slug}`} />

            <AuthorBio />

            <div className="mt-10 border-t border-panel-border pt-6 font-sans text-[12px] text-muted-foreground">
              // end of writeup -{" "}
              <Link
                to="/writeups"
                className="text-foreground hover:text-foreground/80 transition-colors"
              >
                return /writeups
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-6">
              {/* Reading progress bar and TOC */}
              <div className="glass-panel p-4 rounded-xl border border-white/[0.08] shadow-[0_0_20px_rgba(0,0,0,0.3)] relative overflow-hidden">
                <TableOfContents headings={headings} activeId={activeHeading} progress={progress} />
              </div>

              {/* Machine Info Panel */}
              <Panel title="machine_info" className="mt-4">
                <div className="space-y-2 font-sans text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">platform</span>
                    <span className={config.color}>{writeup.platform}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">difficulty</span>
                    <span className={difficultyColor(writeup.difficulty)}>
                      {writeup.difficulty}
                    </span>
                  </div>
                  {writeup.os && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">os</span>
                      <span className="text-foreground">{writeup.os}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">type</span>
                    <span className="text-foreground">{writeup.type}</span>
                  </div>
                  {writeup.rating && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">rating</span>
                      <span className="text-foreground">
                        {"★".repeat(Math.round(writeup.rating))}
                        {"☆".repeat(5 - Math.round(writeup.rating))} {writeup.rating}
                      </span>
                    </div>
                  )}
                </div>
              </Panel>
            </div>
          </aside>
        </div>
      </article>
      <MobileToc headings={headings} activeId={activeHeading} />
      <ImageLightbox src={lightboxSrc} alt="Expanded image" onClose={() => setLightboxSrc(null)} />
    </CyberLayout>
  );
}
