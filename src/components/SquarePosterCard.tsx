import { delay, isInternshipHeadline, posterColorVariables, PosterPhoto, type PosterRow } from "@/components/PosterParts";
import { cn } from "@/lib/utils";
import { ProPanelContent } from "@/components/ProPanelPoster";
import { ServicePosterContent } from "@/components/ServicePoster";
import { CutoutStage, EdgeBorder, edgeFromClip, FrameRing, frameBox, PanelPhoto, panelRegion, PhotoFrame, resolveEdge, type PanelRegion } from "@/components/poster-shapes";
import { CARD_LAYOUTS, isProPanelTemplate, isServiceTemplate, isSquareCardTemplate, SQUARE_CARD_PALETTES, templatePalette, type CardBorder, type CardFrame, type CardOptions, type PublicationCardTemplate, type SquareCardTemplate } from "@shared/post-card-template";
import { posterCutoutSrc, type PosterVisual } from "@shared/poster-photos";
import { suggestSecondaryColor } from "@shared/publication-card";
import { BriefcaseBusiness, Check, GraduationCap, MapPin } from "lucide-react";
import React, { useId } from "react";

/**
 * Affiches carrées : reproduction des affiches de recrutement partagées sur les réseaux
 * sociaux (format 1:1, informations à gauche, photo du métier à droite, formes décoratives).
 * Toutes les dimensions sont en `cqw` (pourcentage de la largeur de la carte) : l’affiche se
 * met à l’échelle comme une image, du fil à la miniature. Le fond est dessiné en SVG
 * (repère 0–100) ; les éléments animés portent `data-reveal` (voir index.css).
 */

type RowStyle = "tiles" | "solid" | "solidAltSep" | "glass" | "pill" | "pillNoLabel" | "pillDivider" | "rule" | "check" | "glassDark" | "grid2" | "list" | "divided" | "cards";
type BadgeStyle = "gradient" | "soft" | "solid" | "outline" | "glass" | "eyebrow" | "none";

type SquareSpec = {
  font: "poster" | "condensed";
  upper: boolean;
  /** Zone de texte (cqw) : marge gauche, haut et largeur. */
  content: { left: number; top: number; width: number };
  head: string;
  tail: string;
  /** Mise en valeur du premier mot (par défaut) ou du dernier. */
  accentLast?: boolean;
  highlight?: boolean;
  badge: BadgeStyle;
  badgeColor?: string;
  underline: string | null;
  rows: RowStyle;
  /** Couleur des valeurs (texte des informations). */
  ink: string;
  locationList?: "pins" | "bullets";
  /** Fond des pilules d’information : teinte de la couleur principale (défaut) ou crème chaud teinté de la secondaire. */
  pillTint?: "primary" | "warm";
  /** Réduction du titre (bannière de hauteur fixe). */
  titleScale?: number;
  /** Fond sombre : pastilles et libellés dans la couleur secondaire, texte blanc. */
  dark?: boolean;
  /** Informations sur deux colonnes. */
  twoColumns?: boolean;
  /** Échelle imposée des informations (zones de hauteur fixe). */
  rowsUnit?: number;
  /** Titre lumineux (Néon). */
  glow?: boolean;
  /** Informations placées hors de la colonne de texte (Ruban, Duo, Bannière). */
  rowsBox?: { left: number; top: number; width: number };
};

const P = "var(--sp-p)";
const S = "var(--sp-s)";
const DARK = "var(--sp-dark)";
const INK = "#13161d";

const SPECS: Record<SquareCardTemplate, SquareSpec> = {
  horizon: { font: "poster", upper: true, content: { left: 5, top: 8.5, width: 53 }, head: DARK, tail: P, badge: "gradient", underline: null, rows: "tiles", ink: INK },
  diagonale: { font: "poster", upper: true, content: { left: 5, top: 12, width: 52 }, head: S, tail: "#ffffff", badge: "eyebrow", badgeColor: S, underline: S, rows: "solid", ink: "#ffffff" },
  arc: { font: "condensed", upper: true, content: { left: 5, top: 14, width: 50 }, head: P, tail: P, badge: "soft", underline: S, rows: "solidAltSep", ink: P },
  circuit: { font: "condensed", upper: true, content: { left: 5, top: 13, width: 49 }, head: "#ffffff", tail: "#ffffff", badge: "eyebrow", badgeColor: "rgb(255 255 255 / .8)", underline: S, rows: "glass", ink: INK },
  terracotta: { font: "poster", upper: false, content: { left: 5, top: 9, width: 52 }, head: P, tail: S, badge: "eyebrow", badgeColor: S, underline: S, rows: "pill", ink: P, pillTint: "warm" },
  geometrique: { font: "condensed", upper: true, content: { left: 6, top: 13, width: 46 }, head: P, tail: S, badge: "eyebrow", badgeColor: P, underline: P, rows: "pillNoLabel", ink: INK },
  sauge: { font: "condensed", upper: true, content: { left: 5, top: 15, width: 45 }, head: S, tail: P, badge: "eyebrow", badgeColor: P, underline: null, rows: "pillDivider", ink: INK },
  jardin: { font: "poster", upper: true, content: { left: 5, top: 9, width: 49 }, head: P, tail: DARK, badge: "eyebrow", badgeColor: P, underline: null, rows: "pill", ink: INK, locationList: "pins" },
  signal: { font: "condensed", upper: true, content: { left: 5, top: 7.5, width: 44 }, head: P, tail: S, badge: "solid", underline: null, rows: "rule", ink: INK },
  terrain: { font: "poster", upper: true, content: { left: 5, top: 8, width: 62 }, head: "#ffffff", tail: S, accentLast: true, badge: "eyebrow", badgeColor: S, underline: S, rows: "check", ink: "#ffffff", locationList: "bullets" },
  pinceau: { font: "condensed", upper: true, content: { left: 5, top: 14, width: 49 }, head: INK, tail: INK, highlight: true, badge: "eyebrow", badgeColor: INK, underline: null, rows: "pillNoLabel", ink: INK, pillTint: "warm" },
  arche: { font: "poster", upper: false, content: { left: 6, top: 11, width: 45 }, head: P, tail: S, badge: "eyebrow", badgeColor: S, underline: S, rows: "tiles", ink: INK },
  orbite: { font: "poster", upper: true, content: { left: 5, top: 9, width: 37 }, head: "#ffffff", tail: S, badge: "outline", underline: S, rows: "glassDark", ink: "#ffffff" },
  ruban: { font: "condensed", upper: true, content: { left: 14, top: 9, width: 40 }, head: P, tail: S, badge: "eyebrow", badgeColor: P, underline: P, rows: "grid2", ink: INK, rowsBox: { left: 14, top: 64, width: 82 } },
  hexagone: { font: "condensed", upper: true, content: { left: 5, top: 9, width: 46 }, head: P, tail: S, badge: "eyebrow", badgeColor: P, underline: S, rows: "tiles", ink: INK },
  duo: { font: "poster", upper: true, content: { left: 5, top: 7, width: 88 }, head: "#ffffff", tail: S, badge: "glass", underline: null, rows: "list", ink: INK, rowsBox: { left: 5, top: 53, width: 42 } },
  vitrine: { font: "poster", upper: false, content: { left: 5, top: 10, width: 47 }, head: S, tail: P, badge: "eyebrow", badgeColor: P, underline: P, rows: "pill", ink: INK },
  soleil: { font: "poster", upper: true, content: { left: 5, top: 9, width: 46 }, head: DARK, tail: P, badge: "gradient", underline: S, rows: "tiles", ink: INK },
  bloc: { font: "condensed", upper: true, content: { left: 6, top: 11, width: 47 }, head: "#ffffff", tail: S, badge: "eyebrow", badgeColor: S, underline: S, rows: "solid", ink: "#ffffff" },
  cercles: { font: "poster", upper: true, content: { left: 5, top: 10, width: 46 }, head: P, tail: S, badge: "soft", underline: S, rows: "pill", ink: INK },
  zigzag: { font: "condensed", upper: true, content: { left: 5, top: 10, width: 47 }, head: P, tail: S, badge: "solid", underline: P, rows: "rule", ink: INK },
  ligne: { font: "poster", upper: false, content: { left: 8, top: 13, width: 44 }, head: P, tail: S, badge: "eyebrow", badgeColor: S, underline: S, rows: "list", ink: INK },
  banniere: { font: "poster", upper: true, content: { left: 6, top: 39, width: 86 }, head: "#ffffff", tail: S, badge: "glass", underline: null, rows: "grid2", ink: INK, titleScale: 0.82, rowsBox: { left: 6, top: 71, width: 88 } },
  ocean: { font: "poster", upper: true, content: { left: 5, top: 9, width: 47 }, head: "#ffffff", tail: S, badge: "glass", underline: S, rows: "glass", ink: INK },
  eclat: { font: "poster", upper: true, content: { left: 5, top: 9, width: 45 }, head: P, tail: S, badge: "gradient", underline: S, rows: "pill", ink: INK },
};

/**
 * Spécification des modèles des onglets Panneau photo, Plein cadre et Signature, passés au format
 * affiche : chacun garde sa composition (découpe du panneau, photo plein cadre, mise en page
 * Signature) avec le langage visuel des affiches.
 */
