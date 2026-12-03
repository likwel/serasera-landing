import { cn } from "@/lib/utils";
import React from "react";

/** Éléments visuels communs aux sondages et aux études Delphi (pages et fil du Réseau). */

/** Créneau d’un sondage de dates, comme une page d’éphéméride. */
export function DateTile({ startsAt, highlight = false, className }: { startsAt: Date | string; highlight?: boolean; className?: string }) {
  const date = new Date(startsAt);
  const hasTime = date.getHours() !== 0 || date.getMinutes() !== 0;
  return <span aria-hidden="true" data-testid="poll-date-tile" className={cn("flex w-12 shrink-0 flex-col overflow-hidden rounded-xl border bg-card text-center leading-none", highlight ? "border-emerald-500/60" : "border-border", className)}>
    <span className={cn("py-1 text-[10px] font-extrabold uppercase tracking-wide text-white", highlight ? "bg-emerald-600" : "bg-sky-600")}>{date.toLocaleDateString("fr-FR", { month: "short" })}</span>
    <span className="pt-1 font-display text-lg font-extrabold text-foreground">{date.getDate()}</span>
    <span className="pb-1 text-[10px] font-bold text-muted-foreground">{hasTime ? date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : date.toLocaleDateString("fr-FR", { weekday: "short" })}</span>
  </span>;
}

/** Anneau de progression, avec sa valeur au centre. */
export function ProgressRing({ percent, label, size = 56, tone = "text-violet-600 dark:text-violet-400", children }: { percent: number; label: string; size?: number; tone?: string; children?: React.ReactNode }) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = 15.9155; // circonférence = 100
  return <span role="img" aria-label={`${label} : ${value} %`} className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
    <svg aria-hidden="true" viewBox="0 0 36 36" className="size-full -rotate-90">
      <circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3.4" className="stroke-secondary" />
      <circle cx="18" cy="18" r={radius} fill="none" strokeWidth="3.4" strokeLinecap="round" stroke="currentColor" strokeDasharray={`${value} 100`} className={cn("transition-[stroke-dasharray] duration-700 motion-reduce:transition-none", tone, value === 0 && "opacity-0")} />
    </svg>
    <span aria-hidden="true" className="absolute text-xs font-extrabold tabular-nums text-foreground">{children ?? `${value} %`}</span>
  </span>;
}

/** Part d’une réponse dans le total des répondants (0 sans répondant). */
export const share = (count: number, total: number) => total > 0 ? Math.round((count / total) * 100) : 0;
