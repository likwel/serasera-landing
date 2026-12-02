import { delay, isInternshipHeadline, type PosterRow } from "@/components/PosterParts";
import { brushEdge, cubic, EdgeBorder, ellipseEdge, PanelPhoto, panelRegion, resolveEdge, type Pt } from "@/components/poster-shapes";
import { cn } from "@/lib/utils";
import type { CardBorder, CardOptions, ProPanelTemplate } from "@shared/post-card-template";
import type { PosterVisual } from "@shared/poster-photos";
import { BriefcaseBusiness, GraduationCap, MapPin, UserRound, UsersRound } from "lucide-react";
import React, { useId } from "react";

/**
 * Modèles « Panneau photo » pro, reproduits d’après les affiches de recrutement de référence :
 * panneau d’informations à gauche, photo à droite derrière un bord propre au modèle (oblique,
 * vague, arc, organique, pinceau, fondu…). La mise en page est dans le flux : la carte reste
 * carrée et s’allonge automatiquement si le contenu le demande.
 */

const P = "var(--sp-p)";
const S = "var(--sp-s)";
const DARK = "var(--sp-dark)";
const BRIGHT = "var(--sp-p-bright)";
const TEAL = "#0E3B43";
const POSTER_FONT = "\"Serasera Poster\", \"Plus Jakarta Sans\", sans-serif";
const CONDENSED_FONT = "\"Serasera Condensed\", \"Arial Narrow\", sans-serif";
const TILE_TINTS = [P, "#1E9E4A", "#6B3FC4", "#D97706", "#0E7490"];

type BorderStyle = Exclude<CardBorder, "auto">;
type Headline =
  | { style: "pill"; bg: string; color: string; icon?: boolean }
  | { style: "eyebrow"; color: string }
  | { style: "big"; first: string; rest: string; underline: string }
  | { style: "banner"; color: string; minHeight: number }
  | { style: "avis"; bg: string; small: string; big: string };

type Rows = {
  container: "card" | "rule" | "none";
  cardBg?: string;
  ruleColor?: string;
  icon: { shape: "circle" | "square" | "tile"; bg: string; fg: string; alt?: string; size?: number };
  label: "caps" | "normal" | "condensed" | "light" | "none";
  labelColor: string;
  valueColor: string;
  valueWeight: number;
  valueSize?: number;
  bar?: string;
  bullet?: string;
  /** Libellé dont la valeur est mise en avant (grande, condensée, couleur secondaire). */
  emphasize?: string;
};

type ProSpec = {
  background: string;
  dark: boolean;
  edge: Pt[] | "fondu";
  band: { style: BorderStyle; main: string; outer: string; scale?: number };
  content: { left: number; top: number; width: number };
  /** Largeur de la colonne d’informations (cqw) quand elle doit rester à gauche d’un bord très incliné. */
  rowsWidth?: number;
  /** Réduction des informations (en-tête haut : bannière, grande pilule). */
  rowsScale?: number;
  font: "poster" | "condensed";
  upper: boolean;
  head: string;
  tail: string;
  block?: { part: "all" | "tail"; bg: string; color: string; icon?: "person" | "people"; bleed?: boolean };
  paren?: "accent" | "newline";
  headline: Headline;
  headlineGap?: number;
  headerMinHeight?: number;
  underline?: { color: string; bar?: boolean };
  locationSubtitle?: boolean;
  rows: Rows;
  decorUnder?: (uid: string) => React.ReactNode;
  decorOver?: (uid: string) => React.ReactNode;
};