function derivedSpec(template: PublicationCardTemplate, options: CardOptions): SquareSpec {
  const layout = CARD_LAYOUTS[template];
  const dark = layout.solid;
  const base = { font: "poster", upper: true, dark, ink: dark ? "#ffffff" : INK, head: dark ? "#ffffff" : DARK, tail: dark ? S : P, badge: dark ? "glass" : "gradient", underline: S } as const;
  switch (layout.family) {
    case "neon": return { ...base, dark: true, ink: "#ffffff", head: "#ffffff", tail: "var(--sc-glow)", underline: "var(--sc-glow)", badge: "glass", glow: true, content: { left: 5, top: 8, width: 48 }, rows: "divided" };
    case "cover": {
      // Cadre intérieur choisi dans le Studio : le texte reste à l’intérieur du cadre.
      if (coverBorder(template, options.border) && template !== "frame" && template !== "overlay") return { ...base, content: { left: 10, top: template === "cinema" ? 15 : 11, width: 52 }, rows: template === "degrade" ? "glassDark" : "divided", rowsUnit: template === "cinema" ? 0.74 : undefined };
      if (template === "overlay") return { ...base, content: { left: 5, top: 40, width: 86 }, titleScale: 0.9, rows: "glassDark", twoColumns: true, rowsUnit: 0.8, rowsBox: { left: 5, top: 70, width: 90 } };
      if (template === "frame") return { ...base, content: { left: 10, top: 11, width: 54 }, rows: "divided" };
      if (template === "cinema") return { ...base, content: { left: 6, top: 15, width: 56 }, rows: "divided", rowsUnit: 0.74 };
      if (template === "degrade") return { ...base, content: { left: 5, top: 8, width: 58 }, rows: "glassDark" };
      return { ...base, content: { left: 5, top: 8, width: 56 }, rows: "divided" };
    }
    case "magazine": return { ...base, dark: false, head: "#ffffff", tail: S, ink: INK, badge: "glass", underline: null, content: { left: 5, top: 21, width: 88 }, titleScale: 0.86, rows: "cards", twoColumns: true, rowsUnit: 0.78, rowsBox: { left: 5, top: 57, width: 90 } };
    case "corporate": return { ...base, dark: false, badge: "none", content: { left: 29, top: 8, width: 44 }, titleScale: 0.9, rows: "list", twoColumns: true, rowsUnit: 0.8, rowsBox: { left: 29, top: 52, width: 66 } };
    case "poster": return { ...base, dark: true, content: { left: 6, top: 9, width: 48 }, rows: "glassDark", twoColumns: true, rowsUnit: 0.8, rowsBox: { left: 6, top: 60, width: 88 } };
    case "glass": return { ...base, dark: true, content: { left: 9, top: 9, width: 50 }, rows: "divided" };
    case "aurora": return { ...base, dark: true, content: { left: 6, top: 9, width: 64 }, rows: "glassDark", twoColumns: true, rowsUnit: 0.84, rowsBox: { left: 6, top: 52, width: 88 } };
    case "polaroid": return { ...base, dark: false, content: { left: 5, top: 9, width: 49 }, rows: "tiles" };
    case "mosaic": return { ...base, dark: false, head: "#ffffff", tail: S, ink: INK, badge: "glass", content: { left: 7, top: 7, width: 52 }, titleScale: 0.74, rows: "cards", rowsUnit: 0.7, rowsBox: { left: 3, top: 46, width: 60 } };
    case "detoure": {
      if (template === "silhouette") return { ...base, dark: true, ink: "#ffffff", head: "#ffffff", tail: S, badge: "glass", content: { left: 5, top: 9, width: 42 }, rows: "divided" };
      if (template === "relief") return { ...base, dark: false, head: DARK, tail: P, badge: "gradient", content: { left: 5, top: 8, width: 45 }, rows: "cards" };
      return { ...base, dark: false, head: P, tail: S, badge: "soft", content: { left: 5, top: 9, width: 42 }, rows: "pill" };
    }
    default: return { ...base, content: { left: 5, top: 8, width: 48 }, rows: layout.rows === "cards" ? "pill" : layout.rows === "airy" ? "tiles" : "divided" };
  }
}

function posterSpec(template: PublicationCardTemplate, options: CardOptions): SquareSpec {
  return isSquareCardTemplate(template) ? SPECS[template] : derivedSpec(template, options);
}

/** Style du cadre intérieur d’un plein cadre : celui choisi, sinon celui du modèle (« Cadre »). */
function coverBorder(template: PublicationCardTemplate, border: CardBorder): Exclude<CardBorder, "auto" | "aucune"> | null {
  if (border === "auto") return template === "frame" ? "simple" : null;
  return border === "aucune" ? null : border;
}

/** Bordure effective : celle choisie dans le Studio, sinon celle du modèle. */
const pickBorder = (border: CardBorder, fallback: Exclude<CardBorder, "auto">) => border === "auto" ? fallback : border;
const pickFrame = (frame: CardFrame, fallback: Exclude<CardFrame, "auto"> | "rect") => frame === "auto" ? fallback : frame;

/** Taille du titre (cqw) : le mot le plus long doit tenir dans la colonne, et plus le titre est long, plus il est petit. */
function titleSize(title: string, spec: SquareSpec, typography: CardOptions["typography"], rowsCount: number) {
  const condensed = typography === "condensed" || (spec.font === "condensed" && typography !== "modern");
  const words = title.trim().split(/\s+/);
  const longest = Math.max(...words.map(word => word.length), 1);
  const modern = typography === "modern";
  // Largeur moyenne d’un caractère (en em), mesurée sur des intitulés réels ; marge de sécurité incluse.
  const charWidth = modern ? 0.68 : condensed ? 0.58 : spec.upper ? 0.9 : 0.7;
  // Le surlignage au pinceau ajoute une marge de part et d’autre de chaque ligne.
  const byWord = spec.content.width / (longest * charWidth + (spec.highlight ? 0.5 : 0));
  const length = title.length;
  const byLength = (length <= 10 ? 11 : length <= 18 ? 9 : length <= 28 ? 7.4 : length <= 40 ? 6.2 : 5.2) * (condensed && !modern ? 1.18 : 1) * (spec.titleScale ?? 1);
  // Le surlignage au pinceau élargit chaque ligne : titre un peu plus petit pour tenir sur 4 lignes.
  return Math.max(4, Math.min(byWord, byLength) * (rowsCount >= 5 && !spec.rowsBox ? 0.9 : 1) * (spec.highlight && length > 24 ? 0.82 : 1));
}

function splitTitle(title: string, accentLast?: boolean) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return { head: title.trim(), tail: "" };
  return accentLast ? { head: words.slice(0, -1).join(" "), tail: words[words.length - 1] } : { head: words[0], tail: words.slice(1).join(" ") };
}

/** Plusieurs lieux séparés par une virgule, un point-virgule, une barre ou un tiret. */
function locationParts(value: string) {
  return value.split(/\s*(?:[,;/•·|]|\s[–—-]\s)\s*/).map(part => part.trim()).filter(Boolean);
}

