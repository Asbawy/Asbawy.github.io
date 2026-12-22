import { useRouterState } from "@tanstack/react-router";
import { Starfield } from "./Starfield";

/** Stars move on the home page only. Everywhere else they are a still picture. */
export function CyberBackground() {
  const isHome = useRouterState({ select: (s) => s.location.pathname === "/" });
  return <Starfield animated={isHome} />;
}
