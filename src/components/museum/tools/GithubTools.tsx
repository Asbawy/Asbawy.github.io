const GITHUB = "https://github.com/Asbawy";

const TOOLS = [
  {
    name: "pharaohound",
    language: "Python",
    text: "Reads BloodHound data from Active Directory and Azure, finds the attack paths, and gives you the commands to copy.",
  },
  {
    name: "dedjs",
    language: "Python",
    text: "Reads JavaScript and follows user input to the dangerous places it can reach, so there are fewer false alarms.",
  },
  {
    name: "dedjwt",
    language: "Python",
    text: "Guesses the secret of a JWT, fast.",
  },
  {
    name: "NFR",
    language: "Python",
    text: "Tests for race conditions.",
  },
  {
    name: "GrafTraverse-CVE-2021-43798",
    language: "Python",
    text: "A small exploit kit for the Grafana path traversal, CVE-2021-43798.",
  },
  {
    name: "Automation-for-Juniper-cve-2023-36845",
    language: "Shell",
    text: "Automates the Juniper bug CVE-2023-36845.",
  },
];

export function GithubTools() {
  return (
    <section>
      <h2 className="title-section">My GitHub tools</h2>
      <ul className="mt-6 border-t border-line">
        {TOOLS.map(({ name, language, text }) => (
          <li
            key={name}
            className="grid gap-x-10 gap-y-1.5 border-b border-line py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_5rem]"
          >
            <h3 className="title-card [overflow-wrap:anywhere]">
              <a
                href={`${GITHUB}/${name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="decoration-1 underline-offset-4 hover:underline"
              >
                {name}
              </a>
            </h3>
            <p>{text}</p>
            <p className="text-soft md:text-right">{language}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
