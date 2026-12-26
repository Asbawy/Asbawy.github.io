import type { PostMeta } from "@/data/posts";

const FALLBACK = "coin";

/**
 * One sculpture, lit for the day or for the night. Both pictures are lazy, and a lazy picture
 * that is hidden is never downloaded.
 */
export function Art({ name = FALLBACK, className = "" }: { name?: string; className?: string }) {
  return (
    <>
      {(["day", "night"] as const).map((light) => (
        <img
          key={light}
          src={`/images/museum/${name}-${light}.avif`}
          alt=""
          width={760}
          height={940}
          loading="lazy"
          decoding="async"
          className={`${light === "day" ? "dark:hidden" : "hidden dark:block"} w-full object-cover object-bottom ${className}`}
        />
      ))}
    </>
  );
}

/** "Threat intel, critical severity" */
export const severityLine = (topic: string, p: PostMeta) =>
  `${topic}, ${p.severity.toLowerCase()} severity`;