function Svg({ children, className }: { children: React.ReactNode; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 size-full", className)}>{children}</svg>;
}

/** Fond et décor de chaque affiche (photo, forme de la zone de texte, motifs). */
function Background({ template, visual, uid }: { template: SquareCardTemplate; visual: PosterVisual | null; uid: string }) {
  const g = (name: string) => `${uid}-${name}`;
  const photo = (left: number, position = "object-[58%_18%]") => <PosterPhoto visual={visual} className="z-0" style={{ left: `${left}%` }} imgClassName={position} />;
  const dots = (x: number, y: number, w: number, h: number, color: string, opacity = 0.3) => <>
    <defs><pattern id={g(`dots-${x}-${y}`)} width="1.8" height="1.8" patternUnits="userSpaceOnUse"><circle cx=".9" cy=".9" r=".32" fill={color} /></pattern></defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${g(`dots-${x}-${y}`)})`} opacity={opacity} />
  </>;
  switch (template) {
    case "horizon": return <>
      {photo(34)}
      <Svg className="z-[1]">
        <defs><linearGradient id={g("p")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DARK} /><stop offset="1" stopColor="var(--sp-p-bright)" /></linearGradient></defs>
        <path d="M0,0 L63,0 C55,22 67,48 59,66 C53,80 47,92 44,100 L0,100 Z" fill="#ffffff" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M64.5,0 C56.5,22 68.5,48 60.5,66 C54.5,80 48.5,92 45.5,100" fill="none" stroke="var(--sp-p-bright)" strokeWidth=".55" opacity=".85" />
          <path d="M58,0 L100,0 L100,11 C90,4 77,6 66,18 C63,10 61,4 58,0 Z" fill={`url(#${g("p")})`} />
          <path d="M72,0 L100,0 L100,5 C92,2 82,3 75,9 Z" fill="var(--sp-p-bright)" opacity=".6" />
          <path d="M0,80 C10,84 22,92 30,100 L0,100 Z" fill={`url(#${g("p")})`} />
          <path d="M0,75 C12,79 24,88 35,100" fill="none" stroke="var(--sp-p-bright)" strokeWidth=".5" opacity=".7" />
          {dots(53, 5, 10, 8, P, 0.28)}
        </g>
      </Svg>
    </>;
    case "diagonale": return <>
      {photo(40)}
      <Svg className="z-[1]">
        <defs><linearGradient id={g("tri")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S} stopOpacity="0" /><stop offset="1" stopColor={S} stopOpacity=".95" /></linearGradient>
          <linearGradient id={g("bg")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sp-night)" /><stop offset="1" stopColor={DARK} /></linearGradient></defs>
        <path d="M0,0 L66,0 L48,100 L0,100 Z" fill={`url(#${g("bg")})`} />
        <path d="M0,0 L44,0 L0,46 Z" fill="#ffffff" opacity=".035" />
        <path d="M30,100 L56,30 L58,40 L40,100 Z" fill="#ffffff" opacity=".03" />
        <g data-reveal="decor" style={delay(140)}>
          <path d="M66,0 L69,0 L51,100 L48,100 Z" fill={S} />
          <path d="M71.5,0 L72.3,0 L54.3,100 L53.5,100 Z" fill={S} opacity=".7" />
          <path d="M48,100 L57,50 L62.5,100 Z" fill={`url(#${g("tri")})`} />
          {dots(2, 2, 18, 12, "#ffffff", 0.22)}
        </g>
      </Svg>
    </>;
    case "arc": return <>
      {photo(40)}
      <Svg className="z-[1]">
        <path d="M0,0 L57,0 C63.5,30 63.5,68 51,100 L0,100 Z" fill="#ffffff" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M57,0 L60,0 C66.5,30 66.5,68 54,100 L51,100 C63.5,68 63.5,30 57,0 Z" fill={S} />
          <path d="M0,87 C14,82 30,86 44,100 L0,100 Z" fill={P} />
          <path d="M0,84 C15,79 31,83 46,98" fill="none" stroke={S} strokeWidth="1" />
          <path d="M0,0 L17,0 C13,4.5 7,7.5 0,8.5 Z" fill={S} />
        </g>
      </Svg>
    </>;
    case "circuit": return <>
      {photo(42)}
      <Svg className="z-[1]">
        <defs><linearGradient id={g("bg")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={P} /><stop offset="1" stopColor="var(--sp-p-bright)" /></linearGradient></defs>
        <path d="M0,0 L60,0 C66,15 54,31 58,47 C62,63 51,81 57,100 L0,100 Z" fill={`url(#${g("bg")})`} />
        <path d="M60,0 C66,15 54,31 58,47 C62,63 51,81 57,100" fill="none" stroke="#ffffff" strokeWidth=".5" opacity=".45" />
        <g data-reveal="decor" style={delay(140)} fill="none" stroke="#ffffff" strokeWidth=".35" opacity=".55">
          <circle cx="48" cy="96" r="14" fill="#ffffff" opacity=".1" stroke="none" />
          <circle cx="4" cy="30" r="10" fill="#ffffff" opacity=".08" stroke="none" />
          <path d="M30,4 H40 L44,8 H52" /><path d="M34,9 H42 L45,12 H50" />
          <path d="M0,86 H8 L12,90 H22" /><path d="M0,90 H6 L10,94 H18" /><path d="M0,94 H4 L8,98 H14" />
          <g fill="#ffffff" stroke="none"><circle cx="30" cy="4" r=".7" /><circle cx="52" cy="8" r=".7" /><circle cx="50" cy="12" r=".7" /><circle cx="22" cy="90" r=".7" /><circle cx="18" cy="94" r=".7" /><circle cx="14" cy="98" r=".7" /></g>
        </g>
      </Svg>
    </>;
    case "terracotta": return <>
      {photo(36)}
      <Svg className="z-[1]">
        <path d="M0,4 C24,-1 54,0 61,15 C69,36 63,68 46,90 C40,97 32,100 24,100 L0,100 Z" fill="var(--sp-cream)" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M0,1.5 C25,-3.5 56.5,-2 63.5,14 C72,36 65.5,70 48,92.5 C42,99.5 34,102 25,102" fill="none" stroke={P} strokeWidth="1.6" />
          <path d="M0,3 C24.5,-2 55,-1 62,14.5 C70.5,36 64,69 47,91" fill="none" stroke={S} strokeWidth=".7" />
          <path d="M0,91 C8,87 18,90 26,100 L0,100 Z" fill={S} />
          <path d="M0,95 C9,92 15,95 20,100 L0,100 Z" fill="var(--sp-cream)" opacity=".55" />
          <path d="M0,0 L12,0 C8,2 4,3 0,4 Z" fill={S} opacity=".85" />
        </g>
      </Svg>
    </>;
    case "geometrique": return <>
      {photo(40)}
      <Svg className="z-[1]">
        <path d="M0,0 L64,0 L55,100 L0,100 Z" fill="#ffffff" />
        <g data-reveal="decor" style={delay(120)} fill={P}>
          <path d="M64,0 L65.6,0 L56.6,100 L55,100 Z" />
          <path d="M0,0 L16,0 L0,12 Z" opacity=".9" /><path d="M0,0 L8,0 L0,22 Z" opacity=".45" /><path d="M13,0 L26,0 L18,5 Z" opacity=".25" />
          <path d="M0,100 L0,82 L22,100 Z" opacity=".9" /><path d="M0,100 L0,90 L40,100 Z" opacity=".35" /><path d="M10,100 L28,92 L34,100 Z" opacity=".2" />
          <path d="M82,0 L100,0 L100,16 Z" opacity=".95" /><path d="M70,0 L88,0 L79,7 Z" opacity=".5" />
        </g>
      </Svg>
    </>;
    case "sauge": return <>
      {photo(38)}
      <Svg className="z-[1]">
        <path d="M0,0 L51,0 C56,18 49,38 53,58 C57,78 49,90 52,100 L0,100 Z" fill="#ffffff" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M51,0 L53.5,0 C58.5,18 51.5,38 55.5,58 C59.5,78 51.5,90 54.5,100 L52,100 C49,90 57,78 53,58 C49,38 56,18 51,0 Z" fill={P} />
          <path d="M0,0 L30,0 C24,5 12,11 0,13 Z" fill={P} />
          <path d="M0,10 C10,8.5 20,4 26,0" fill="none" stroke="#ffffff" strokeWidth=".4" opacity=".5" />
          <path d="M0,91 C14,85 31,89 47,100 L0,100 Z" fill={P} />
          <path d="M0,94 C14,89 30,92 42,100" fill="none" stroke="#ffffff" strokeWidth=".4" opacity=".5" />
        </g>
      </Svg>
    </>;
    case "jardin": return <>
      {photo(40)}
      <Svg className="z-[1]">
        <defs><linearGradient id={g("p")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={P} /><stop offset="1" stopColor="var(--sp-p-bright)" /></linearGradient></defs>
        <path d="M0,0 L58,0 C52,28 62,62 55,100 L0,100 Z" fill="#ffffff" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M58,0 L61.5,0 C55.5,28 65.5,62 58.5,100 L55,100 C62,62 52,28 58,0 Z" fill={`url(#${g("p")})`} />
          <path d="M0,0 L32,0 C22,3 9,8 0,17 Z" fill={`url(#${g("p")})`} />
          <path d="M0,0 L18,0 C11,3 4,6 0,10 Z" fill="var(--sp-p-bright)" opacity=".7" />
          <path d="M0,93 C18,87 38,92 55,100 L0,100 Z" fill={P} opacity=".9" />
          <path d="M0,97 C14,93 28,95 40,100 L0,100 Z" fill="var(--sp-p-bright)" opacity=".6" />
          {dots(40, 3, 12, 5, P, 0.4)}{dots(14, 90, 9, 5, P, 0.35)}
        </g>
      </Svg>
    </>;
    case "signal": return <>
      {photo(40)}
      <Svg className="z-[1]">
        <defs><linearGradient id={g("bg")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="var(--sp-p-soft)" /></linearGradient></defs>
        <path d="M0,0 L63,0 L51,100 L0,100 Z" fill={`url(#${g("bg")})`} />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M63,0 L67,0 L55,100 L51,100 Z" fill={P} />
          <path d="M68,0 L69.2,0 L57.2,100 L56,100 Z" fill={S} />
          <path d="M88,0 L80,10" stroke={S} strokeWidth="1.4" />
          <path d="M96,0 L86,12" stroke={P} strokeWidth=".9" />
          <path d="M0,84 L18,100 L10,100 L0,91 Z" fill={P} />
          <path d="M0,78 L26,100 L23,100 L0,81 Z" fill={S} />
          <path d="M0,0 L14,0 L0,10 Z" fill={P} opacity=".1" />
        </g>
      </Svg>
    </>;
    case "terrain": return <>
      {photo(32, "object-[50%_22%]")}
      <div aria-hidden="true" className="absolute inset-0 z-[1]" style={{ background: `linear-gradient(90deg, ${P} 30%, color-mix(in oklab, ${P} 55%, transparent) 52%, transparent 72%), linear-gradient(180deg, ${P} 0%, transparent 28%)` }} />
      <Svg className="z-[2]">
        <g data-reveal="decor" style={delay(140)} fill={S}>
          <path d="M84,0 L100,0 L100,16 Z" /><path d="M76,0 L78.2,0 L100,21.8 L100,24 Z" opacity=".8" />
          <path d="M0,84 L16,100 L0,100 Z" />
        </g>
      </Svg>
    </>;
    case "pinceau": return <>
      {photo(38)}
      <Svg className="z-[1]">
        <path d="M0,0 L56,0 C61,20 54,42 58,62 C61.5,80 54,92 57,100 L0,100 Z" fill="var(--sp-cream)" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M57,0 C62,20 55,42 59,62 C62.5,80 55,92 58,100" fill="none" stroke={S} strokeWidth=".7" />
          <path d="M3,7 L5,10.5" stroke={INK} strokeWidth=".75" strokeLinecap="round" /><path d="M6.3,5.5 L7.5,9.5" stroke={INK} strokeWidth=".75" strokeLinecap="round" />
          <path d="M0,96 C12,92 24,95 34,100 L0,100 Z" fill={S} opacity=".55" />
        </g>
      </Svg>
    </>;
    case "arche": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sp-cream)" }} />
      <Svg><g data-reveal="decor" style={delay(80)}>
        <circle cx="60" cy="16" r="9" fill={S} opacity=".9" />
        <path d="M5,90 H40" stroke={P} strokeWidth=".35" /><path d="M5,92.5 H28" stroke={S} strokeWidth=".35" />
      </g></Svg>
      <div aria-hidden="true" data-reveal="frame" style={{ ...delay(120), right: "4cqw", top: "11cqw", width: "40cqw", height: "82cqw", borderRadius: "20cqw 20cqw 2cqw 2cqw", border: `0.5cqw solid ${S}` }} className="absolute" />
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ right: "6cqw", top: "9cqw", width: "40cqw", height: "82cqw", borderRadius: "20cqw 20cqw 2cqw 2cqw" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_20%]" />
      </div>
    </>;
    case "orbite": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(circle at 70% 45%, color-mix(in oklab, ${P} 70%, #ffffff) 0%, ${P} 38%, color-mix(in oklab, ${P} 45%, #04030a) 100%)` }} />
      <Svg><g data-spin style={{ transformOrigin: "70% 46%" }}>
        <circle cx="70" cy="46" r="35" fill="none" stroke="#ffffff" strokeWidth=".3" strokeDasharray="1 1.4" opacity=".45" />
        <circle cx="70" cy="46" r="41" fill="none" stroke={S} strokeWidth=".25" opacity=".6" />
        <circle cx="37" cy="36" r="1.3" fill={S} /><circle cx="99" cy="62" r="1.1" fill={S} /><circle cx="50" cy="78" r=".8" fill="#ffffff" />
      </g></Svg>
      <div aria-hidden="true" className="absolute overflow-hidden rounded-full" style={{ left: "45cqw", top: "19cqw", width: "53cqw", height: "53cqw", boxShadow: `0 0 0 0.7cqw ${S}` }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
      </div>
    </>;
    case "ruban": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <div aria-hidden="true" data-reveal="frame" style={{ ...delay(120), right: "3cqw", top: "7cqw", width: "40cqw", height: "54cqw", borderRadius: "3cqw", border: `0.5cqw solid ${S}` }} className="absolute" />
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ right: "5cqw", top: "5cqw", width: "40cqw", height: "54cqw", borderRadius: "3cqw" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_20%]" />
      </div>
    </>;
    case "hexagone": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <Svg>
        <defs><pattern id={g("hex")} width="6" height="10.4" patternUnits="userSpaceOnUse"><path d="M3,0 L6,1.7 L6,5.2 L3,6.9 L0,5.2 L0,1.7 Z M3,6.9 L3,10.4" fill="none" stroke={P} strokeWidth=".18" /></pattern></defs>
        <rect width="100" height="100" fill={`url(#${g("hex")})`} opacity=".22" />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M60,22 L86,22 L99,46 L86,70 L60,70 L47,46 Z" fill="none" stroke={S} strokeWidth=".6" transform="translate(-2 3)" />
          <path d="M8,84 L14,84 L17,89.5 L14,95 L8,95 L5,89.5 Z" fill={S} /><path d="M20,90 L24,90 L26,93.5 L24,97 L20,97 L18,93.5 Z" fill={P} opacity=".7" />
        </g>
      </Svg>
      <div aria-hidden="true" className="absolute" style={{ left: "47cqw", top: "22cqw", width: "52cqw", height: "48cqw", clipPath: "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_22%]" />
      </div>
    </>;
    case "duo": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <Svg>
        <path d="M0,0 L100,0 L100,38 L0,50 Z" fill={P} />
        {dots(70, 4, 26, 10, "#ffffff", 0.18)}
        <g data-reveal="decor" style={delay(120)}><path d="M47.5,54 L49.5,54 L49.5,100 L47.5,100 Z" fill={S} /></g>
      </Svg>
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ left: "52cqw", top: "44cqw", right: 0, bottom: 0, borderTopLeftRadius: "10cqw" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
      </div>
    </>;
    case "soleil": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sp-cream)" }} />
      <Svg><g data-reveal="decor" style={delay(80)}>
        {Array.from({ length: 18 }, (_, index) => {
          const angle = (index * 20 * Math.PI) / 180;
          const spread = (5.5 * Math.PI) / 180;
          const point = (a: number) => `${(73 + Math.cos(a) * 95).toFixed(2)},${(48 + Math.sin(a) * 95).toFixed(2)}`;
          return <path key={index} d={`M73,48 L${point(angle - spread)} L${point(angle + spread)} Z`} fill={S} opacity={index % 2 ? 0.16 : 0.3} />;
        })}
        <path d="M0,91 C9,88 19,92 28,100 L0,100 Z" fill={P} />
        <path d="M0,88 C10,85 21,89 31,99" fill="none" stroke={S} strokeWidth=".8" />
      </g></Svg>
      <div aria-hidden="true" data-spin className="absolute rounded-full" style={{ left: "47cqw", top: "21cqw", width: "52cqw", height: "52cqw", border: `0.5cqw dashed ${P}`, opacity: 0.55 }} />
      <div aria-hidden="true" className="absolute overflow-hidden rounded-full" style={{ left: "50cqw", top: "24cqw", width: "46cqw", height: "46cqw", boxShadow: `0 0 0 1.2cqw ${S}` }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
      </div>
    </>;
    case "bloc": return <>
      {photo(46)}
      <Svg className="z-[1]">
        <defs><pattern id={g("hatch")} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.1" height="2.4" fill={S} /></pattern></defs>
        <path d="M0,0 L63,0 L51,100 L0,100 Z" fill={P} />
        <path d="M0,0 L40,0 L0,30 Z" fill="#ffffff" opacity=".05" />
        <g data-reveal="decor" style={delay(140)}>
          <path d="M63,0 L66.5,0 L54.5,100 L51,100 Z" fill={S} />
          <path d="M0,88 L52.5,88 L51,100 L0,100 Z" fill={`url(#${g("hatch")})`} opacity=".9" />
          {dots(42, 4, 16, 9, "#ffffff", 0.25)}
        </g>
      </Svg>
    </>;
    case "cercles": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <Svg><g data-reveal="decor" style={delay(80)}>
        <circle cx="76" cy="40" r="31" fill={P} opacity=".1" />
        <circle cx="90" cy="70" r="17" fill={S} opacity=".75" />
        <circle cx="56" cy="16" r="6" fill={S} opacity=".55" />
        <circle cx="60" cy="76" r="9" fill={P} />
        <circle cx="9" cy="93" r="13" fill={S} opacity=".35" /><circle cx="22" cy="99" r="7" fill={P} opacity=".85" />
      </g></Svg>
      <div aria-hidden="true" className="poster-lift absolute overflow-hidden rounded-full" style={{ left: "52cqw", top: "16cqw", width: "46cqw", height: "46cqw", boxShadow: "0 0 0 1.4cqw #ffffff" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
      </div>
    </>;
    case "zigzag": {
      const teeth = 10;
      const edge = Array.from({ length: teeth * 2 + 1 }, (_, index) => `${index % 2 ? 57 : 61.5},${(index * 100) / (teeth * 2)}`);
      return <>
        {photo(42)}
        <Svg className="z-[1]">
          <path d={`M0,0 L${edge.join(" L")} L0,100 Z`} fill="#ffffff" />
          <g data-reveal="decor" style={delay(120)}>
            <polyline points={edge.map(point => { const [x, y] = point.split(","); return `${Number(x) + 2.2},${y}`; }).join(" ")} fill="none" stroke={S} strokeWidth="1.2" />
            <polyline points="0,90 5,86 10,90 15,86 20,90 25,86 30,90" fill="none" stroke={P} strokeWidth="1" />
            <polyline points="0,95 5,91 10,95 15,91 20,95 25,91 30,95" fill="none" stroke={S} strokeWidth="1" />
            <path d="M0,0 L18,0 L0,9 Z" fill={P} />
          </g>
        </Svg>
      </>;
    }
    case "ligne": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "#faf8f4" }} />
      <Svg><g data-reveal="decor" style={delay(80)} fill="none">
        <rect x="3.5" y="3.5" width="93" height="93" stroke={P} strokeWidth=".25" />
        <path d="M3.5,10 V3.5 H10 M90,3.5 H96.5 V10 M3.5,90 V96.5 H10 M90,96.5 H96.5 V90" stroke={S} strokeWidth=".9" />
        <path d="M8,88 H40" stroke={S} strokeWidth=".35" />
      </g></Svg>
      <div aria-hidden="true" data-reveal="frame" style={{ ...delay(120), right: "6.5cqw", top: "12cqw", width: "38cqw", height: "76cqw", border: `0.35cqw solid ${S}` }} className="absolute" />
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ right: "9cqw", top: "9cqw", width: "38cqw", height: "76cqw" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_20%]" />
      </div>
    </>;
    case "banniere": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: "56cqw" }}><PosterPhoto visual={visual} imgClassName="object-[55%_22%]" /></div>
      <Svg className="z-[1]">
        <path d="M0,34 L100,26 L100,62 L0,68 Z" fill={P} />
        <g data-reveal="decor" style={delay(120)}>
          <path d="M0,69.6 L100,63.6" stroke={S} strokeWidth="1.1" />
          <path d="M0,32.4 L100,24.4" stroke={S} strokeWidth=".6" />
          {dots(80, 31, 16, 8, "#ffffff", 0.3)}
        </g>
      </Svg>
    </>;
    case "ocean": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(165deg, var(--sp-p-bright) -20%, ${P} 35%, ${DARK} 100%)` }} />
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ left: "53cqw", top: "7cqw", right: "4cqw", height: "68cqw", borderRadius: "22cqw 3cqw 3cqw 3cqw", boxShadow: `0 0 0 0.8cqw ${S}` }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_20%]" />
      </div>
      <Svg className="z-[1]"><g data-reveal="decor" style={delay(140)}>
        <path d="M0,82 C18,76 34,88 52,82 C70,76 84,86 100,79 L100,100 L0,100 Z" fill="#ffffff" opacity=".12" />
        <path d="M0,89 C16,84 34,94 54,88 C72,83 86,91 100,86 L100,100 L0,100 Z" fill="#ffffff" opacity=".18" />
        <path d="M0,85.5 C18,80 34,91 52,85.5 C70,80 84,89 100,83" fill="none" stroke={S} strokeWidth=".7" />
        <circle cx="8" cy="6" r="1.1" fill={S} /><circle cx="14" cy="9" r=".7" fill="#ffffff" opacity=".6" />
      </g></Svg>
    </>;
    case "eclat": return <>
      <div aria-hidden="true" className="absolute inset-0 bg-white" />
      <Svg><g data-reveal="decor" style={delay(80)}>
        <path d="M58,12 C72,2 96,8 98,30 C100,50 92,72 74,78 C56,84 44,70 46,52 C48,36 46,20 58,12 Z" fill={P} opacity=".14" />
        <path d="M84,58 C94,56 100,66 96,76 C92,86 80,88 76,80 C72,72 76,60 84,58 Z" fill={S} opacity=".8" />
        <path d="M2,86 C10,80 22,84 24,92 C26,100 12,102 6,98 C0,95 -2,90 2,86 Z" fill={S} opacity=".4" />
        {[[52, 9, 2.2], [94, 44, 1.6], [40, 94, 1.8]].map(([x, y, r]) => <path key={`${x}-${y}`} d={`M${x},${y - r * 2} L${x + r * 0.5},${y - r * 0.5} L${x + r * 2},${y} L${x + r * 0.5},${y + r * 0.5} L${x},${y + r * 2} L${x - r * 0.5},${y + r * 0.5} L${x - r * 2},${y} L${x - r * 0.5},${y - r * 0.5} Z`} fill={P} />)}
      </g></Svg>
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ left: "50cqw", top: "15cqw", width: "46cqw", height: "56cqw", borderRadius: "58% 42% 54% 46% / 46% 52% 48% 54%", boxShadow: `0 0 0 1cqw ${S}` }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
      </div>
    </>;
    case "vitrine": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(135deg, var(--sp-p-soft) 0%, #ffffff 60%)` }} />
      <Svg>{dots(4, 86, 20, 9, P, 0.35)}{dots(78, 2, 18, 7, P, 0.3)}</Svg>
      <div aria-hidden="true" data-reveal="frame" style={{ ...delay(100), right: "6cqw", top: "13cqw", width: "40cqw", height: "70cqw", borderRadius: "3cqw", background: S, transform: "rotate(-5deg)" }} className="absolute" />
      <div aria-hidden="true" className="poster-lift absolute overflow-hidden bg-white" style={{ right: "8cqw", top: "10cqw", width: "40cqw", height: "72cqw", borderRadius: "3cqw", border: "1.2cqw solid #ffffff", transform: "rotate(3deg)" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_20%]" />
      </div>
    </>;
  }
}

/** Triangles d’angle (bas gauche) : aplat principal et bande secondaire, comme sur les affiches. */
function CornerWedges({ dark }: { dark: boolean }) {
  return <svg aria-hidden="true" data-reveal="decor" style={delay(140)} viewBox="0 0 120 80" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 z-[1]" width="100%" height="100%">
    <path d="M0,80 L0,34 L46,80 Z" fill={dark ? "rgb(255 255 255 / .14)" : P} />
    <path d="M0,24 L0,16 L64,80 L56,80 Z" fill={S} />
  </svg>;
}

function DotGrid({ style, color }: { style: React.CSSProperties; color: string }) {
  return <div aria-hidden="true" data-reveal="decor" className="pointer-events-none absolute" style={{ ...delay(140), ...style, backgroundImage: `radial-gradient(${color} 0.28cqw, transparent 0.34cqw)`, backgroundSize: "1.8cqw 1.8cqw" }} />;
}

function initials(name: string | null | undefined) {
  return (name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

const sparkle = (x: number, y: number, r: number, fill: string) => <path key={`${x}-${y}`} d={`M${x},${y - r * 2} L${x + r * 0.45},${y - r * 0.45} L${x + r * 2},${y} L${x + r * 0.45},${y + r * 0.45} L${x},${y + r * 2} L${x - r * 0.45},${y + r * 0.45} L${x - r * 2},${y} L${x - r * 0.45},${y - r * 0.45} Z`} fill={fill} />;

/**
 * Modèles Signature avec personne détourée : la personne sort de sa forme (disque, panneau
 * arrondi, forme organique). Forme et bordure suivent les options du Studio.
 */
function DetoureBackground({ template, visual, options }: { template: PublicationCardTemplate; visual: PosterVisual | null; options: CardOptions }) {
  const cutoutSrc = visual ? posterCutoutSrc(visual) : null;
  if (template === "silhouette") return <>
    <div aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(circle at 72% 52%, color-mix(in oklab, ${P} 78%, #ffffff) 0%, ${P} 34%, var(--sp-night) 100%)` }} />
    <Svg><g data-reveal="decor" style={delay(80)}>
      <circle cx="71" cy="57" r="40" fill="none" stroke="#ffffff" strokeWidth=".25" strokeDasharray="1 1.4" opacity=".35" />
      <path d="M0,0 L36,0 L0,30 Z" fill="#ffffff" opacity=".04" />
      {sparkle(46, 18, 1.1, S)}{sparkle(95, 30, 0.8, "#ffffff")}{sparkle(52, 92, 0.7, S)}
    </g></Svg>
    <DotGrid style={{ left: "4cqw", bottom: "4cqw", width: "16cqw", height: "8cqw", opacity: 0.35 }} color="rgb(255 255 255 / .8)" />
    {visual && <CutoutStage shape={pickFrame(options.frame, "rond") as Exclude<CardFrame, "auto">} border={pickBorder(options.border, "double")} colors={{ main: S, outer: "rgb(255 255 255 / .45)" }}
      fill={`radial-gradient(circle at 50% 35%, color-mix(in oklab, ${S} 80%, #ffffff), ${S} 55%, color-mix(in oklab, ${S} 70%, ${P}))`} visual={visual} cutoutSrc={cutoutSrc}
      box={{ left: 49, top: 33, width: 48, height: 48 }} split={0.48} rise={1.36} />}
  </>;
  if (template === "relief") return <>
    <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(160deg, #ffffff 30%, var(--sp-p-soft))" }} />
    <Svg><g data-reveal="decor" style={delay(80)}>
      <circle cx="92" cy="22" r="13" fill={S} opacity=".9" />
      <path d="M0,90 C12,86 24,90 34,100 L0,100 Z" fill={P} /><path d="M0,86 C13,82 26,86 38,98" fill="none" stroke={S} strokeWidth=".9" />
    </g></Svg>
    <DotGrid style={{ left: "40cqw", top: "5cqw", width: "14cqw", height: "8cqw", opacity: 0.4 }} color={P} />
    {visual && <CutoutStage shape={pickFrame(options.frame, "arrondi") as Exclude<CardFrame, "auto">} border={pickBorder(options.border, "simple")} colors={{ main: S, outer: P }}
      fill={`linear-gradient(160deg, ${P}, ${DARK})`} visual={visual} cutoutSrc={cutoutSrc}
      box={{ left: 51, top: 40, width: 45, height: 55 }} split={0.3} rise={1.5}>
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / .22) 0.3cqw, transparent 0.36cqw)", backgroundSize: "2.2cqw 2.2cqw" }} />
    </CutoutStage>}
  </>;
  return <>
    <div aria-hidden="true" className="absolute inset-0 bg-white" />
    <Svg><g data-reveal="decor" style={delay(80)}>
      <path d="M58,8 C74,0 98,8 99,32 C100,52 92,70 76,76 C58,82 46,68 47,50 C48,34 46,16 58,8 Z" fill={P} opacity=".1" />
      <path d="M2,86 C10,80 22,84 24,92 C26,100 12,102 6,98 C0,95 -2,90 2,86 Z" fill={S} opacity=".45" />
      {sparkle(50, 12, 1.8, P)}{sparkle(96, 44, 1.3, S)}{sparkle(44, 90, 1.4, P)}{sparkle(90, 92, 0.9, S)}
    </g></Svg>
    <DotGrid style={{ left: "80cqw", top: "4cqw", width: "14cqw", height: "8cqw", opacity: 0.4 }} color={S} />
    {visual && <CutoutStage shape={pickFrame(options.frame, "organique") as Exclude<CardFrame, "auto">} border={pickBorder(options.border, "degrade")} colors={{ main: S, outer: P }}
      fill={`linear-gradient(150deg, ${S}, color-mix(in oklab, ${S} 45%, ${P}) 60%, ${P})`} visual={visual} cutoutSrc={cutoutSrc}
      box={{ left: 50, top: 30, width: 47, height: 54 }} split={0.45} rise={1.32} />}
  </>;
}

/**
 * Fonds des modèles Panneau photo, Plein cadre et Signature au format affiche : chaque famille
 * garde sa composition d’origine (découpe propre au modèle, photo plein cadre, mises en page Signature).
 */
function FamilyBackground({ template, visual, headline, ownerName, options }: { template: PublicationCardTemplate; visual: PosterVisual | null; headline: string; ownerName?: string | null; options: CardOptions }) {
  const layout = CARD_LAYOUTS[template];
  /** Portrait cadré (Signature) : forme et bordure du Studio, sinon celles du modèle. */
  const framed = (box: { left: number; top: number; width: number; height: number }, fallback: { shape: Exclude<CardFrame, "auto"> | "rect"; border: Exclude<CardBorder, "auto">; outer?: string }, imgClassName = "object-[55%_14%]") => {
    const shape = pickFrame(options.frame, fallback.shape);
    const area = frameBox(shape, box);
    return <PhotoFrame shape={shape} border={pickBorder(options.border, fallback.border)} colors={{ main: S, outer: fallback.outer ?? "#ffffff" }} visual={visual} aspect={area.width / area.height} spin className="z-[2]" imgClassName={imgClassName}
      style={{ left: `${area.left}cqw`, top: `${area.top}cqw`, width: `${area.width}cqw`, height: `${area.height}cqw` }} />;
  };
  const photo = (imgClassName = "object-[55%_16%]", style?: React.CSSProperties) => <PosterPhoto visual={visual} className="z-0" style={style} imgClassName={imgClassName} />;
  const darkFill = `linear-gradient(160deg, ${DARK}, var(--sp-night))`;
  switch (layout.family) {
    case "panel":
    case "neon": {
      const neon = layout.family === "neon";
      const dark = layout.solid || neon;
      // Bord du modèle (découpe d’origine) ou forme choisie dans le Studio ; le liseré suit exactement le bord.
      const legacy = edgeFromClip(layout.clip);
      const edge = resolveEdge(options.edge, legacy.edge);
      const region: PanelRegion = options.edge === "auto" ? { left: 56, clip: layout.clip } : panelRegion(edge);
      const border = pickBorder(options.border, neon ? "lueur" : "double");
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: neon ? "var(--sc-night)" : dark ? darkFill : "#ffffff" }} />
        {neon && <div aria-hidden="true" className="absolute rounded-full blur-3xl" style={{ left: "-12cqw", top: "-12cqw", width: "46cqw", height: "46cqw", background: P, opacity: 0.4 }} />}
        <DotGrid style={{ left: "38cqw", top: "3.5cqw", width: "13cqw", height: "7cqw", opacity: 0.45 }} color={dark ? "rgb(255 255 255 / .7)" : P} />
        {!neon && <div aria-hidden="true" className="absolute bottom-0 left-0 z-[1]" style={{ width: "24cqw", height: "16cqw" }}><CornerWedges dark={dark} /></div>}
        <PanelPhoto region={region} visual={visual} imgClassName={cn("object-[58%_16%]", neon && "grayscale contrast-125")}>
          {neon && <div className="absolute inset-0 z-[2] mix-blend-color" style={{ background: P }} />}
          {!region.fade && <div className="absolute inset-0 z-[2]" style={{ background: "linear-gradient(90deg, color-mix(in oklab, var(--sp-night) 28%, transparent), transparent 45%)" }} />}
        </PanelPhoto>
        {edge !== "fondu" && <EdgeBorder edge={edge} style={border} colors={{ main: neon ? "var(--sc-glow)" : S, outer: dark ? "rgb(255 255 255 / .4)" : P }} scale={1.3} />}
      </>;
    }
    case "cover": {
      const veil: Record<string, string> = {
        immersive: "linear-gradient(90deg, var(--sp-night) 30%, color-mix(in oklab, var(--sp-night) 70%, transparent) 52%, transparent 78%)",
        overlay: "linear-gradient(0deg, var(--sp-night) 38%, color-mix(in oklab, var(--sp-night) 62%, transparent) 60%, transparent 85%)",
        frame: "linear-gradient(90deg, color-mix(in oklab, var(--sp-night) 88%, transparent) 30%, color-mix(in oklab, var(--sp-night) 45%, transparent) 70%)",
        duotone: "linear-gradient(90deg, color-mix(in oklab, var(--sp-night) 94%, transparent) 28%, color-mix(in oklab, var(--sp-night) 50%, transparent) 58%, transparent)",
        cinema: "linear-gradient(90deg, var(--sp-night) 26%, color-mix(in oklab, var(--sp-night) 60%, transparent) 52%, transparent 80%)",
        degrade: "linear-gradient(112deg, var(--sp-night) 12%, color-mix(in oklab, var(--sp-p) 80%, transparent) 46%, color-mix(in oklab, var(--sp-s) 38%, transparent) 100%)",
      };
      // Photo décalée à droite (le sujet reste visible à côté du texte), plein cadre pour « Superposé ».
      const offset = template === "overlay" ? 0 : template === "frame" ? 22 : 28;
      const inset = coverBorder(template, options.border);
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sp-night)" }} />
        <div aria-hidden="true" className="absolute inset-y-0 right-0 overflow-hidden" style={{ left: `${offset}cqw` }}>
          {photo(template === "overlay" ? "object-[55%_12%]" : "object-[55%_16%]")}
          {template === "duotone" && <div className="absolute inset-0 z-[2] mix-blend-multiply" style={{ background: P }} />}
        </div>
        <div aria-hidden="true" className="absolute inset-0 z-[1]" style={{ background: veil[template] ?? veil.immersive }} />
        {inset && <div aria-hidden="true" data-reveal="frame" data-frame-shape={pickFrame(options.frame, "rect")} className="absolute z-[2]" style={{ ...delay(120), inset: template === "cinema" ? "14cqw 4cqw" : "4cqw" }}>
          <FrameRing shape={pickFrame(options.frame, "rect")} style={inset} colors={{ main: S, outer: "rgb(255 255 255 / .55)" }} scale={1.1} />
        </div>}
        {template === "cinema" && <>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-[2] bg-black" style={{ height: "10cqw" }} /><div aria-hidden="true" data-reveal="line" className="absolute inset-x-0 z-[2]" style={{ top: "10cqw", height: "0.7cqw", background: S }} />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[2] bg-black" style={{ height: "10cqw" }} /><div aria-hidden="true" data-reveal="line" className="absolute inset-x-0 z-[2]" style={{ bottom: "10cqw", height: "0.7cqw", background: S }} />
        </>}
        {(template === "immersive" || template === "duotone" || template === "degrade") && <Svg className="z-[2]"><g data-reveal="decor" style={delay(140)} fill={S}>
          <path d="M84,0 L100,0 L100,16 Z" /><path d="M76,0 L78.2,0 L100,21.8 L100,24 Z" opacity=".8" /><path d="M0,86 L14,100 L0,100 Z" />
        </g></Svg>}
      </>;
    }
    case "magazine": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sc-paper)" }} />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: "53cqw" }}>
        {photo("object-[55%_10%]")}
        <div className="absolute inset-0 z-[1]" style={{ background: "linear-gradient(0deg, var(--sp-night) 4%, color-mix(in oklab, var(--sp-night) 50%, transparent) 50%, transparent 80%)" }} />
      </div>
      <div aria-hidden="true" data-reveal="line" className="absolute inset-x-0 z-[1]" style={{ ...delay(240), top: "53cqw", height: "1.4cqw", background: `linear-gradient(90deg, ${S} 0 30%, ${P} 30% 100%)` }} />
    </>;
    case "corporate": {
      const ownerInitials = initials(ownerName);
      return <>
        <div aria-hidden="true" className="absolute inset-0 bg-white" />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: "24cqw", background: `linear-gradient(180deg, ${P}, ${DARK})` }}>
          <div className="absolute inset-x-0 top-0" style={{ height: "1.4cqw", background: S }} />
          <div className="absolute rounded-full" style={{ left: "-10cqw", bottom: "-10cqw", width: "30cqw", height: "30cqw", border: "3cqw solid rgb(255 255 255 / .1)" }} />
        </div>
        <div data-reveal="badge" style={{ ...delay(40), left: "5.5cqw", top: "6cqw", width: "13cqw", height: "13cqw", fontSize: "4.4cqw", boxShadow: `0 0 0 0.5cqw ${S}` }} className="absolute z-[2] grid place-items-center rounded-full bg-white/15 font-black tracking-wide text-white">{ownerInitials || "·"}</div>
        <span data-testid="network-post-template-badge" className="absolute z-[2] truncate font-black uppercase text-white/90 [writing-mode:vertical-rl]" style={{ left: "12cqw", bottom: "6cqw", transform: "translateX(-50%) rotate(180deg)", maxHeight: "62cqw", fontSize: "2.6cqw", letterSpacing: ".32em" }}>{headline}</span>
        <DotGrid style={{ right: "4cqw", top: "40cqw", width: "12cqw", height: "6cqw", opacity: 0.35 }} color={P} />
        {visual && framed({ left: 75, top: 6, width: 21, height: 21 }, { shape: "rond", border: "double", outer: P })}
      </>;
    }
    case "poster": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(150deg, ${P}, ${DARK})` }} />
      <div aria-hidden="true" className="absolute rounded-full bg-black/15" style={{ left: "-18cqw", bottom: "-24cqw", width: "60cqw", height: "60cqw" }} />
      <div aria-hidden="true" className="absolute bottom-0 left-0 z-[1]" style={{ width: "24cqw", height: "16cqw" }}><CornerWedges dark /></div>
      {visual && framed({ left: 58, top: 8, width: 36, height: 36 }, { shape: "rond", border: "pointille" })}
    </>;
    case "glass": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sp-night)" }} />
      <div aria-hidden="true" className="absolute inset-0">{photo("object-[60%_14%]")}</div>
      <div aria-hidden="true" className="absolute inset-0 z-[1]" style={{ background: "linear-gradient(135deg, color-mix(in oklab, var(--sp-night) 70%, transparent), color-mix(in oklab, var(--sp-night) 20%, transparent) 55%, color-mix(in oklab, var(--sp-p) 35%, transparent))" }} />
      <div aria-hidden="true" data-reveal="panel" className="poster-lift absolute z-[2] backdrop-blur-md" style={{ ...delay(60), left: "4cqw", top: "4cqw", bottom: "4cqw", width: "60cqw", borderRadius: "3cqw", border: "0.25cqw solid rgb(255 255 255 / .22)", borderLeft: `1cqw solid ${S}`, background: "color-mix(in oklab, var(--sp-night) 40%, transparent)" }} />
    </>;
    case "aurora": return <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: "var(--sp-night)" }}>
        <div className="poster-aurora-blob absolute rounded-full blur-3xl" style={{ left: "-15%", top: "-30%", width: "80%", height: "80%", background: P }} />
        <div className="poster-aurora-blob poster-aurora-blob-2 absolute rounded-full blur-3xl" style={{ right: "-12%", top: "8%", width: "60%", height: "60%", background: S, opacity: 0.6 }} />
        <div className="poster-aurora-blob poster-aurora-blob-3 absolute rounded-full blur-3xl" style={{ left: "20%", bottom: "-40%", width: "75%", height: "75%", background: "var(--sc-glow)", opacity: 0.5 }} />
      </div>
      {visual && framed({ left: 74, top: 6, width: 21, height: 21 }, { shape: "rond", border: "simple" })}
    </>;
    case "polaroid": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sc-paper)" }} />
      <div aria-hidden="true" className="absolute bottom-0 left-0 z-[1]" style={{ width: "24cqw", height: "16cqw" }}><CornerWedges dark={false} /></div>
      {visual && options.frame !== "auto" && framed({ left: 55, top: 10, width: 39, height: 52 }, { shape: "rect", border: "simple" })}
      {visual && options.frame === "auto" && <figure aria-hidden="true" data-reveal="frame" className="poster-lift absolute z-[2] bg-white" style={{ ...delay(120), left: "55cqw", top: "10cqw", width: "39cqw", padding: "1.6cqw 1.6cqw 8cqw", transform: "rotate(3deg)" }}>
        <span className="absolute left-1/2 z-10 opacity-90" style={{ top: "-2cqw", width: "13cqw", height: "3.6cqw", background: S, transform: "translateX(-50%) rotate(-4deg)" }} />
        <div className="relative overflow-hidden bg-[var(--sc-panel)]" style={{ aspectRatio: "4 / 5" }}>{photo("object-[55%_14%]")}</div>
        {ownerName && <figcaption className="poster-serif absolute inset-x-0 truncate px-[2cqw] text-center" style={{ bottom: "2.2cqw", fontSize: "2.8cqw", color: INK }}>{ownerName}</figcaption>}
      </figure>}
    </>;
    case "mosaic": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "var(--sp-p-soft)" }} />
      <div aria-hidden="true" className="absolute overflow-hidden" style={{ left: "3cqw", top: "3cqw", width: "60cqw", height: "40cqw", borderRadius: "3cqw", background: `linear-gradient(140deg, ${P}, ${DARK})` }}>
        <div className="absolute rounded-full" style={{ right: "-6cqw", top: "-8cqw", width: "24cqw", height: "24cqw", border: `3cqw solid color-mix(in oklab, ${S} 45%, transparent)` }} />
      </div>
      {options.frame === "auto" ? <div aria-hidden="true" className="absolute overflow-hidden bg-[var(--sc-panel)]" style={{ left: "65cqw", top: "3cqw", width: "32cqw", height: "94cqw", borderRadius: "3cqw", boxShadow: `inset 0 -1.2cqw 0 ${S}` }}>{photo("object-[55%_14%]")}</div>
        : framed({ left: 65, top: 6, width: 32, height: 88 }, { shape: "arrondi", border: "simple" })}
    </>;
    case "detoure": return <DetoureBackground template={template} visual={visual} options={options} />;
    default: return null;
  }
}

function Badge({ spec, text, solidBackground }: { spec: SquareSpec; text: string; solidBackground: boolean }) {
  const Icon = isInternshipHeadline(text) ? GraduationCap : BriefcaseBusiness;
  const pill = "inline-flex max-w-full items-center truncate rounded-full font-extrabold uppercase";
  const size: React.CSSProperties = { fontSize: "2.6cqw", height: "6.4cqw", paddingInline: "3cqw", gap: "1.6cqw", letterSpacing: ".05em" };
  const common = { "data-testid": "network-post-template-badge", "data-reveal": "badge" } as const;
  if (spec.badge === "none") return null;
  if (spec.badge === "eyebrow") return <p {...common} style={{ ...delay(40), fontSize: "2.3cqw", letterSpacing: ".22em", color: spec.badgeColor }} className="truncate font-extrabold uppercase">{text}</p>;
  if (spec.badge === "gradient") return <span {...common} style={{ ...delay(40), ...size, background: `linear-gradient(90deg, ${DARK}, ${P})` }} className={cn(pill, "text-white")}><Icon style={{ width: "3.8cqw", height: "3.8cqw" }} className="shrink-0" />{text}</span>;
  if (spec.badge === "soft") return <span {...common} style={{ ...delay(40), ...size, background: `color-mix(in oklab, ${S} 55%, #ffffff)`, color: P }} className={pill}>{text}</span>;
  if (spec.badge === "solid") return <span {...common} style={{ ...delay(40), ...size, background: S }} className={cn(pill, "text-white")}>{text}</span>;
  if (spec.badge === "outline") return <span {...common} style={{ ...delay(40), ...size, border: `0.3cqw solid ${S}`, color: S }} className={pill}>{text}</span>;
  return <span {...common} style={{ ...delay(40), ...size, background: solidBackground ? "rgb(255 255 255 / .16)" : "transparent", border: "0.25cqw solid rgb(255 255 255 / .35)" }} className={cn(pill, "text-white")}>{text}</span>;
}

