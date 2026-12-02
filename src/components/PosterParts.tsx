import { cn } from "@/lib/utils";
import { posterCutoutSrc, posterPhotoFocal, posterPhotoSrc, type PosterVisual } from "@shared/poster-photos";
import type { PosterContact } from "@shared/poster-contact";
import { Mail, type LucideIcon } from "lucide-react";
import React from "react";

/** Pièces communes aux cartes-affiches (formats paysage et affiches carrées). */

export type PosterRow = { icon: LucideIcon; label: string; value: string; /** Ligne de contact : jamais tronquée, pleine largeur. */ full?: boolean };

/** Délai d’entrée en cascade (ms) pour l’élément d’indice `index`. */
export const delay = (base: number, index = 0, step = 70) => ({ "--rd": `${base + index * step}ms` } as React.CSSProperties);

/** Illustration de repli quand la photo du secteur est absente. */
export function PersonArt() {
  return <svg aria-hidden="true" viewBox="0 0 200 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
    <circle cx="104" cy="80" r="42" fill="#ffffff" fillOpacity="0.16" />
    <path d="M20 260c0-56 38-98 84-98s84 42 84 98z" fill="#ffffff" fillOpacity="0.12" />
  </svg>;
}

export function PosterPhoto({ visual, className, imgClassName, style }: { visual: PosterVisual | null; className?: string; imgClassName?: string; style?: React.CSSProperties }) {
  if (!visual) return null;
  // Photo de la photothèque : cadrage sur le visage (point focal), prioritaire sur le cadrage du modèle.
  const focal = posterPhotoFocal(visual);
  return <div aria-hidden="true" data-reveal="photo" style={{ ...delay(0), ...style }} className={cn("absolute inset-0 overflow-hidden bg-[var(--sc-panel)]", className)}>
    <PersonArt />
    <img data-testid="network-post-template-person-photo" data-photo-img src={posterPhotoSrc(visual)} alt="" loading="lazy" decoding="async" onError={event => { event.currentTarget.hidden = true; }} className={cn("absolute inset-0 size-full object-cover", imgClassName)} style={focal ? { objectPosition: `${focal[0]}% ${focal[1]}%` } : undefined} />
  </div>;
}

/** Personne détourée (fond transparent), posée sur le bas de sa zone ; `null` si aucun détourage n’existe. */
export function PosterCutout({ visual, style, className }: { visual: PosterVisual | null; style?: React.CSSProperties; className?: string }) {
  const src = visual ? posterCutoutSrc(visual) : null;
  if (!src) return null;
  return <img data-testid="network-post-template-person-photo" data-reveal="cutout" data-photo-img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={event => { event.currentTarget.hidden = true; }} className={cn("pointer-events-none absolute object-contain object-bottom", className)} style={{ ...delay(60), filter: "drop-shadow(0 1.6cqw 2.4cqw rgb(0 0 0 / .28))", ...style }} />;
}

/**
 * Variables de couleur des cartes au style affiche : principale (`--sp-p`), secondaire (`--sp-s`)
 * et dérivées (version sombre, nuit, claire, très claire, crème).
 */
export function posterColorVariables(accent: string, secondary: string) {
  return {
    "--sp-p": accent,
    "--sp-s": secondary,
    "--sp-dark": `color-mix(in oklab, ${accent} 55%, #03060f)`,
    "--sp-night": `color-mix(in oklab, ${accent} 30%, #02040c)`,
    "--sp-p-bright": `color-mix(in oklab, ${accent} 62%, #ffffff)`,
    "--sp-p-soft": `color-mix(in oklab, ${accent} 11%, #ffffff)`,
    "--sp-cream": "#fbf5ec",
  } as React.CSSProperties;
}

/** Libellé qui annonce un stage ou une formation (icône chapeau de diplômé plutôt que mallette). */
export const isInternshipHeadline = (text: string) => /stage|stagiaire|alternance|formation/i.test(text);

/**
 * Mention de contact sous forme de ligne d’information, placée après les autres (donc sous
 * « Date limite ») et rendue dans le même style qu’elles par chaque modèle : la consigne en
 * libellé (« Envoyez votre CV et LM »), l’adresse en valeur. `full` : libellé toujours affiché
 * (même dans les styles sans libellé), adresse jamais tronquée, pleine largeur en grille.
 */
export function posterContactRow(contact: PosterContact): PosterRow {
  return { icon: Mail, label: contact.label, value: contact.email, full: true };
}
