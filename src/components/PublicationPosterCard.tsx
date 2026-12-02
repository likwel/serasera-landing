import { cn } from "@/lib/utils";
import { CARD_LAYOUTS, type CardMotion, type CardOptions, type PublicationCardTemplate } from "@shared/post-card-template";
import type { PosterVisual } from "@shared/poster-photos";
import { deriveCardPalette, type SectorIconKey } from "@shared/publication-card";
import { posterContactRow, type PosterRow } from "@/components/PosterParts";
import type { PosterContact } from "@shared/poster-contact";
import { SquarePosterContent, squarePosterVariables } from "@/components/SquarePosterCard";
import React, { useEffect, useRef, useState } from "react";

/**
 * Carte-affiche d’une publication : une seule source de rendu pour le fil, les sélecteurs de
 * modèle et le Studio. Tous les modèles sont des affiches carrées (voir SquarePosterCard) : les
 * onglets Affiches, Panneau photo, Plein cadre et Signature y gardent chacun leur composition.
 */

export type { PosterRow } from "@/components/PosterParts";

export type PosterCardData = {
  title: string;
  /** Accroche affichée en étiquette (« Nous recrutons », « Offre d’emploi »…). */
  headline: string;
  rows: PosterRow[];
  template: PublicationCardTemplate;
  accent: string;
  options: CardOptions;
  /** Univers photo du secteur, utilisé quand le visuel est « auto ». */
  sectorIcon: SectorIconKey;
  ownerName?: string | null;
  /** Consigne et e-mail de contact (ligne sous les informations), si l’e-mail est visible. */
  contact?: PosterContact | null;
};

type Phase = "static" | "armed" | "in";

/**
 * Phase d’animation : la carte s’arme (éléments masqués) puis joue son entrée quand elle
 * devient visible. Sans animation, sans JavaScript ou avec « réduire les animations », elle
 * reste statique et entièrement visible. `replayToken` relance l’entrée (Studio).
 */
export function usePosterReveal(motion: CardMotion, replayToken: unknown) {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>(() => typeof window !== "undefined" && motion !== "none" ? "armed" : "static");
  useEffect(() => {
    const element = ref.current;
    if (motion === "none" || !element || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setPhase("static"); return; }
    setPhase("armed");
    let frame = 0;
    const play = () => { frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setPhase("in")); }); };
    if (typeof IntersectionObserver === "undefined") { play(); return () => cancelAnimationFrame(frame); }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); play(); }
    }, { threshold: 0.18 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [motion, replayToken]);
  return { ref, phase };
}

export function PublicationPosterCard({ data, interactive = false, onOpen, ariaLabel, className, replayToken }: {
  data: PosterCardData;
  interactive?: boolean;
  onOpen?: () => void;
  ariaLabel?: string;
  className?: string;
  replayToken?: unknown;
}) {
  const { template, accent, options } = data;
  const layout = CARD_LAYOUTS[template];
  const family = layout.family;
  const { ref, phase } = usePosterReveal(options.motion, replayToken);
  const palette = deriveCardPalette(accent);
  // Visuel : photo du secteur, univers choisi, ou aucun (l’Aurore n’a pas de photo sauf choix explicite).
  const visual: PosterVisual | null = options.visual === "none" ? null : options.visual === "auto" ? (layout.photo === "none" ? null : data.sectorIcon) : options.visual;

  const rootProps = {
    ref: ref as React.Ref<HTMLElement>,
    "data-testid": "network-post-template-visual",
    "data-card-template": template,
    "data-card-style": template,
    "data-card-accent": accent,
    "data-family": family,
    "data-motion": options.motion,
    "data-phase": phase,
    role: interactive ? "button" : undefined,
    tabIndex: interactive ? 0 : undefined,
    "aria-label": interactive ? ariaLabel : undefined,
    onClick: interactive ? onOpen : undefined,
    onKeyDown: interactive ? (event: React.KeyboardEvent<HTMLElement>) => { if (event.target !== event.currentTarget) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpen?.(); } } : undefined,
    style: { ...palette, ...squarePosterVariables(template, accent, options.secondary) } as React.CSSProperties,
  };

  // Tous les modèles sont des affiches carrées (format 1:1, tailles proportionnelles à la largeur) :
  // les onglets Panneau photo, Plein cadre et Signature gardent leur composition propre.
  // Hauteur automatique : la scène est carrée au minimum (`aspect-square`) et, comme elle découpe sans
  // être un conteneur de défilement (`overflow: clip`), elle s’allonge quand le texte demande plus de place.
  return <section {...rootProps} className={cn("poster-card @container relative isolate min-h-[264px] overflow-hidden bg-white text-foreground outline-none", interactive && "cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2", className)}>
    <div data-poster-stage="" className="relative aspect-square w-full overflow-clip">
      <SquarePosterContent template={template} title={data.title} headline={data.headline} rows={data.contact ? [...data.rows.slice(0, 5), posterContactRow(data.contact)] : data.rows.slice(0, 5)} options={options} visual={visual} ownerName={data.ownerName} />
    </div>
  </section>;
}
