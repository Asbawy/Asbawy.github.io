import type { ReactNode } from "react";
import { EyeOfRa } from "./EyeOfRa";
import { SiteHeader, type Tone } from "./SiteHeader";
import { PROFILES } from "./links";

/** The header lies over the top of the page, so the first block must leave room for it. */
export function SiteLayout({
  tone = "page",
  flush = false,
  children,
}: {
  tone?: Tone;
  /** No space above the footer, for a page that ends with a wall. */
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader tone={tone} />
      <main id="content" className="min-w-0 flex-1">
        {children}
      </main>
      <SiteFooter className={flush ? "" : "mt-24 border-t border-line"} />
    </div>
  );
}

function SiteFooter({ className }: { className: string }) {
  return (
    <footer className={className}>
      <div className="room flex flex-wrap items-center justify-between gap-x-8 gap-y-5 py-8 text-[0.9375rem]">
        <p className="flex items-center gap-3">
          <EyeOfRa className="h-9 w-9" />© 2026 Asbawy
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {PROFILES.map(({ href, label }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="link">
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="/feed.xml" className="link">
              RSS
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
