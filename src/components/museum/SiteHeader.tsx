import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { openSearch } from "@/lib/open-search";
import { EyeOfRa } from "./EyeOfRa";
import { ThemeToggle } from "./ThemeToggle";
import { PROFILES, SECTIONS } from "./links";

/** What the header stands on: a dark wall, a pale wall (ochre or pink), or the plain page. */
export type Tone = "dark" | "pale" | "page";

const TONES: Record<Tone, string> = {
  dark: "text-white",
  pale: "text-ink dark:text-white",
  page: "text-foreground",
};

function Logo() {
  return (
    <span className="flex items-center gap-3">
      <EyeOfRa className="h-11 w-11 shrink-0" />
      <span className="font-display text-[1.375rem] font-medium tracking-tight">Asbawy</span>
    </span>
  );
}

export function SiteHeader({ tone }: { tone: Tone }) {
  return (
    <header className={`site-header absolute inset-x-0 top-0 z-30 ${TONES[tone]}`}>
      <a
        href="#content"
        className="pill pill-solid absolute left-4 top-3 z-10 -translate-y-24 focus:translate-y-0"
      >
        Skip to the content
      </a>
      <div className="room flex items-center justify-between gap-4 py-5">
        <Link to="/" aria-label="Asbawy, home page">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-7">
          {SECTIONS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="border-b-2 border-transparent pb-0.5 text-[0.9375rem] font-semibold hover:border-current/50 aria-[current=page]:border-current"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => openSearch()}
            className="hidden h-11 w-11 items-center justify-center lg:flex"
            aria-label="Search the blog"
          >
            <Search className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <Menu />
        </div>
      </div>
    </header>
  );
}

/** Full-screen menu for phones and tablets. */
function Menu() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="-mr-2.5 flex h-11 w-11 items-center justify-center lg:hidden"
        aria-label="Open the menu"
      >
        <span aria-hidden="true" className="flex w-[18px] flex-col gap-[7px]">
          <span className="h-[1.5px] bg-current" />
          <span className="h-[1.5px] bg-current" />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#8e2b29] text-white outline-none"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="room flex min-h-full flex-col pb-8">
            <div className="flex items-center justify-between py-5">
              <Link to="/" onClick={() => setOpen(false)} aria-label="Asbawy, home page">
                <Logo />
              </Link>
              <Dialog.Close className="flex h-11 items-center font-semibold">Close</Dialog.Close>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const words = String(new FormData(e.currentTarget).get("q") ?? "");
                setOpen(false);
                openSearch(words);
              }}
            >
              <label htmlFor="menu-search" className="font-semibold">
                Search the blog
              </label>
              <input
                id="menu-search"
                name="q"
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder="kerberos, SSRF, 5G"
                className="mt-1.5 block h-14 w-full appearance-none bg-white px-4 text-lg text-ink placeholder:text-[#6f6669]"
              />
            </form>
            <nav aria-label="Main" className="mt-8">
              {SECTIONS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className="block border-t border-white/40 py-3.5 font-display text-[2.375rem] font-light leading-tight tracking-tight"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <ul className="mt-auto flex gap-6 pt-12">
              {PROFILES.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline underline-offset-4"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