const TILE_TINTS = [P, "#1E9E4A", "#6B3FC4", "#D97706", "#0E7490"];

function Rows({ rows, spec, unit }: { rows: PosterRow[]; spec: SquareSpec; unit: number }) {
  const icon = 8.4 * unit;
  const glyph = 4 * unit;
  const value: React.CSSProperties = { fontSize: `${2.85 * unit}cqw`, lineHeight: 1.22, color: spec.ink };
  const label: React.CSSProperties = { fontSize: `${2.05 * unit}cqw`, letterSpacing: ".06em" };
  const style = spec.rows;
  const noLabel = style === "solid" || style === "solidAltSep" || style === "glass" || style === "pillNoLabel" || style === "pillDivider" || style === "check";
  if (style === "divided" || style === "cards") return <dl className={cn(spec.twoColumns ? "grid grid-cols-2" : "flex flex-col")} style={{ gap: style === "cards" ? `${1.6 * unit}cqw` : 0, columnGap: spec.twoColumns ? `${2 * unit}cqw` : undefined }}>
    {rows.map(({ icon: Icon, label: name, value: text, full }, index) => <div key={name} data-reveal="row" style={{ ...delay(330, index), gridColumn: full ? "1 / -1" : undefined, ...(style === "cards" ? { padding: `${1.5 * unit}cqw ${1.8 * unit}cqw`, borderRadius: "2cqw", background: "#ffffff", border: "0.25cqw solid #e3e6ec" } : { paddingBlock: `${1.7 * unit}cqw`, borderTop: index > 0 ? `0.25cqw solid ${spec.dark ? "rgb(255 255 255 / .15)" : "#e3e6ec"}` : undefined }) }} data-testid={name === "Contrat" ? "network-post-template-contract-mode" : full ? "poster-contact-row" : undefined} className="relative flex min-w-0 items-center">
      <span className="grid shrink-0 place-items-center rounded-full" style={{ width: `${icon}cqw`, height: `${icon}cqw`, background: spec.glow ? "transparent" : spec.dark ? S : P, color: spec.glow ? "var(--sc-glow)" : spec.dark ? "var(--sp-night)" : "#ffffff", boxShadow: spec.glow ? "inset 0 0 0 0.3cqw var(--sc-glow), 0 0 2.4cqw -0.6cqw var(--sc-glow)" : undefined }}><Icon style={{ width: `${glyph}cqw`, height: `${glyph}cqw` }} /></span>
      <div className="min-w-0" style={{ marginLeft: `${2.6 * unit}cqw` }}>
        <dt className="font-extrabold uppercase" style={{ ...label, color: spec.glow ? "var(--sc-glow)" : spec.dark ? S : DARK }}>{name}</dt>
        <dd title={text} className={cn(full ? "[overflow-wrap:anywhere]" : "line-clamp-3 break-words", "font-semibold")} style={{ ...value, color: spec.dark ? "#ffffff" : INK }}>{(name === "Rémunération" || name === "Tarif") ? <span className="amount" style={{ color: "inherit" }}>{text}</span> : text}</dd>
      </div>
    </div>)}
  </dl>;
  return <dl className={cn(style === "grid2" || spec.twoColumns ? "grid grid-cols-2" : "flex flex-col")} style={{ gap: `${(style === "solidAltSep" ? 0 : 2.1) * unit}cqw` }}>
    {rows.map(({ icon: Icon, label: name, value: text, full }, index) => {
      const circleColor = style === "solidAltSep" ? (index % 2 ? S : P) : style === "solid" || style === "check" || style === "glassDark" || spec.highlight ? S : P;
      const circle = <span className="grid shrink-0 place-items-center rounded-full" style={{
        width: `${icon}cqw`, height: `${icon}cqw`,
        background: style === "glass" ? "#ffffff" : style === "rule" ? "var(--sp-p-soft)" : style === "tiles" ? `color-mix(in oklab, ${TILE_TINTS[index % TILE_TINTS.length]} 13%, #ffffff)` : circleColor,
        color: style === "glass" || style === "rule" ? P : style === "tiles" ? TILE_TINTS[index % TILE_TINTS.length] : style === "check" || style === "glassDark" || spec.highlight ? "var(--sp-night)" : "#ffffff",
        borderRadius: style === "tiles" ? "2cqw" : undefined,
        boxShadow: style === "glass" ? `inset 0 0 0 0.3cqw ${P}` : undefined,
      }}>{style === "check" ? <Check style={{ width: `${glyph}cqw`, height: `${glyph}cqw` }} strokeWidth={3} /> : <Icon style={{ width: `${glyph}cqw`, height: `${glyph}cqw` }} />}</span>;
      const hideLabel = noLabel && !full;
      const term = <dt className={hideLabel ? "sr-only" : "font-extrabold uppercase"} style={hideLabel ? undefined : { ...label, color: style === "rule" ? P : style === "glassDark" || style === "solid" || style === "check" ? S : spec.font === "condensed" && style === "tiles" ? P : DARK, fontFamily: style === "rule" ? "\"Serasera Condensed\", sans-serif" : undefined, fontSize: style === "rule" ? `${2.6 * unit}cqw` : label.fontSize }}>{name}</dt>;
      const description = <dd title={text} className={cn(full ? "[overflow-wrap:anywhere]" : "line-clamp-3 break-words", style === "tiles" || style === "rule" ? "font-medium" : "font-bold")} style={{ ...value, color: style === "glassDark" || style === "solid" || style === "check" ? "#ffffff" : value.color, fontSize: style === "solid" || style === "check" ? `${3.2 * unit}cqw` : value.fontSize }}>{(name === "Rémunération" || name === "Tarif") ? <span className="amount" style={{ color: "inherit" }}>{text}</span> : text}</dd>;
      const pillBackground = style === "pillDivider" ? "#ECEEEA" : spec.pillTint === "warm" ? `color-mix(in oklab, ${S} 17%, var(--sp-cream))` : "var(--sp-p-soft)";
      return <div key={name} data-reveal="row" style={{ ...delay(330, index), gridColumn: full ? "1 / -1" : undefined }} data-testid={name === "Contrat" ? "network-post-template-contract-mode" : full ? "poster-contact-row" : undefined} className={cn("relative flex min-w-0 items-center",
        style === "solidAltSep" && index > 0 && "border-t border-[#dfe3ea]")}>
        {style === "pill" || style === "pillNoLabel" || style === "pillDivider" || style === "glass" || style === "glassDark"
          ? <>
            {circle}
            <div className="min-w-0 flex-1" style={{
              marginLeft: `${-icon / 2}cqw`, paddingLeft: `${icon / 2 + 2.4 * unit}cqw`, paddingRight: `${2.4 * unit}cqw`, paddingBlock: `${1.4 * unit}cqw`,
              borderRadius: style === "glassDark" ? "2.4cqw" : "0 999px 999px 0", background: style === "glass" ? "rgb(255 255 255 / .9)" : style === "glassDark" ? "rgb(255 255 255 / .08)" : pillBackground,
              border: style === "glassDark" ? "0.2cqw solid rgb(255 255 255 / .16)" : undefined, position: "relative", zIndex: -1,
            }}>
              <div className={cn("min-w-0", style === "pillDivider" && "border-l-[0.35cqw] border-[#20251f]")} style={style === "pillDivider" ? { paddingLeft: `${2 * unit}cqw` } : undefined}>{term}{description}</div>
            </div>
          </>
          : <>
            {circle}
            {style === "rule" && <span aria-hidden="true" className="shrink-0 self-stretch" style={{ width: "0.3cqw", marginInline: `${2.4 * unit}cqw`, background: `color-mix(in oklab, ${P} 45%, transparent)` }} />}
            <div className="min-w-0" style={{ marginLeft: style === "rule" ? 0 : `${2.6 * unit}cqw`, paddingBlock: style === "solidAltSep" ? `${2.1 * unit}cqw` : undefined }}>{term}{description}</div>
          </>}
      </div>;
    })}
  </dl>;
}

