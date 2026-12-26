import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Github, Linkedin, Mail } from "lucide-react";
import { CyberLayout } from "@/components/cyber/Layout";
import { EyeOfRa } from "@/components/museum/EyeOfRa";
import { getLibraryItem } from "@/data/library";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead({
      title: "About - Asbawy",
      description:
        "Mohammed Elkasabi (Asbawy) is a red team consultant, penetration tester and bug bounty hunter from Egypt. See the proof behind the skills, and get in touch.",
      path: "/about",
    }),
  component: AboutPage,
});

const HTB_PROFILE = "https://profile.hackthebox.com/profile/019dc6a8-c662-7226-a4e9-fe02c60c2ccd";

const NUMBERS: { value: string; label: string; href?: string }[] = [
  { value: "250+", label: "vulnerabilities found" },
  { value: "50+", label: "organizations that said thanks" },
  { value: "77", label: "Hack The Box global rank", href: HTB_PROFILE },
  { value: "5 years", label: "of experience" },
];

/** Skills are shown by work the reader can open and check. */
const PROOF: { skill: string; articles: string[]; tool?: { name: string; href: string } }[] = [
  {
    skill: "Active Directory",
    articles: ["/logs/badsuccessor", "/writeups/htb-ghostlink"],
    tool: { name: "pharaohound", href: "https://github.com/Asbawy/pharaohound" },
  },
  {
    skill: "Web and API testing",
    articles: ["/writeups/thm-contrabando", "/writeups/htb-whiterabbit"],
    tool: { name: "dedjs", href: "https://github.com/Asbawy/dedjs" },
  },
  {
    skill: "Vulnerability research",
    articles: ["/logs/grammarly-dll-hijacking-blog", "/logs/cve-2026-42945-nginx-rift"],
    tool: {
      name: "GrafTraverse",
      href: "https://github.com/Asbawy/GrafTraverse-CVE-2021-43798",
    },
  },
  {
    skill: "Code review and reversing",
    articles: ["/logs/php-code-review", "/writeups/htb-curveware"],
  },
];

const ORGANIZATIONS = [
  "Atlassian",
  "AT&T",
  "Canva",
  "Doximity",
  "Elisa Oyj",
  "KnowBe4",
  "Mezmo",
  "Vimeo",
];

const CERTIFICATES = [
  { name: "Advanced Penetration Testing", issuer: "Cybrary" },
  { name: "AI for Red Teams", issuer: "Cybrary" },
  { name: "CompTIA PenTest+ path", issuer: "TryHackMe" },
  { name: "CyberOps Associate", issuer: "Cisco" },
];

const PROFILES = [
  { icon: Github, label: "GitHub", href: "https://github.com/Asbawy" },
  { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/asbawy/" },
  { icon: BookOpen, label: "Medium", href: "https://asbawy.medium.com" },
];

const heading = "text-2xl font-bold tracking-tight";

function AboutPage() {
  return (
    <CyberLayout>
      <div className="min-h-full w-full bg-background px-6 py-12 font-sans text-foreground md:px-12 lg:px-16">
        <div className="mx-auto max-w-5xl space-y-14">
          <header className="flex flex-col gap-7 md:flex-row md:items-center md:gap-10">
            <div className="h-28 w-28 shrink-0 rounded-full bg-white p-4 md:h-36 md:w-36">
              <EyeOfRa className="h-full w-full object-contain text-zinc-950" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
                Mohammed Elkasabi
              </h1>
              <p className="mt-2 text-lg text-muted-foreground">
                Known as Asbawy. Red team consultant and bug bounty hunter in Egypt.
              </p>
              <p className="mt-4 max-w-2xl leading-relaxed">
                I test web, mobile, network and Active Directory systems the way an attacker would,
                then explain what I found so it can be fixed. I hold a B.Eng in Electronics and
                Communications from Mansoura University.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a
                  href="mailto:contact@asbawy.com"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent-primary px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
                >
                  <Mail className="h-4 w-4" />
                  Hire me or ask a question
                </a>
                {PROFILES.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent-primary"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </header>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-y border-border py-8 md:grid-cols-4">
            {NUMBERS.map(({ value, label, href }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm text-muted-foreground">
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-accent-primary"
                    >
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </dt>
                <dd className="text-3xl font-extrabold tracking-tight md:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h2 className={heading}>What I do, with proof</h2>
            <div className="mt-5 divide-y divide-border border-y border-border">
              {PROOF.map(({ skill, articles, tool }) => (
                <div key={skill} className="grid gap-3 py-5 md:grid-cols-[14rem_1fr] md:gap-8">
                  <h3 className="font-bold">{skill}</h3>
                  <ul className="space-y-2">
                    {articles.map((path) => (
                      <li key={path}>
                        <Link
                          to={path}
                          className="underline decoration-border underline-offset-4 hover:text-accent-primary"
                        >
                          {getLibraryItem(path).title}
                        </Link>
                      </li>
                    ))}
                    {tool && (
                      <li>
                        <a
                          href={tool.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold hover:text-accent-primary"
                        >
                          {tool.name}, my open-source tool
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className={heading}>Organizations I reported bugs to</h2>
            <p className="mt-4 text-lg font-semibold leading-loose">
              {ORGANIZATIONS.join(" · ")}
              <span className="font-normal text-muted-foreground"> and more than 40 others</span>
            </p>
          </section>

          <section>
            <h2 className={heading}>Training and certificates</h2>
            <ul className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {CERTIFICATES.map(({ name, issuer }) => (
                <li key={name} className="flex justify-between gap-4 border-b border-border pb-3">
                  <span className="font-semibold">{name}</span>
                  <span className="text-muted-foreground">{issuer}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </CyberLayout>
  );
}
