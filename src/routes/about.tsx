import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/museum/SiteLayout";
import { SceneWall } from "@/components/museum/Wall";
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

function AboutPage() {
  return (
    <SiteLayout tone="dark">
      <SceneWall paint="red" scene="hacker">
        <h1 className="title-page">
          Mohammed <br />
          Elkasabi
        </h1>
        <p className="mt-4 max-w-[27rem] text-lg leading-snug">
          People know me as Asbawy. I’m a red team consultant and bug bounty hunter in Egypt.
        </p>
      </SceneWall>

      <div className="room">
        <section className="pt-14 md:pt-20">
          <p className="max-w-[27em] font-display text-[1.625rem] font-light leading-[1.3] tracking-tight md:text-[2.125rem]">
            I test web, mobile, network and Active Directory systems the way an attacker would. Then
            I explain what I found so it can be fixed. In five years that adds up to more than 250
            vulnerabilities, and over 50 organizations have thanked me for it.
          </p>
          <p className="mt-7 max-w-[32rem]">
            I’m ranked{" "}
            <a href={HTB_PROFILE} target="_blank" rel="noopener noreferrer" className="link">
              77th in the world on Hack The Box
            </a>
            . I studied electronics and communications engineering at Mansoura University.
          </p>
          <a href="mailto:contact@asbawy.com" className="pill pill-solid mt-8">
            Hire me or ask a question
          </a>
        </section>

        <section className="mt-20 md:mt-24">
          <h2 className="title-section">What I work on</h2>
          <div className="mt-6 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {PROOF.map(({ skill, articles, tool }) => (
              <div key={skill}>
                <h3 className="font-display text-xl leading-snug">{skill}</h3>
                <ul className="mt-3 space-y-2.5">
                  {articles.map((path) => (
                    <li key={path}>
                      <Link to={path} className="link">
                        {getLibraryItem(path).shortTitle}
                      </Link>
                    </li>
                  ))}
                  {tool && (
                    <li>
                      <a
                        href={tool.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link"
                      >
                        {tool.name}
                      </a>{" "}
                      <span className="text-[0.9375rem] text-soft">my open-source tool</span>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-20 grid gap-x-24 gap-y-16 md:mt-24 lg:grid-cols-[3fr_2fr]">
          <section>
            <h2 className="title-section max-w-[14em]">Companies I’ve reported bugs to</h2>
            <p className="mt-6 max-w-[20em] font-display text-[1.625rem] font-light leading-[1.3] tracking-tight md:text-[2.125rem]">
              {ORGANIZATIONS.join(", ")} and more than 40 others.
            </p>
          </section>
          <section>
            <h2 className="title-section">Training</h2>
            <dl className="mt-6 border-t border-line">
              {CERTIFICATES.map(({ name, issuer }) => (
                <div key={name} className="border-b border-line py-4">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="text-soft">{issuer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
