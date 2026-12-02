import { cn } from "@/lib/utils";
import React from "react";

/**
 * Titre en deux styles : à partir du 2e mot (ou de la fin `accent` si elle est donnée), serif
 * italique de la couleur `--title-accent` (`.title-accent`). Les lecteurs d’écran lisent le
 * texte d’un seul bloc.
 */
export function AccentTitle({ text, accent }: { text: string; accent?: string }) {
  if (accent && text.endsWith(accent) && text.length > accent.length) {
    return <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{text.slice(0, text.length - accent.length)}<span className="title-accent">{accent}</span></span>
    </>;
  }
  const tokens = text.split(/(\s+)/);
  let words = 0;
  let accentIndex = -1;
  for (let index = 0; index < tokens.length; index++) {
    if (!tokens[index].trim()) continue;
    words += 1;
    if (words >= 2 && /[A-Za-z0-9&À-ɏ]/.test(tokens[index])) { accentIndex = index; break; }
  }
  if (accentIndex < 0) return <>{text}</>;
  return <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{tokens.slice(0, accentIndex).join("")}<span className="title-accent">{tokens.slice(accentIndex).join("")}</span></span>
  </>;
}

/** Titre posé sur le bandeau (même taille que l’accueil). */
export const HERO_TITLE_CLASS = "mt-1 max-w-[24ch] font-display text-[22px] font-extrabold leading-tight tracking-[-.035em] text-white sm:text-[26px]";
/** Texte d’accompagnement sous le titre du bandeau. */
export const HERO_TEXT_CLASS = "mt-1.5 max-w-lg text-sm leading-6 text-white/80";

/**
 * Bandeau de marque réutilisable (accueil, connexion, bienvenue, conditions, candidature…) :
 * aplat `--hero-from`, courbes de niveau, petit sur-titre et titre à accent clair.
 * Le bas reste libre pour la carte qui le chevauche (`HeroOverlap`).
 */
export function HeroBand({ eyebrow, className, children, ...props }: React.ComponentProps<"div"> & { eyebrow?: React.ReactNode }) {
  return <div {...props} className={cn("relative isolate overflow-hidden bg-[var(--hero-from)] px-4 pb-14 pt-4 text-white [--title-accent:color-mix(in_oklab,white_68%,var(--hero-from))] sm:px-6 sm:pb-16 sm:pt-5", className)}>
    <div aria-hidden="true" className="topo-lines absolute -right-24 -top-24 -z-10 h-[300%] w-[60%] text-white opacity-[.12]" />
    {eyebrow && <p className="text-xs font-semibold text-white/80">{eyebrow}</p>}
    {children}
  </div>;
}

/** Carte qui chevauche le bas du bandeau. */
export function HeroOverlap({ className, cardClassName, children, ...props }: React.ComponentProps<"div"> & { cardClassName?: string }) {
  return <div {...props} className={cn("relative -mt-10 px-3 pb-3 sm:-mt-11 sm:px-5 sm:pb-4", className)}>
    <div className={cn("rounded-2xl border border-border bg-card p-2 sm:p-2.5", cardClassName)}>{children}</div>
  </div>;
}
