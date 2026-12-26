import type { ReactNode } from "react";

/** The thick rule on top takes the colour of the message. */
const RULES: Record<string, string> = {
  warning: "border-threat-mid",
  warn: "border-threat-mid",
  danger: "border-threat-high",
  error: "border-threat-high",
  success: "border-threat-low",
  tip: "border-threat-low",
};

/** A note next to the text. */
export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside
      className={`my-8 border-t-[3px] bg-muted px-5 py-4 md:px-6 ${RULES[type.toLowerCase()] ?? "border-foreground"}`}
    >
      {title && <p className="mb-1.5 font-display text-lg">{title}</p>}
      <div className="space-y-3 text-[1rem] [&>*]:my-0">{children}</div>
    </aside>
  );
}

export default Callout;
