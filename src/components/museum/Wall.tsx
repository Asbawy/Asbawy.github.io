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

/** A plain painted wall without a sculpture. */
export function FlatWall({
  paint,
  post = false,
  children,
}: {
  paint: Paint;
  /** An article sits closer to the header than a list page. */
  post?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wordsOn(paint)} style={{ background: `var(--wall-${paint})` }}>
      <div className={`room pb-12 ${post ? "pt-28 md:pt-24" : "pt-32 md:pb-16 md:pt-40"}`}>
        {children}
      </div>
    </div>
  );
}
