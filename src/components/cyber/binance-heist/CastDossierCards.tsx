import React, { useState } from "react";
import { CAST_MEMBERS, type CastMember } from "./data";

const ROLES = [
  "All",
  "Exchange",
  "Suspect",
  "Forensics",
  "Freeze Switch",
  "Law Enforcement",
] as const;

function roleStyle(role: CastMember["roleTag"]) {
  switch (role) {
    case "Exchange":
      return {
        badge: "border-amber-500/35 bg-amber-500/12 text-amber-700",
      };
    case "Suspect":
      return {
        badge: "border-red-500/40 bg-red-500/15 text-red-700",
      };
    case "Forensics":
      return {
        badge: "border-cyan-500/35 bg-cyan-500/12 text-cyan-700",
      };
    case "Freeze Switch":
      return {
        badge: "border-emerald-500/35 bg-emerald-500/12 text-emerald-700",
      };
    case "Law Enforcement":
      return {
        badge: "border-blue-500/35 bg-blue-500/12 text-blue-700",
      };
  }
}

export function CastDossierCards() {
  const [roleFilter, setRoleFilter] = useState<(typeof ROLES)[number]>("All");
  const [selectedId, setSelectedId] = useState<string>(CAST_MEMBERS[0].id);

  const visible = CAST_MEMBERS.filter((m) => roleFilter === "All" || m.roleTag === roleFilter);
  const active = visible.find((m) => m.id === selectedId) || visible[0] || CAST_MEMBERS[0];
  const activeStyle = roleStyle(active.roleTag);

  return (
    <section
      aria-label="Interactive Cast of Characters Dossier"
      className="my-10 border-t-[3px] border-foreground pt-5 [&>*:not(:first-child)]:bg-card"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="font-display text-[1.375rem] leading-snug">
              Interactive Dossier: Who Was Involved?
            </div>
            <div className="mt-2 leading-normal text-soft">
              Select any player to see their exact role in the 72-hour crisis
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              aria-pressed={roleFilter === role}
              onClick={() => {
                setRoleFilter(role);
                const next = CAST_MEMBERS.filter((m) => role === "All" || m.roleTag === role);
                if (next.length > 0 && !next.some((m) => m.id === selectedId)) {
                  setSelectedId(next[0].id);
                }
              }}
              className="chip"
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-border/60 bg-background/30">
        {visible.map((member) => {
          const isSelected = member.id === active.id;
          const st = roleStyle(member.roleTag);
          return (
            <button
              key={member.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(member.id)}
              className={`text-left p-2.5 border cursor-pointer ${
                isSelected
                  ? "border-cyan-400/60 bg-cyan-500/10"
                  : "border-border/60 bg-card hover:bg-muted/40"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[0.9375rem] text-muted-foreground">
                <span className="">{member.roleTag}</span>
              </div>
              <div className="mt-1 text-[0.9375rem] font-bold text-foreground">{member.name}</div>
            </button>
          );
        })}
      </div>

      <div
        key={active.id}
        aria-live="polite"
        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-base font-bold text-foreground m-0">{active.name}</h4>
            <span className={`border px-2 py-0.5 text-[0.9375rem] font-bold ${activeStyle.badge}`}>
              {active.headline}
            </span>
          </div>
          <p className="text-[0.9375rem] text-foreground/85 leading-relaxed m-0 font-sans">
            {active.summary}
          </p>
        </div>

        <div className="shrink-0 border border-border bg-muted/30 px-3.5 py-2.5 text-right">
          <div className="text-[0.9375rem] text-muted-foreground">Key Metric</div>
          <div className="mt-0.5 text-[0.9375rem] font-bold text-cyan-700">{active.keyStat}</div>
        </div>
      </div>
    </section>
  );
}
