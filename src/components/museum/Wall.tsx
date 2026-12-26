import type { CSSProperties, ReactNode } from "react";
import type { Tone } from "./SiteHeader";

export const PAINTS = ["red", "green", "blue", "ochre", "pink", "teal"] as const;
export type Paint = (typeof PAINTS)[number];

/** Ochre and pink are pale by day, so words on them are black until the lights go off. */
export const toneOf = (paint: Paint): Tone =>
  paint === "ochre" || paint === "pink" ? "pale" : "dark";

export const wordsOn = (paint: Paint) =>
  toneOf(paint) === "pale" ? "text-ink dark:text-white" : "text-white";

const picture = (name: string) => `url(/images/museum/${name}.jpg)`;

/**
 * The painted wall at the top of a page, with a sculpture on its pedestal.
 * The pictures are backgrounds, so the browser only fetches the one it shows.
 */
export function SceneWall({
  paint,
  scene,
  children,
}: {
  paint: Paint;
  /** File name without "wide" or "tall". */
  scene: string;
  children: ReactNode;
}) {
  const style = {
    "--wide-day": picture(`${scene}wide-day`),
    "--wide-night": picture(`${scene}wide-night`),
    "--tall-day": picture(`${scene}tall-day`),
    "--tall-night": picture(`${scene}tall-night`),
  } as CSSProperties;

  return (
    <div data-paint={paint} className={`wall wall-scene ${wordsOn(paint)}`} style={style}>
      <div className="room relative pb-10 pt-28 md:pb-14">{children}</div>
    </div>
  );
}

/** A plain painted wall without a sculpture. */
export function FlatWall({ paint, children }: { paint: Paint; children: ReactNode }) {
  return (
    <div className={wordsOn(paint)} style={{ background: `var(--wall-${paint})` }}>
      <div className="room pb-12 pt-32 md:pb-16 md:pt-40">{children}</div>
    </div>
  );
}