function LocationList({ parts, spec, unit }: { parts: string[]; spec: SquareSpec; unit: number }) {
  if (spec.locationList === "pins") return <div data-reveal="row" style={delay(300)}>
    <span className="inline-flex items-center rounded-full font-extrabold uppercase text-white" style={{ background: S, fontSize: `${2.5 * unit}cqw`, paddingInline: "2.6cqw", height: `${6 * unit}cqw`, gap: "1.4cqw", letterSpacing: ".05em" }}><MapPin style={{ width: `${3.6 * unit}cqw`, height: `${3.6 * unit}cqw` }} />{parts.length > 1 ? "Lieux d’affectation" : "Lieu d’affectation"}</span>
    <dl className="sr-only"><dt>Lieu</dt><dd>{parts.join(", ")}</dd></dl>
    <ul aria-hidden="true" className="mt-[1.4cqw] flex flex-col" style={{ gap: `${0.9 * unit}cqw`, paddingLeft: "2.2cqw" }}>{parts.slice(0, 6).map(part => <li key={part} className="flex items-center font-medium" style={{ gap: "1.8cqw", fontSize: `${2.8 * unit}cqw`, color: spec.ink }}><MapPin style={{ width: `${3.4 * unit}cqw`, height: `${3.4 * unit}cqw`, color: P }} fill="currentColor" stroke="#ffffff" strokeWidth={1.5} />{part}</li>)}</ul>
  </div>;
  return <div data-reveal="row" style={delay(300)} className="flex items-start" >
    <MapPin aria-hidden="true" style={{ width: `${6.4 * unit}cqw`, height: `${6.4 * unit}cqw`, color: S }} className="shrink-0" />
    <dl className="sr-only"><dt>Lieu</dt><dd>{parts.join(", ")}</dd></dl>
    <ul aria-hidden="true" className="flex flex-col" style={{ gap: `${0.7 * unit}cqw`, marginLeft: "2.4cqw" }}>{parts.slice(0, 8).map(part => <li key={part} className="flex items-center font-medium text-white" style={{ gap: "2cqw", fontSize: `${2.9 * unit}cqw` }}><span className="shrink-0 rounded-full" style={{ width: "1.4cqw", height: "1.4cqw", background: S }} />{part}</li>)}</ul>
  </div>;
}

