import { cn } from "@/lib/utils";
import React from "react";

export type RibbonTone = "sponsored" | "urgent" | "new" | "closed";

const RIBBONS: Record<RibbonTone, { label: string; className: string; testId?: string }> = {
  sponsored: { label: "Sponsorisé", className: "bg-primary text-primary-foreground", testId: "job-sponsored-badge" },
  urgent: { label: "Urgent", className: "bg-rose-600 text-white", testId: "job-urgent-badge" },
  new: { label: "Nouveau", className: "bg-emerald-600 text-white" },
  closed: { label: "Expiré", className: "bg-slate-500 text-white", testId: "job-expired-status" },
};

/**
 * Ruban en diagonale dans l’angle haut gauche d’une carte (Sponsorisé, Urgent, Nouveau, Expiré).
 * La carte doit être `relative overflow-hidden` (et `@container`) : ses bords coupent les extrémités
 * du ruban, plus petit sur une carte étroite (mobile, grille) et plus grand dès `@lg`.
 * Entrée en glissé le long de la diagonale, reflet au survol de la carte (en boucle pour Urgent).
 */
export function CardRibbon({ tone, className }: { tone: RibbonTone; className?: string }) {
  const ribbon = RIBBONS[tone];
  return <span data-ribbon={tone} className={cn("pointer-events-none absolute left-0 top-0 z-[2] size-[76px] overflow-hidden @lg:size-[88px]", className)}>
    <span data-testid={ribbon.testId} data-tone={tone} className={cn("card-ribbon-band absolute left-[-29px] top-[15px] block w-[112px] py-[3px] text-center text-[8.5px] font-extrabold uppercase leading-[11px] tracking-[.06em] shadow-[0_4px_10px_-4px_rgb(2_6_23_/_0.55)] @lg:left-[-33px] @lg:top-[19px] @lg:w-[132px] @lg:py-1 @lg:text-[9.5px] @lg:leading-3 @lg:tracking-[.08em]", ribbon.className)}>{ribbon.label}</span>
  </span>;
}
