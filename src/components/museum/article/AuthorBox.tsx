import { Link } from "@tanstack/react-router";
import { PROFILES } from "../links";

/** Stands at the end of every article. */
export function AuthorBox() {
  return (
    <section aria-label="About the author" className="mt-8 bg-card p-6 md:p-7">
      <p className="font-display text-xl">Mohammed Elkasabi, or Asbawy</p>
      <p className="mt-2">
        I'm a cybersecurity engineer and penetration tester in Dubai. I have reported more than 250
        vulnerabilities to over 50 organizations, including Atlassian, Vimeo and AT&amp;T.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <Link to="/about" className="link">
            More about me
          </Link>
        </li>
        {PROFILES.map(({ href, label }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="link">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
