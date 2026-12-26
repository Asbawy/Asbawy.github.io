import { createFileRoute, Link } from "@tanstack/react-router";
import { Art, severityLine } from "@/components/museum/Art";
import { CheatsheetCards } from "@/components/museum/CheatsheetCards";
import { SectionHead } from "@/components/museum/SectionHead";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { WriteupRows } from "@/components/museum/WriteupRows";
import { longDate, topicName } from "@/data/article";
import { cheatsheetFiles } from "@/data/cheatsheets";
import { postsMeta } from "@/data/posts";
import { writeupsMeta } from "@/data/writeups";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Asbawy - Security Research & CTF Writeups",
      description:
        "Offensive security research by Mohammed Elkasabi (Asbawy): vulnerability deep dives, Hack The Box and TryHackMe writeups and command cheatsheets.",
      path: "/",
    }),
  component: Index,
});

/** Words on the pedestals of the big picture. The numbers are measured on the picture itself. */
const PEDESTALS = [
  { to: "/logs", label: "Research", left: "6.8%", top: "81%" },
  { to: "/cheatsheet", label: "Cheatsheets", left: "26%", top: "87%" },
  { to: "/about", label: "About me", left: "50%", top: "76%" },
  { to: "/tools", label: "Tools", left: "74.5%", top: "85.5%" },
  { to: "/writeups", label: "Writeups", left: "92.4%", top: "81.4%" },
] as const;

const NEWEST_SHEETS = [...cheatsheetFiles]
  .sort((a, b) => (b.meta.updated ?? "").localeCompare(a.meta.updated ?? ""))
  .slice(0, 4);

function Index() {
  return (
    <SiteLayout tone="dark">
      <Hero />
      <LatestResearch />

      <section className="room mt-24">
        <SectionHead title="CTF writeups">
          <Link to="/writeups" className="link">
            All {writeupsMeta.length} writeups
          </Link>
        </SectionHead>
        <div className="mt-8">
          <WriteupRows writeups={writeupsMeta.slice(0, 5)} />
        </div>
      </section>

      <section className="room mt-24">
        <SectionHead title="Cheatsheets">
          <Link to="/cheatsheet" className="link">
            All {cheatsheetFiles.length} cheatsheets
          </Link>
        </SectionHead>
        <div className="mt-8">
          <CheatsheetCards sheets={NEWEST_SHEETS} />
        </div>
      </section>

      <AboutMe />
    </SiteLayout>
  );
}

function Hero() {
  return (
    <section className="hero relative text-white">
      <div className="room grid gap-6 pt-[104px] md:grid-cols-[minmax(0,1fr)_minmax(240px,29%)] md:gap-8 md:pt-[max(92px,8.6vw)]">
        <h1 className="font-display text-[9vw] font-light leading-[1.02] tracking-[-0.03em] md:text-[min(5.75vw,5.75rem)]">
          I break into systems for a living
        </h1>
        <div className="md:-mt-1">
          <p className="text-[1.0625rem] leading-relaxed md:text-[clamp(0.9375rem,1.35vw,1.1875rem)]">
            I’m Asbawy, a cybersecurity engineer and penetration tester in Dubai. I write down how
            it’s done here: real vulnerabilities, CTF writeups and the commands I use.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5 md:max-lg:hidden">
            <Link to="/logs" className="pill pill-white">
              Read the research
            </Link>
            <Link to="/writeups" className="pill pill-line hidden lg:inline-flex">
              See the writeups
            </Link>
          </div>
        </div>
      </div>
      <nav aria-label="The pedestals" className="hidden md:block">
        {PEDESTALS.map(({ to, label, left, top }) => (
          <Link
            key={to}
            to={to}
            style={{ left, top }}
            className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 text-[clamp(0.8125rem,1.35vw,1.25rem)] font-semibold text-ink underline-offset-4 hover:underline"
          >
            {label}
          </Link>
        ))}
      </nav>
    </section>
  );
}

function LatestResearch() {
  return (
    <section className="mt-16 md:mt-24">
      <div className="room">
        <SectionHead title="Latest research">
          <Link to="/logs" className="link">
            All {postsMeta.length} posts
          </Link>
        </SectionHead>
      </div>
      <ul className="mt-9 grid grid-cols-2 gap-y-10 sm:grid-cols-6 lg:grid-cols-[1.45fr_1fr_1fr_1fr_1fr]">
        {postsMeta.slice(0, 5).map((p, i) => (
          <li
            key={p.slug}
            className={`lg:col-span-1 ${["col-span-2 sm:col-span-3", "sm:col-span-3"][i] ?? "sm:col-span-2"}`}
          >
            <Link to="/logs/$slug" params={{ slug: p.slug }} className="group block">
              <Art
                name={p.art}
                className={`lg:h-[28vw] ${i === 0 ? "h-[100vw]" : "h-[66vw]"} ${i < 2 ? "sm:h-[54vw]" : "sm:h-[40vw]"}`}
              />
              <div className="px-4 pt-5 lg:pr-5">
                <h3
                  className={`font-display font-medium leading-tight tracking-tight decoration-1 underline-offset-4 group-hover:underline ${i === 0 ? "text-2xl" : "text-lg"}`}
                >
                  {p.cardTitle ?? p.title}
                </h3>
                <p className="mt-3 text-[0.9375rem] text-soft">
                  {severityLine(topicName(p.category), p)}
                  <br />
                  {longDate(p.date)}
                  <br />
                  {p.readTime}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AboutMe() {
  return (
    <section className="-mb-24 mt-24 grid lg:grid-cols-2">
      <Art name="hacker" className="h-[88vw] lg:h-full lg:min-h-[560px]" />
      <div className="flex flex-col justify-center bg-[#8e2b29] px-5 py-14 text-white md:px-[60px] lg:py-20">
        <div className="max-w-[34rem]">
          <h2 className="title-section">About me</h2>
          <p className="mt-6 text-lg leading-relaxed">
            My name is Mohammed Elkasabi. I test web, mobile, network and Active Directory systems
            the way an attacker would, then I explain what I found so it can be fixed.
          </p>
          <p className="mt-4 text-lg leading-relaxed">
            In five years I’ve found more than 250 vulnerabilities, and over 50 organizations have
            thanked me for it. I’m ranked 77th in the world on Hack The Box.
          </p>
          <p className="mt-7">
            <Link to="/about" className="font-semibold underline underline-offset-4">
              More about me, and how to contact me
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
