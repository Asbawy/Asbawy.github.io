import { Outlet, createRootRoute, useRouter, HeadContent, Scripts } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { MissingPage } from "@/components/museum/MissingPage";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { CommandPalette } from "@/components/museum/search/CommandPalette";

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <SiteLayout>
      <div className="room pt-40">
        <h1 className="title-page">This page didn't load</h1>
        <p className="mt-4 text-xl">Something went wrong here, not on your side.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="pill pill-solid"
          >
            Try again
          </button>
          <a href="/" className="pill pill-line">
            Go home
          </a>
        </div>
      </div>
    </SiteLayout>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Asbawy Blog" },
      {
        name: "description",
        content: "Asbawy's personal blog - security research, dev logs, and tools.",
      },
      { name: "author", content: "Asbawy" },
      { name: "twitter:site", content: "@Asbawy" },
      { name: "google-site-verification", content: "-wRV8UzJbo8W6toGN1s2sXQCwhjDhT_qUoeUTUCgt0g" },
    ],
    links: [
      {
        rel: "preload",
        href: "/fonts/hepta-slab.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/hanken-grotesk.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico?v=b463de1f", sizes: "any" },
      { rel: "shortcut icon", href: "/favicon.ico?v=b463de1f" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg?v=b463de1f" },
      { rel: "icon", type: "image/png", href: "/favicon.png?v=b463de1f" },
      { rel: "apple-touch-icon", href: "/favicon.png?v=b463de1f" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Asbawy Blog RSS Feed",
        href: "https://asbawy.com/feed.xml",
      },
    ],
    scripts: [
      {
        src: "https://cloud.umami.is/script.js",
        defer: true,
        "data-website-id": "735888cd-b21c-4c63-9b06-6b99d656846d",
        "data-domains": "asbawy.com",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: MissingPage,
  errorComponent: ErrorComponent,
});

// Runs before the first paint, so nobody sees a flash of the wrong colours.
const THEME_SCRIPT = `(()=>{let t;try{t=localStorage.getItem("theme")}catch{}const l=t?t==="light":matchMedia("(prefers-color-scheme: light)").matches;const c=document.documentElement.classList;c.toggle("light",l);c.toggle("dark",!l)})()`;

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <Outlet />
      <CommandPalette />
    </>
  );
}
