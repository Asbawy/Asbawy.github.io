import type { ReactNode } from "react";

/** Big light heading on the left, one link on the right. */
export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
      <h2 className="title-section">{title}</h2>
      {children}
    </div>
  );
}
