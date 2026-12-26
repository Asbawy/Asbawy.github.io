import { memo, useEffect, useId, useState } from "react";

const INK = "#131012";
const PAPER = "#f3eeea";
const SOFT = "#a3989a";
const TEAL = "#62bdb6";
const BOX = "#241e21";
const FONT = '"Hanken Grotesk", system-ui, sans-serif';

let loading: Promise<typeof import("mermaid").default> | undefined;

function loadMermaid() {
  loading ??= import("mermaid").then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      themeVariables: {
        darkMode: true,
        background: INK,
        fontFamily: FONT,
        fontSize: "16px",
        primaryColor: BOX,
        primaryTextColor: PAPER,
        primaryBorderColor: TEAL,
        secondaryColor: BOX,
        tertiaryColor: INK,
        lineColor: SOFT,
        textColor: PAPER,
        titleColor: PAPER,
        nodeBorder: TEAL,
        clusterBkg: INK,
        clusterBorder: SOFT,
        edgeLabelBackground: INK,
        // Diagrams of messages between two sides
        actorBkg: BOX,
        actorBorder: TEAL,
        actorTextColor: PAPER,
        actorLineColor: SOFT,
        signalColor: PAPER,
        signalTextColor: PAPER,
        noteBkgColor: "#edba5e",
        noteTextColor: "#1b1718",
        noteBorderColor: "#edba5e",
        activationBkgColor: TEAL,
        activationBorderColor: TEAL,
      },
      flowchart: { padding: 16, htmlLabels: true, curve: "linear", wrappingWidth: 280 },
      sequence: { mirrorActors: false, useMaxWidth: false },
    });
    return mermaid;
  });
  return loading;
}

/** Fills its box, up to its own size. On phones it stays readable and scrolls sideways. */
function fit(svg: string): string {
  const width = Math.ceil(Number(svg.match(/viewBox="\S+ \S+ (\S+)/)?.[1] ?? 700));
  return svg
    .replace(/(<svg[^>]*?) style="[^"]*"/, "$1")
    .replace(/(<svg[^>]*?) width="[^"]*"/, "$1")
    .replace(/(<svg[^>]*?) height="[^"]*"/, "$1")
    .replace(
      "<svg",
      `<svg style="display:block;margin:auto;height:auto;width:100%;max-width:${width}px;min-width:${Math.min(width, Math.max(560, Math.round(width * 0.75)))}px"`,
    );
}

/** A diagram written as text in the article. It is drawn on black, like code. */
export const Mermaid = memo(function Mermaid({ chart }: { chart: string }) {
  const id = `diagram-${useId().replace(/\W/g, "")}`;
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let gone = false;
    // The boxes are measured, so the font must be there first.
    Promise.all([loadMermaid(), document.fonts.load(`16px ${FONT}`)])
      .then(([mermaid]) => mermaid.render(id, chart.trim()))
      .then((result) => !gone && setSvg(fit(result.svg)))
      .catch((error) => {
        console.error("This diagram could not be drawn:", error);
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
    };
  }, [chart, id]);

  return (
    <div className="on-ink my-8 overflow-x-auto p-5 md:p-8">
      {failed ? (
        <pre className="text-sm">
          <code>{chart.trim()}</code>
        </pre>
      ) : svg ? (
        <div role="img" aria-label="Diagram" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <p className="py-20 text-center text-soft">Drawing the diagram</p>
      )}
    </div>
  );
});
