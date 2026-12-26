import type { Paint } from "@/components/museum/Wall";

/** Fields any article can add to its frontmatter for the museum pages. All are optional. */
export type ExhibitMeta = {
  /** One to four words, for the big title on the article page. */
  shortTitle?: string;
  /** One or two plain sentences for cards and lists. Falls back to `excerpt`. */
  summary?: string;
  /** The sculpture at the top of the page, by the name of its picture. */
  art?: string;
  /** The wall colour behind it. */
  paint?: Paint;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-11-03" becomes "3 November 2026". No Date object, so no time zone can move the day. */
export function longDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** "2026-11-03" becomes "3 Nov", with the year only when it is not the newest one. */
export function shortDate(iso: string, newest: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const text = `${day} ${MONTHS[month - 1].slice(0, 3)}`;
  return newest.startsWith(String(year)) ? text : `${text} ${year}`;
}

const TOPICS: Record<string, string> = {
  Telecommunications: "Telecom",
  "Threat Intel": "Threat intel",
  "Reverse Engineering": "Reversing",
  "Machine Learning": "Machine learning",
  "Network Forensics": "Network forensics",
};

/** Category names as they are shown on the site. */
export const topicName = (category: string) => TOPICS[category] ?? category;

const SITES: Record<string, string> = { HackTheBox: "Hack The Box" };

/** Platform names as they are shown on the site. */
export const siteName = (platform: string) => SITES[platform] ?? platform;
