import { Link } from "@tanstack/react-router";
import type { CSSProperties, ReactNode } from "react";
import type { Tone } from "./SiteHeader";

export const PAINTS = ["red", "green", "blue", "ochre", "pink", "teal"] as const;
export type Paint = (typeof PAINTS)[number];

/** Ochre and pink are pale by day, so words on them are black until the lights go off. */
export const toneOf = (paint: Paint): Tone =>
  paint === "ochre" || paint === "pink" ? "pale" : "dark";

export const wordsOn = (paint: Paint) =>
  toneOf(paint) === "pale" ? "text-ink dark:text-white" : "text-white";

const picture = (name: string) => `url(/images/museum/${name}.avif)`;

/**
 * The painted wall at the top of a page, with a sculpture on its pedestal.
 * The pictures are backgrounds, so the browser only fetches the one it shows.
 */
export function SceneWall({
  paint,
  scene,
  label,
  children,
}: {
  paint: Paint;
  /** File name without "wide" or "tall". */
  scene: string;
  /** A white label at the foot of the wall. On phones it hangs under the sculpture. */
  label?: ReactNode;
  children: ReactNode;
}) {
  const style = {
    "--wide-day": picture(`${scene}wide-day`),
    "--wide-night": picture(`${scene}wide-night`),
    "--tall-day": picture(`${scene}tall-day`),
    "--tall-night": picture(`${scene}tall-night`),
  } as CSSProperties;
  const look = { "data-paint": paint, style };

  if (label) {
    return (
      <div {...look} className={`wall wall-post ${wordsOn(paint)}`}>
        <div className="wall-front">
          <div className="room pt-28 max-md:pb-[114vw] md:pt-24">{children}</div>
        </div>
        <div className="room py-7">{label}</div>
      </div>
    );
  }
  return (
    <div {...look} className={`wall wall-scene ${wordsOn(paint)}`}>
      <div className="room relative pb-[110vw] pt-28 sm:pb-10 md:pb-14">{children}</div>
    </div>
  );
}

/** The wall at the top of every article: its name, one sentence, and a white museum label. */
export function ArticleWall({
  paint,
  scene,
  back,
  title,
  text,
  label: [heading, ...lines],
}: {
  paint: Paint;
  scene: string;
  back: { to: "/logs" | "/writeups" | "/cheatsheet"; label: string };
  title: string;
  text?: string;
  /** The heading of the label, then its lines. */
  label: string[];
}) {
  // One very long word would run into the sculpture, or off a phone.
  const long = title.split(" ").some((word) => word.length > 11);
  return (
    <SceneWall
      paint={paint}
      scene={scene}
      label={
        <div className="wall-label w-full max-w-[330px] px-6 py-5 shadow-[0_4px_10px_rgb(0_0_0/0.3)] md:w-[262px]">
          <p className="font-display text-lg font-medium">{heading}</p>
          <ul className="mt-1.5 text-[0.9375rem] leading-relaxed">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      }
    >
      <Link to={back.to} className="font-semibold underline-offset-4 hover:underline">
        {back.label}
      </Link>
      <h1 className={`title-page mt-2 md:max-w-[50%] ${long ? "title-long" : ""}`}>{title}</h1>
      <p className="mt-3 max-w-[32ch] text-xl leading-snug md:max-w-[min(26rem,48%)]">{text}</p>
    </SceneWall>
  );
}
