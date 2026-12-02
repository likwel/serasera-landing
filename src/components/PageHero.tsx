import { AccentTitle, HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand, HeroOverlap } from "@/components/HeroBand";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import React from "react";

/**
 * En-tête unique des pages de Serasera (Offres, Annonces, annuaires, Marketplace, Studio, espaces
 * collaboratifs, portefeuille, aide, super administration…) :
 *
 * - bandeau de marque : sur-titre avec icône (la rubrique), titre à accent, phrase d’accompagnement,
 *   et à droite les chiffres clés (`HeroStat`) et actions (`HeroButton`) ;
 * - carte qui chevauche le bas du bandeau, s’il y en a : l’outil principal de la page (recherche,
 *   onglets, filtres).
 *
 * Mêmes marges, tailles, rayon et ombre partout : seule la page décide du contenu.
 */
export function PageHero({ icon: Icon, eyebrow, title, accent, description, aside, children, overlapClassName, bandClassName, className, ...props }: Omit<React.ComponentProps<"section">, "title"> & {
  icon: LucideIcon;
  eyebrow: React.ReactNode;
  title: string;
  /** Fin du titre mise en valeur (sinon : à partir du deuxième mot). */
  accent?: string;
  description?: React.ReactNode;
  /** Chiffres clés et actions, à droite du titre (en dessous sur mobile). */
  aside?: React.ReactNode;
  /** Contenu de la carte qui chevauche le bandeau. */
  children?: React.ReactNode;
  overlapClassName?: string;
  bandClassName?: string;
}) {
  return <section {...props} className={cn("min-w-0 overflow-hidden rounded-[22px] border border-border/80 bg-card shadow-[0_18px_38px_-32px_rgb(15_23_42_/_0.65)]", className)}>
    <HeroBand eyebrow={<span className="inline-flex items-center gap-1.5"><Icon aria-hidden="true" className="size-3.5" />{eyebrow}</span>} className={cn(children ? "pb-14 sm:pb-16" : "pb-5 sm:pb-6", bandClassName)}>
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-5 gap-y-3">
        <div className="min-w-0">
          <h1 className={HERO_TITLE_CLASS}><AccentTitle text={title} accent={accent} /></h1>
          {description && <p className={HERO_TEXT_CLASS}>{description}</p>}
        </div>
        {aside && <div className="flex min-w-0 flex-wrap items-center gap-2">{aside}</div>}
      </div>
    </HeroBand>
    {children && <HeroOverlap className="pb-3 sm:pb-4" cardClassName={cn("p-1.5 sm:p-2", overlapClassName)}>{children}</HeroOverlap>}
  </section>;
}

/** Style d’une action posée sur le bandeau (bouton ou lien) : blanc, texte de la couleur de marque. */
export const HERO_BUTTON_CLASS = "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-sm font-extrabold text-[var(--hero-from)] shadow-sm transition-[transform,background-color] hover:bg-white/90 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:opacity-60";

/** Action posée sur le bandeau. */
export function HeroButton({ icon: Icon, children, className, ...props }: React.ComponentProps<"button"> & { icon: LucideIcon }) {
  return <button type="button" {...props} className={cn(HERO_BUTTON_CLASS, className)}>
    <Icon aria-hidden="true" className="size-4" />{children}
  </button>;
}

/** Chiffre clé posé sur le bandeau (« 128 offres »). */
export function HeroStat({ icon: Icon, value, label }: { icon: LucideIcon; value: React.ReactNode; label: string }) {
  return <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/12 px-3 text-white ring-1 ring-inset ring-white/20">
    <Icon aria-hidden="true" className="size-4 shrink-0 opacity-85" />
    <span className="font-numeric text-base font-extrabold leading-none tabular-nums">{value}</span>
    <span className="text-[11px] font-semibold leading-tight text-white/75">{label}</span>
  </span>;
}

/** Précision discrète posée sur le bandeau (date de mise à jour, durée de lecture…). */
export function HeroChip({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/12 px-2.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/20">
    <Icon aria-hidden="true" className="size-3.5 opacity-85" />{children}
  </span>;
}
