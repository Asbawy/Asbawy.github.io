import React, { useState } from "react";
import { CONCEPTS } from "./data";

export function ConceptGlossaryExplorer() {
  const [activeId, setActiveId] = useState<string>(CONCEPTS[0].id);
  const [viewMode, setViewMode] = useState<"analogy" | "technical">("analogy");

  const active = CONCEPTS.find((c) => c.id === activeId) || CONCEPTS[0];

  return (
    <section
      aria-label="Interactive Plain-English Concept Decoder"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="font-display text-[1.375rem] leading-snug">
              60-Second Jargon Decoder
            </div>
            <div className="mt-2 leading-normal text-soft">
              New to crypto security? Tap any term below before diving into the heist
            </div>
          </div>
        </div>

        <div role="group" aria-label="Explanation mode" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={viewMode === "analogy"}
            onClick={() => setViewMode("analogy")}
            className="chip"
          >
            <span>Everyday Analogy</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "technical"}
            onClick={() => setViewMode("technical")}
            className="chip"
          >
            <span>How It Works</span>
          </button>
        </div>
      </div>

      {/* Simple 6-Tile Grid */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-2 border-b border-border/60 bg-background/30">
        {CONCEPTS.map((item) => {
          const isActive = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveId(item.id)}
              className={`text-left px-3 py-2.5 border text-[0.9375rem] cursor-pointer ${
                isActive
                  ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-700 font-bold"
                  : "border-border/60 bg-card text-foreground/80 hover:bg-muted/40"
              }`}
            >
              {item.term}
            </button>
          );
        })}
      </div>

      {/* Focused Explanation Card */}
      <div key={`${active.id}-${viewMode}`} aria-live="polite" className="p-5 space-y-3">
        <div>
          <h4 className="text-base font-bold text-foreground m-0">{active.term}</h4>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground m-0 font-sans">
            {active.shortDef}
          </p>
        </div>

        <div
          className={`border p-3.5 ${
            viewMode === "analogy"
              ? "border-emerald-500/30 bg-emerald-500/[0.06]"
              : "border-cyan-500/30 bg-cyan-500/[0.06]"
          }`}
        >
          <p className="text-[0.9375rem] text-foreground/90 leading-relaxed m-0 font-sans">
            {viewMode === "analogy" ? active.analogy : active.technical}
          </p>
        </div>

        <div className="flex items-start gap-2 text-[0.9375rem] text-amber-700 font-sans pt-0.5">
          <span>
            <strong className="text-amber-700">Oct 29 Impact:</strong> {active.roleInHeist}
          </span>
        </div>
      </div>
    </section>
  );
}