function Svg({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 size-full", className)} style={style}>{children}</svg>;
}
const Dots = ({ x, y, w, h, color, opacity = 0.35 }: { x: number; y: number; w: number; h: number; color: string; opacity?: number }) => <div aria-hidden="true" data-reveal="decor" className="pointer-events-none absolute" style={{ ...delay(160), left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, opacity, backgroundImage: `radial-gradient(${color} 0.28cqw, transparent 0.34cqw)`, backgroundSize: "1.9cqw 1.9cqw" }} />;
const leaf = (x: number, y: number, s: number, fill: string, flip = false) => <path key={`${x}-${y}`} d={`M${x},${y} c${2 * s * (flip ? -1 : 1)},${-4 * s} ${7 * s * (flip ? -1 : 1)},${-5 * s} ${9 * s * (flip ? -1 : 1)},${-3 * s} c${-1 * s * (flip ? -1 : 1)},${4 * s} ${-6 * s * (flip ? -1 : 1)},${6 * s} ${-9 * s * (flip ? -1 : 1)},${3 * s} z`} fill={fill} />;

const SPECS: Record<ProPanelTemplate, ProSpec> = {
  cargo: {
    background: "linear-gradient(170deg, #ffffff 30%, #fdf8ea)", dark: false,
    edge: [[61, 0], [49, 100]], band: { style: "aucune", main: S, outer: P },
    content: { left: 4.5, top: 4.5, width: 47 }, font: "poster", upper: false, head: "#141416", tail: "#141416",
    block: { part: "all", bg: S, color: "#141416", bleed: true },
    headline: { style: "eyebrow", color: "#1c1c1e" }, headlineGap: 6,
    rows: { container: "card", cardBg: "color-mix(in oklab, var(--sp-s) 14%, #fffdf6)", icon: { shape: "circle", bg: S, fg: "#141416" }, label: "caps", labelColor: "#141416", valueColor: "#3a3a3c", valueWeight: 500, bar: S },
    decorUnder: () => <Svg><g data-reveal="decor" style={delay(120)}>
      <polyline points="5,10.6 57.6,10.6 60.4,0" fill="none" stroke={S} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "0.9cqw" }} />
      <path d="M0,72 L0,100 L58,100 Z" fill={S} opacity=".28" /><path d="M0,85 L0,100 L36,100 Z" fill={S} />
    </g></Svg>,
  },
  contraste: {
    background: "linear-gradient(165deg, #ffffff 45%, #eef3fb)", dark: false,
    edge: cubic([56, 0], [61, 30], [62, 64], [68, 100]), band: { style: "simple", main: BRIGHT, outer: P, scale: 1.5 },
    content: { left: 4.5, top: 6, width: 50 }, font: "poster", upper: true, head: P, tail: "#ffffff",
    block: { part: "tail", bg: S, color: "#ffffff" },
    headline: { style: "pill", bg: P, color: "#ffffff" },
    rows: { container: "card", cardBg: "color-mix(in oklab, var(--sp-p) 7%, #ffffff)", icon: { shape: "circle", bg: P, fg: "#ffffff", size: 1.08 }, label: "caps", labelColor: P, valueColor: "#4b5563", valueWeight: 500 },
    decorUnder: () => <Svg><g data-reveal="decor" style={delay(120)}>
      <path d="M0,0 L10,0 C6.5,1.7 3.2,3.6 0,6.4 Z" fill={S} /><path d="M0,0 L5,0 C3,1 1.4,2 0,3.4 Z" fill={P} />
      <path d="M0,93 C18,88 38,93 56,100 L0,100 Z" fill={P} />
      <path d="M0,90 C18,85 38,90 58,98.5" fill="none" stroke={S} vectorEffect="non-scaling-stroke" style={{ strokeWidth: "1cqw" }} />
    </g></Svg>,
  },
  annonce: {
    background: "#ffffff", dark: false,
    edge: [[64, 0], [51, 100]], band: { style: "simple", main: P, outer: S, scale: 2.2 },
    content: { left: 3.5, top: 6, width: 55 }, font: "poster", upper: true, head: "#ffffff", tail: "#ffffff",
    block: { part: "all", bg: P, color: "#ffffff", icon: "person" }, paren: "newline",
    headline: { style: "big", first: "#1a1a1a", rest: P, underline: P },
    rows: { container: "card", cardBg: "#F3F3F5", icon: { shape: "circle", bg: P, fg: "#ffffff" }, label: "caps", labelColor: P, valueColor: "#222222", valueWeight: 500, bullet: "#222222" },
  },
  courbe: {
    background: "#ffffff", dark: false,
    edge: ellipseEdge(48, 70), band: { style: "simple", main: P, outer: S, scale: 2.4 },
    content: { left: 4.5, top: 8, width: 49 }, font: "condensed", upper: true, head: P, tail: P,
    headline: { style: "eyebrow", color: P }, locationSubtitle: true,
    rows: { container: "none", icon: { shape: "circle", bg: P, fg: "#ffffff" }, label: "caps", labelColor: P, valueColor: "#333333", valueWeight: 500 },
    decorUnder: () => <Svg><g data-reveal="decor" style={delay(120)}>
      <ellipse cx="47" cy="64" rx="8" ry="8" fill="#FDECEC" /><ellipse cx="4" cy="3" rx="9" ry="9" fill="#FDECEC" />
      <path d="M0,88 C12,94 26,97 42,100 L0,100 Z" fill={P} />
    </g></Svg>,
  },
  relance: {
    background: "linear-gradient(180deg, #ffffff 60%, #f4f7fd)", dark: false,
    edge: [[66, 0], [50, 100]], band: { style: "simple", main: S, outer: P, scale: 1.6 },
    content: { left: 4.5, top: 3.5, width: 52 }, font: "condensed", upper: true, head: P, tail: P, rowsScale: 0.78,
    headline: { style: "banner", color: "#ffffff", minHeight: 15 }, headlineGap: 4,
    underline: { color: S, bar: true },
    rows: { container: "card", cardBg: "color-mix(in oklab, var(--sp-p) 6%, #ffffff)", icon: { shape: "square", bg: P, fg: "#ffffff" }, label: "light", labelColor: "#8b95a7", valueColor: "#1f2937", valueWeight: 600 },
    decorUnder: uid => <Svg><defs><linearGradient id={`${uid}-ban`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DARK} /><stop offset="1" stopColor={P} /></linearGradient></defs>
      <g data-reveal="decor" style={delay(100)}>
        <path d="M0,0 L67,0 L63.5,22 L0,27 Z" fill={`url(#${uid}-ban)`} />
        <path d="M0,27 L63.5,22 L63.1,24.6 L0,29.8 Z" fill={S} opacity=".75" />
        {[["56.5,7", "59.5,3.5"], ["58,11", "62.5,10"], ["57,15", "60.5,17"]].map(([a, b]) => <polyline key={a} points={`${a} ${b}`} fill="none" stroke="#ffffff" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "0.6cqw" }} />)}
      </g>
    </Svg>,
  },
  feuillage: {
    background: "#F6F5EE", dark: false,
    edge: [...cubic([64, 0], [69, 14], [64, 26], [59, 38]), ...cubic([59, 38], [54, 50], [56, 68], [52, 80]).slice(1), ...cubic([52, 80], [50, 88], [47, 94], [43, 100]).slice(1)],
    band: { style: "simple", main: P, outer: S, scale: 2.2 },
    content: { left: 4.5, top: 7, width: 49 }, font: "condensed", upper: true, head: "#151515", tail: P,
    headline: { style: "pill", bg: S, color: "#1b1b1b" },
    rows: { container: "card", cardBg: "#E6ECE2", icon: { shape: "circle", bg: P, fg: "#ffffff", size: 1.1 }, label: "normal", labelColor: "#2b2b2b", valueColor: "#111111", valueWeight: 700 },
    decorUnder: () => <Svg><g data-reveal="decor" style={delay(120)}>
      <path d="M0,86 C10,82 22,88 30,95 C33,97.5 35,99 37,100 L0,100 Z" fill={P} />
      <path d="M0,82.5 C8,79.5 16,81 23,86" fill="none" stroke={S} vectorEffect="non-scaling-stroke" style={{ strokeWidth: "1.2cqw" }} />
    </g></Svg>,
    decorOver: () => <Svg className="z-[4]"><g data-reveal="decor" style={delay(200)}>{leaf(57.5, 27, 0.55, P)}{leaf(60.5, 30, 0.45, S)}{leaf(41, 95, 0.6, P, true)}{leaf(44, 97, 0.45, S, true)}</g></Svg>,
  },
  atelier: {
    background: "#ffffff", dark: false,
    edge: [[67, 0], [49, 100]], band: { style: "simple", main: S, outer: P, scale: 1.7 },
    content: { left: 4.5, top: 5, width: 56 }, rowsWidth: 43, font: "condensed", upper: true, head: "#ffffff", tail: S,
    headline: { style: "pill", bg: S, color: P, icon: true }, headerMinHeight: 30,
    rows: { container: "rule", ruleColor: "#E2E8F2", icon: { shape: "circle", bg: "color-mix(in oklab, var(--sp-s) 45%, #ffffff)", fg: P }, label: "caps", labelColor: P, valueColor: "#374151", valueWeight: 500 },
    decorUnder: uid => <Svg><defs><linearGradient id={`${uid}-blk`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={P} /><stop offset="1" stopColor={DARK} /></linearGradient></defs>
      <path data-reveal="decor" style={delay(80)} d="M0,0 L68,0 L65.6,26 C64.9,32.6 61,37 54,37 L0,37 Z" fill={`url(#${uid}-blk)`} />
    </Svg>,
  },
  marche: {
    background: "linear-gradient(170deg, var(--sp-p), color-mix(in oklab, var(--sp-p) 86%, #e07a00))", dark: false,
    edge: brushEdge(79, 62, 1.6), band: { style: "aucune", main: TEAL, outer: S },
    content: { left: 4.5, top: 9, width: 58 }, font: "poster", upper: false, head: TEAL, tail: TEAL,
    headline: { style: "eyebrow", color: TEAL },
    rows: { container: "none", icon: { shape: "circle", bg: TEAL, alt: S, fg: "#ffffff", size: 1.1 }, label: "none", labelColor: TEAL, valueColor: "#0f2f35", valueWeight: 700, valueSize: 1.1 },
    decorOver: () => <Svg className="z-[4]"><g data-reveal="decor" style={delay(160)}>
      <path d="M0,0 L25,0 C19,2.4 12,3.6 7,8 C4.6,10.2 2.2,12.4 0,14 Z" fill={TEAL} />
      <path d="M12,0 L22,0 L10,3.4 Z" fill={TEAL} opacity=".6" />
      <path d="M0,86 C5,88 11,93 15,100 L0,100 Z" fill={S} /><path d="M0,92 C3,94 6,97 8,100 L0,100 Z" fill="#F08A24" />
      <path d="M17,100 C19,97 22,96 24,100 Z" fill={S} opacity=".7" />
    </g></Svg>,
  },
  bordeaux: {
    background: "#ffffff", dark: false,
    edge: [...cubic([63, 0], [57, 12], [51, 28], [50.5, 46]), [50.5, 100]], band: { style: "simple", main: S, outer: P, scale: 0.8 },
    content: { left: 4.5, top: 5, width: 44 }, font: "condensed", upper: true, head: P, tail: S,
    headline: { style: "eyebrow", color: S },
    rows: { container: "rule", ruleColor: "#EFE3E6", icon: { shape: "circle", bg: "color-mix(in oklab, var(--sp-s) 11%, #ffffff)", fg: S }, label: "condensed", labelColor: P, valueColor: "#3f3f46", valueWeight: 500, emphasize: "Date limite" },
  },
  lagon: {
    background: "#ffffff", dark: false,
    edge: [...cubic([66, 0], [59, 12], [53, 26], [53, 44]), ...cubic([53, 44], [53, 62], [62, 78], [73, 100]).slice(1)],
    band: { style: "simple", main: S, outer: P, scale: 1.5 },
    content: { left: 5, top: 10, width: 46 }, font: "poster", upper: false, head: P, tail: P, paren: "accent",
    headline: { style: "eyebrow", color: P }, underline: { color: S },
    rows: { container: "none", icon: { shape: "circle", bg: "color-mix(in oklab, var(--sp-p) 9%, #ffffff)", fg: P, size: 1.1 }, label: "none", labelColor: P, valueColor: "#1f2937", valueWeight: 500, valueSize: 1.1 },
    decorUnder: () => <Svg><g data-reveal="decor" style={delay(120)}>
      <path d="M0,86 C10,84 20,88 28,94 C31,97 34,99 38,100 L0,100 Z" fill={P} />
      <path d="M14,100 C22,95 34,94 46,97.5 C48,98.5 50,99.4 51,100 Z" fill={S} />
    </g></Svg>,
    decorOver: () => <Dots x={12} y={84} w={11} h={6} color={S} opacity={0.9} />,
  },
  avis: {
    background: "linear-gradient(165deg, #ffffff 40%, #eaf1ff)", dark: false,
    edge: [[64, 0], [57, 100]], band: { style: "double", main: S, outer: BRIGHT, scale: 1.3 },
    content: { left: 3.5, top: 4.5, width: 56 }, rowsScale: 0.9, font: "poster", upper: false, head: P, tail: P,
    block: { part: "all", bg: S, color: P, icon: "people" },
    headline: { style: "avis", bg: P, small: "#ffffff", big: S },
    rows: { container: "card", cardBg: "color-mix(in oklab, var(--sp-p) 6%, #ffffff)", icon: { shape: "circle", bg: P, fg: "#ffffff" }, label: "caps", labelColor: BRIGHT, valueColor: "#111827", valueWeight: 600 },
    decorOver: () => <><Svg className="z-[4]"><path data-reveal="decor" style={delay(160)} d="M78,0 L100,0 L100,12 C93,7 86,4 78,0 Z" fill={BRIGHT} /></Svg><Dots x={42} y={1.5} w={12} h={5} color={BRIGHT} opacity={0.5} /></>,
  },
  clarte: {
    background: "#ffffff", dark: false,
    edge: "fondu", band: { style: "aucune", main: S, outer: P },
    content: { left: 4.5, top: 9, width: 50 }, font: "poster", upper: true, head: P, tail: S,
    headline: { style: "pill", bg: `linear-gradient(90deg, ${P}, ${S})`, color: "#ffffff", icon: true },
    rows: { container: "none", icon: { shape: "tile", bg: "", fg: "" }, label: "caps", labelColor: P, valueColor: "#4b5563", valueWeight: 500 },
    decorOver: uid => <Svg className="z-[4]"><defs><linearGradient id={`${uid}-w`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={P} /><stop offset="1" stopColor={S} /></linearGradient></defs>
      <g data-reveal="decor" style={delay(150)}>
        <path d="M72,0 L100,0 L100,15 C92,8 83,5 72,0 Z" fill={`url(#${uid}-w)`} />
        <path d="M66,0 C78,4 90,10 100,20" fill="none" stroke={S} opacity=".45" vectorEffect="non-scaling-stroke" style={{ strokeWidth: "0.5cqw" }} />
        <path d="M0,83 C14,87 28,92 38,100 L0,100 Z" fill={`url(#${uid}-w)`} />
        <path d="M0,90 C10,92 20,96 25,100 L0,100 Z" fill={S} opacity=".55" />
      </g>
    </Svg>,
  },
  lime: {
    background: "linear-gradient(150deg, color-mix(in oklab, var(--sp-p) 88%, #ffffff) 0%, var(--sp-p) 45%, color-mix(in oklab, var(--sp-p) 70%, #000000) 100%)", dark: true,
    edge: [[68, 0], [45, 100]], band: { style: "simple", main: S, outer: "rgb(255 255 255 / .3)", scale: 1.6 },
    content: { left: 4.5, top: 12, width: 45 }, font: "poster", upper: true, head: S, tail: "#ffffff",
    headline: { style: "eyebrow", color: S }, underline: { color: S },
    rows: { container: "none", icon: { shape: "circle", bg: S, fg: P, size: 1.1 }, label: "none", labelColor: S, valueColor: "#ffffff", valueWeight: 500, valueSize: 1.12 },
    decorUnder: uid => <Svg><defs><linearGradient id={`${uid}-tri`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S} stopOpacity="0" /><stop offset="1" stopColor={S} stopOpacity=".95" /></linearGradient></defs>
      <path d="M0,0 L42,0 L0,42 Z" fill="#ffffff" opacity=".035" /><path d="M20,100 L58,30 L60,34 L26,100 Z" fill="#ffffff" opacity=".03" />
      <path data-reveal="decor" style={delay(140)} d="M30,100 L59,46 L54,100 Z" fill={`url(#${uid}-tri)`} />
    </Svg>,
    decorOver: () => <><Dots x={1.5} y={1.5} w={14} h={9} color="rgb(255 255 255 / .55)" opacity={0.4} /><Dots x={1.5} y={84} w={10} h={12} color="rgb(255 255 255 / .55)" opacity={0.35} /></>,
  },
};

/** Sépare un suffixe entre parenthèses : « Aide vendeuse (Femme) » → « Aide vendeuse » + « (Femme) ». */
function splitParen(title: string) {
  const match = title.trim().match(/^(.*\S)\s*(\([^()]+\))$/);
  return match ? { main: match[1], paren: match[2] } : { main: title.trim(), paren: "" };
}

/** Taille du titre (cqw) : le mot le plus long tient sur une ligne, et un titre long est plus petit. */
function fitTitle(text: string, width: number, condensed: boolean, upper: boolean, scale = 1) {
  const words = text.split(/\s+/).filter(Boolean);
  const longest = Math.max(...words.map(word => word.length), 1);
  const charWidth = condensed ? 0.58 : upper ? 0.9 : 0.68;
  const length = text.length;
  const byLength = (length <= 10 ? 11 : length <= 18 ? 9.2 : length <= 28 ? 7.4 : length <= 40 ? 6.2 : 5.2) * (condensed ? 1.16 : 1);
  return Math.max(4, Math.min(width / (longest * charWidth), byLength) * scale);
}

function HeadlineView({ headline, text, width }: { headline: Headline; text: string; width: number }) {
  const common = { "data-testid": "network-post-template-badge", "data-reveal": "badge", style: delay(40) } as const;
  const Icon = isInternshipHeadline(text) ? GraduationCap : BriefcaseBusiness;
  if (headline.style === "eyebrow") return <p {...common} className="truncate font-extrabold uppercase" style={{ ...common.style, fontSize: "2.3cqw", letterSpacing: ".22em", color: headline.color }}>{text}</p>;
  if (headline.style === "pill") return <span {...common} className="inline-flex max-w-full items-center truncate rounded-full font-extrabold uppercase" style={{ ...common.style, fontSize: "2.6cqw", height: "6.6cqw", paddingInline: "3.2cqw", gap: "1.6cqw", letterSpacing: ".05em", background: headline.bg, color: headline.color }}>{headline.icon && <Icon className="shrink-0" style={{ width: "3.8cqw", height: "3.8cqw" }} />}{text}</span>;
  const [first, ...rest] = text.trim().split(/\s+/);
  if (headline.style === "big") return <p {...common} className="font-black uppercase leading-none" style={{ ...common.style, fontFamily: POSTER_FONT, fontSize: `${Math.min(9.4, width / (text.length * 0.78))}cqw`, letterSpacing: "-0.01em" }}>
    <span style={{ color: headline.first, borderBottom: `0.9cqw solid ${headline.underline}`, paddingBottom: "0.6cqw" }}>{first}</span>{rest.length > 0 && <span style={{ color: headline.rest }}> {rest.join(" ")} !</span>}
  </p>;
  if (headline.style === "banner") return <p {...common} className="font-bold uppercase italic leading-[1.02]" style={{ ...common.style, fontFamily: CONDENSED_FONT, color: headline.color, fontSize: `${Math.min(8.6, width / (Math.max(first.length, rest.join(" ").length, 6) * 0.56))}cqw`, minHeight: `${headline.minHeight}cqw`, transform: "skewX(-6deg)", transformOrigin: "left" }}>
    {first}{rest.length > 0 && <> —<br />{rest.join(" ")}</>}
  </p>;
  // « Avis » : pilule large, premiers mots petits en blanc, dernier mot en grand dans la couleur secondaire.
  const last = rest.length ? rest[rest.length - 1] : first;
  const lead = rest.length ? [first, ...rest.slice(0, -1)].join(" ") : "";
  return <div {...common} className="w-full font-black uppercase leading-[1.02]" style={{ ...common.style, fontFamily: POSTER_FONT, background: headline.bg, borderRadius: "7cqw", padding: "2.6cqw 4.4cqw 3cqw" }}>
    {lead && <><span className="block" style={{ color: headline.small, fontSize: "4cqw" }}>{lead}</span>{" "}</>}
    <span className="block" style={{ color: headline.big, fontSize: `${Math.min(7.4, (width - 9) / (last.length * 0.86))}cqw` }}>{last}</span>
  </div>;
}

function ProRows({ rows, style, unit }: { rows: PosterRow[]; style: Rows; unit: number }) {
  const icon = 8.6 * unit * (style.icon.size ?? 1);
  const glyph = icon * 0.47;
  return <dl className="flex flex-col" style={{ gap: style.container === "card" ? `${1.8 * unit}cqw` : style.container === "rule" ? 0 : `${2.4 * unit}cqw` }}>
    {rows.map(({ icon: Icon, label, value, full }, index) => {
      const tint = TILE_TINTS[index % TILE_TINTS.length];
      const iconBg = style.icon.shape === "tile" ? `color-mix(in oklab, ${tint} 14%, #ffffff)` : style.icon.alt && index % 2 ? style.icon.alt : style.icon.bg;
      const iconFg = style.icon.shape === "tile" ? tint : style.icon.fg;
      const emphasized = style.emphasize === label;
      // Modèles sans libellé : la consigne de la ligne de contact reste affichée.
      const labelStyle = full && style.label === "none" ? "normal" : style.label;
      return <div key={label} data-reveal="row" data-testid={label === "Contrat" ? "network-post-template-contract-mode" : full ? "poster-contact-row" : undefined} className="relative flex min-w-0 items-center" style={{
        ...delay(330, index),
        ...(style.container === "card" ? { background: style.cardBg, borderRadius: "2.6cqw", padding: `${1.5 * unit}cqw ${2.2 * unit}cqw ${1.5 * unit}cqw ${1.6 * unit}cqw` } : {}),
        ...(style.container === "rule" ? { paddingBlock: `${1.9 * unit}cqw`, borderTop: index > 0 ? `0.25cqw solid ${style.ruleColor}` : undefined } : {}),
      }}>
        <span className="grid shrink-0 place-items-center" style={{ width: `${icon}cqw`, height: `${icon}cqw`, borderRadius: style.icon.shape === "circle" ? "999px" : "2.2cqw", background: iconBg, color: iconFg }}><Icon style={{ width: `${glyph}cqw`, height: `${glyph}cqw` }} /></span>
        {style.bar && <span aria-hidden="true" className="shrink-0 self-stretch rounded-full" style={{ width: "0.5cqw", marginLeft: `${2.4 * unit}cqw`, background: style.bar }} />}
        <div className="min-w-0" style={{ marginLeft: `${2.6 * unit}cqw` }}>
          <dt className={labelStyle === "none" ? "sr-only" : labelStyle === "normal" ? "font-medium" : "font-extrabold uppercase"} style={labelStyle === "none" ? undefined : {
            color: style.labelColor,
            fontSize: `${(labelStyle === "condensed" ? 2.7 : labelStyle === "light" ? 1.95 : labelStyle === "normal" ? 2.4 : 2.15) * unit}cqw`,
            letterSpacing: labelStyle === "normal" ? 0 : ".05em",
            fontFamily: labelStyle === "condensed" ? CONDENSED_FONT : undefined,
            fontWeight: labelStyle === "light" ? 500 : undefined,
          }}>{label}</dt>
          <dd title={value} className={full ? "[overflow-wrap:anywhere]" : "line-clamp-3 break-words"} style={{
            color: emphasized ? "var(--sp-s)" : style.valueColor,
            fontWeight: emphasized ? 700 : style.valueWeight,
            fontFamily: emphasized ? CONDENSED_FONT : undefined,
            textTransform: emphasized ? "uppercase" : undefined,
            fontSize: `${(emphasized ? 4.4 : 2.95 * (style.valueSize ?? 1)) * unit}cqw`,
            lineHeight: emphasized ? 1.05 : 1.24,
          }}>{style.bullet && !emphasized && <span aria-hidden="true" style={{ color: style.bullet, marginRight: "1.2cqw" }}>•</span>}{(label === "Rémunération" || label === "Tarif") ? <span className="amount" style={{ color: "inherit" }}>{value}</span> : value}</dd>
        </div>
      </div>;
    })}
  </dl>;
}

export function ProPanelContent({ template, title, headline, rows, options, visual }: {
  template: ProPanelTemplate;
  title: string;
  headline: string;
  rows: PosterRow[];
  options: CardOptions;
  visual: PosterVisual | null;
}) {
  const uid = useId().replace(/:/g, "");
  const spec = SPECS[template];
  const typography = options.typography;
  const condensed = typography === "condensed" || (spec.font === "condensed" && typography !== "modern");
  const upper = (spec.upper || typography === "condensed") && typography !== "modern";
  const fontFamily = typography === "modern" ? undefined : condensed ? CONDENSED_FONT : POSTER_FONT;

  // Bord : celui du modèle, ou la forme choisie dans le Studio.
  const edge = resolveEdge(options.edge, spec.edge);
  const border: BorderStyle = options.border === "auto" ? spec.band.style : options.border;

  // Lieu en sous-titre (modèle « Courbe ») : retiré des lignes d’informations.
  const location = spec.locationSubtitle ? rows.find(row => row.label === "Lieu") : undefined;
  // Ligne de contact (voir posterContactRow) : toujours affichée, après les 5 informations au plus.
  const contactRow = rows.find(row => row.full);
  const infoRows = [...rows.filter(row => row !== location && !row.full).slice(0, 5), ...(contactRow ? [contactRow] : [])];
  const unit = (infoRows.length >= 5 ? 0.8 : infoRows.length === 4 ? 0.9 : 1) * (spec.rowsScale ?? 1);

  const { main, paren } = spec.paren ? splitParen(title) : { main: title.trim(), paren: "" };
  const words = main.split(/\s+/);
  const head = words[0];
  const tail = words.slice(1).join(" ");
  const blockPadding = spec.block ? 7 + (spec.block.icon ? 11 : 0) : 0;
  const size = fitTitle(main, spec.content.width - blockPadding, condensed, upper, spec.headline.style === "big" ? 0.82 : 1);
  const titleStyle: React.CSSProperties = { fontFamily, fontSize: `${size}cqw`, lineHeight: condensed ? 1.06 : 1.05, letterSpacing: condensed ? 0 : "-0.015em" };
  const titleClass = cn("max-w-full [overflow-wrap:break-word]", upper && "uppercase", typography === "modern" ? "font-extrabold" : condensed ? "font-bold" : "font-black");
  const tailNode = tail && <span className={cn(typography === "editorial" && "poster-serif normal-case")} style={{ color: spec.tail }}>{tail}</span>;
  const parenNode = paren && (spec.paren === "accent"
    ? <span style={{ color: S }}> {paren}</span>
    : <span className="block" style={{ fontSize: "0.62em", marginTop: "0.25em" }}>{paren}</span>);
  const BlockIcon = spec.block?.icon === "people" ? UsersRound : UserRound;

  let titleNode: React.ReactNode;
  if (spec.block?.part === "all") {
    titleNode = <div data-reveal="title" className="flex items-center" style={{ ...delay(100), background: spec.block.bg, color: spec.block.color, borderRadius: spec.block.bleed ? "0 3.4cqw 3.4cqw 0" : "3cqw", padding: "2.6cqw 3.4cqw", marginLeft: spec.block.bleed ? `-${spec.content.left}cqw` : undefined, paddingLeft: spec.block.bleed ? `${spec.content.left + 2}cqw` : undefined, width: spec.block.bleed ? `calc(100% + ${spec.content.left + 3}cqw)` : "100%", gap: "2.6cqw" }}>
      {spec.block.icon && <><span className="grid shrink-0 place-items-center rounded-full" style={{ width: "8.6cqw", height: "8.6cqw", border: `0.4cqw solid ${spec.block.color}` }}><BlockIcon style={{ width: "4.6cqw", height: "4.6cqw" }} /></span><span aria-hidden="true" className="self-stretch" style={{ width: "0.35cqw", background: spec.block.color, opacity: 0.6 }} /></>}
      <h2 className={titleClass} style={{ ...titleStyle, color: spec.block.color }}>{head}{tail && " "}{tail}{parenNode}</h2>
    </div>;
  } else {
    titleNode = <h2 data-reveal="title" className={titleClass} style={{ ...delay(100), ...titleStyle, color: spec.head }}>
      <span>{head}</span>
      {tail && (spec.block?.part === "tail"
        ? <><br /><span className="inline-block" style={{ background: spec.block.bg, color: spec.block.color, borderRadius: "1.8cqw", padding: "0.1em 0.28em 0.04em", marginTop: "0.12em", marginLeft: "-0.06em" }}>{tail}</span></>
        : <>{" "}{tailNode}</>)}
      {parenNode}
    </h2>;
  }

  const pattern = options.pattern === "auto" ? "none" : options.pattern;
  return <>
    <div aria-hidden="true" className="absolute inset-0" style={{ background: spec.background }} />
    {spec.decorUnder?.(uid)}
    <PanelPhoto region={panelRegion(edge)} visual={visual} imgClassName={edge === "fondu" ? "object-[60%_18%]" : "object-[58%_16%]"} />
    {edge !== "fondu" && <EdgeBorder edge={edge} style={border} colors={{ main: spec.band.main, outer: spec.band.outer }} scale={spec.band.scale} />}
    {spec.decorOver?.(uid)}
    {pattern !== "none" && <div aria-hidden="true" data-pattern={pattern} className="poster-pattern poster-pattern-content" style={{ zIndex: 3, color: spec.dark ? "#ffffff" : P }} />}

    <div className="relative z-10 flex flex-col" style={{ marginLeft: `${spec.content.left}cqw`, paddingTop: `${spec.content.top}cqw`, paddingBottom: "5cqw", width: `${spec.content.width}cqw` }}>
      <div className="flex flex-col items-start" style={{ gap: "2.4cqw", minHeight: spec.headerMinHeight ? `${spec.headerMinHeight}cqw` : undefined }}>
        <HeadlineView headline={spec.headline} text={headline} width={spec.content.width} />
        {spec.headlineGap && <span aria-hidden="true" style={{ height: `${spec.headlineGap - 2.4}cqw` }} />}
        {titleNode}
        {spec.underline && <span aria-hidden="true" data-reveal="line" className="rounded-full" style={{ ...delay(260), width: spec.underline.bar ? "28cqw" : "12cqw", height: spec.underline.bar ? "1.7cqw" : "0.9cqw", background: spec.underline.color, transform: spec.underline.bar ? "skewX(-18deg)" : undefined }} />}
        {location && <p data-reveal="row" className="flex items-center font-semibold" style={{ ...delay(280), gap: "1.6cqw", fontSize: "3.2cqw", color: "#1f1f1f" }}><MapPin aria-hidden="true" className="shrink-0" style={{ width: "4.4cqw", height: "4.4cqw", color: P }} fill="currentColor" stroke="#ffffff" strokeWidth={1.6} /><span className="sr-only">Lieu : </span>{location.value}</p>}
      </div>
      <div style={{ marginTop: `${3.8 * (spec.rowsScale ?? 1)}cqw`, width: spec.rowsWidth ? `${spec.rowsWidth}cqw` : undefined }}><ProRows rows={infoRows} style={spec.rows} unit={unit} /></div>
    </div>
  </>;
}