export function SquarePosterContent({ template, title, headline, rows, options, visual, ownerName }: {
  template: PublicationCardTemplate;
  title: string;
  headline: string;
  rows: PosterRow[];
  options: CardOptions;
  visual: PosterVisual | null;
  ownerName?: string | null;
}) {
  const uid = useId().replace(/:/g, "");
  if (isProPanelTemplate(template)) return <ProPanelContent template={template} title={title} headline={headline} rows={rows} options={options} visual={visual} />;
  if (isServiceTemplate(template)) return <ServicePosterContent template={template} title={title} headline={headline} rows={rows} options={options} visual={visual} ownerName={ownerName} />;
  const spec = posterSpec(template, options);
  const pattern = options.pattern === "auto" ? CARD_LAYOUTS[template].pattern : options.pattern;
  const typography = options.typography;
  // « Condensé » passe le titre en capitales étroites, quel que soit le modèle.
  const upper = (spec.upper || typography === "condensed") && typography !== "modern";
  // Ligne de contact (voir posterContactRow) : toujours affichée, après les informations.
  const contactRow = rows.find(row => row.full);
  const baseRows = rows.filter(row => !row.full);
  const location = baseRows.find(row => row.label === "Lieu");
  const parts = location ? locationParts(location.value) : [];
  const useList = Boolean(spec.locationList && parts.length >= 3);
  const infoRows = useList ? baseRows.filter(row => row.label !== "Lieu") : baseRows;
  const visibleRows = [...infoRows.slice(0, useList ? 3 : 5), ...(contactRow ? [contactRow] : [])];
  const density = visibleRows.length + (useList ? Math.ceil(parts.length / 2) : 0);
  // Informations hors colonne (Ruban, Duo) : place comptée, texte réduit quand elles sont nombreuses.
  const unit = spec.rowsUnit ?? (spec.rowsBox ? (visibleRows.length >= 5 ? (template === "duo" ? 0.72 : 0.8) : visibleRows.length > 2 ? 0.86 : 1) : density <= 3 ? 1 : density === 4 ? 0.9 : density === 5 ? 0.8 : 0.72);
  const { head, tail } = splitTitle(title, spec.accentLast);
  const size = titleSize(title, spec, typography, density);
  const condensedTitle = typography === "condensed" || (spec.font === "condensed" && typography !== "modern");
  const fontFamily = typography === "modern" ? undefined : condensedTitle ? "\"Serasera Condensed\", \"Arial Narrow\", sans-serif" : "\"Serasera Poster\", \"Plus Jakarta Sans\", sans-serif";
  const darkBackground = Boolean(spec.dark) || template === "diagonale" || template === "circuit" || template === "terrain" || template === "orbite" || template === "bloc" || template === "ocean" || template === "banniere" || template === "magazine" || template === "mosaic";
  const rowsBlock = <div className="flex flex-col" style={{ gap: `${2.4 * unit}cqw` }}>
    {useList && <LocationList parts={parts} spec={spec} unit={unit} />}
    {useList && spec.locationList === "bullets" && <span aria-hidden="true" style={{ width: "34cqw", height: "0.25cqw", background: `color-mix(in oklab, ${S} 55%, transparent)` }} />}
    <Rows rows={visibleRows} spec={spec} unit={unit} />
  </div>;
  // Hauteur automatique : le texte est dans le flux. La carte reste carrée, et s’allonge si un titre
  // long ou des informations nombreuses demandent plus de place (rien n’est coupé).
  const rowsGap = 3.4;

  return <>
    {isSquareCardTemplate(template) ? <Background template={template} visual={visual} uid={uid} /> : <FamilyBackground template={template} visual={visual} headline={headline} ownerName={ownerName} options={options} />}
    {pattern !== "none" && <div aria-hidden="true" data-pattern={pattern} className="poster-pattern poster-pattern-content" style={{ zIndex: 3, color: spec.dark ? "#ffffff" : P }} />}
    {template === "ruban" && <div aria-hidden="true" className="absolute inset-y-0 left-0 z-[2] grid place-items-center" style={{ width: "9cqw", background: P }}>
      <span className="rotate-180 truncate font-extrabold uppercase text-white [writing-mode:vertical-rl]" style={{ fontSize: "2.6cqw", letterSpacing: ".35em", maxHeight: "90cqw" }}>{headline}</span>
    </div>}
    <div data-poster-flow="" className="relative z-10 flex flex-col" style={{ paddingTop: `${spec.content.top}cqw`, paddingBottom: "5cqw" }}>
      <div className="flex flex-col items-start" style={{ gap: "2.4cqw", marginLeft: `${spec.content.left}cqw`, width: `${spec.content.width}cqw`, minHeight: spec.rowsBox ? `${spec.rowsBox.top - spec.content.top - rowsGap}cqw` : undefined }}>
        <Badge spec={spec} text={headline} solidBackground={darkBackground || template === "duo"} />
        {/* Un peu d’espace en haut et en bas évite de couper les accents des capitales (É, Ô) et le surlignage au pinceau. */}
        <h2 data-reveal="title" style={{ ...delay(100), fontSize: `${size}cqw`, lineHeight: spec.highlight ? 1.22 : condensedTitle ? 1.08 : 1.06, paddingBlock: spec.highlight ? "0.1em" : "0.08em 0.04em", fontFamily, letterSpacing: condensedTitle ? "0" : "-0.02em", color: spec.head, textShadow: spec.glow ? `0 0 2.6cqw ${P}` : undefined }}
          className={cn("max-w-full [overflow-wrap:break-word]", upper && "uppercase", typography === "modern" ? "font-extrabold" : condensedTitle ? "font-bold" : "font-black", spec.highlight && "-rotate-1")}>
          <span className={cn(spec.highlight && "poster-brush")} style={{ color: spec.head }}>{head}</span>
          {tail && <>{" "}<span className={cn(spec.highlight && "poster-brush", typography === "editorial" && "poster-serif normal-case")} style={{ color: spec.tail }}>{tail}</span></>}
        </h2>
        {spec.underline && <span aria-hidden="true" data-reveal="line" style={{ ...delay(260), width: "12cqw", height: "0.9cqw", background: spec.underline, boxShadow: spec.glow ? "0 0 2cqw var(--sc-glow)" : undefined }} className="rounded-full" />}
      </div>
      <div style={spec.rowsBox ? { marginLeft: `${spec.rowsBox.left}cqw`, width: `${spec.rowsBox.width}cqw`, marginTop: `${rowsGap}cqw` } : { marginLeft: `${spec.content.left}cqw`, width: `${spec.content.width}cqw`, marginTop: "4cqw" }}>{rowsBlock}</div>
    </div>
  </>;
}

/** Variables de couleur d’une affiche : principale, secondaire (palette du modèle, sinon assortie, si « auto ») et dérivées. */
export function squarePosterVariables(template: PublicationCardTemplate, accent: string, secondary: CardOptions["secondary"]) {
  const auto = autoSecondaryColor(template, accent);
  return posterColorVariables(accent, secondary === "auto" ? auto : secondary);
}

/**
 * Couleur secondaire « auto » : celle de la palette du modèle quand la couleur principale est encore
 * celle du modèle (ou pour une affiche), sinon une couleur vive assortie à la couleur choisie.
 */
export function autoSecondaryColor(template: PublicationCardTemplate, accent: string) {
  if (isSquareCardTemplate(template)) return SQUARE_CARD_PALETTES[template].secondary;
  const palette = templatePalette(template);
  return palette && palette.primary.toLowerCase() === accent.toLowerCase() ? palette.secondary : suggestSecondaryColor(accent);
}
