import { PosterCutout, PosterPhoto, delay } from "@/components/PosterParts";
import { cn } from "@/lib/utils";
import type { CardBorder, CardEdge, CardFrame } from "@shared/post-card-template";
import type { PosterVisual } from "@shared/poster-photos";
import React, { useId } from "react";

/**
 * Formes des cartes-affiches : bord entre informations et photo (panneau photo), cadres des
 * portraits et bordures. Les bordures suivent exactement la forme (traits SVG à épaisseur
 * constante, en `cqw`), quelle que soit la découpe : droite, courbe, ovale, organique, zigzag…
 * Repère des bords : 0–100 sur la largeur et la hauteur de la carte.
 */

export type Pt = [number, number];
type BorderStyle = Exclude<CardBorder, "auto">;
type FrameShape = Exclude<CardFrame, "auto">;

const S = "var(--sp-s)";

const quad = (a: Pt, b: Pt, c: Pt, steps = 24): Pt[] => Array.from({ length: steps + 1 }, (_, i) => {
  const t = i / steps;
  return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t ** 2 * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t ** 2 * c[1]];
});
export const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, steps = 24): Pt[] => Array.from({ length: steps + 1 }, (_, i) => {
  const t = i / steps;
  const k = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
});
/** Bord défini par x = f(y), échantillonné de haut en bas. */
const along = (fn: (y: number) => number, steps = 48): Pt[] => Array.from({ length: steps + 1 }, (_, i) => {
  const y = (i / steps) * 100;
  return [fn(y), y];
});
/** Arc d’ellipse (bord gauche) centrée à droite de la carte. */
export const ellipseEdge = (rx: number, ry: number, cy = 50, cx = 100): Pt[] => along(y => {
  const t = (y - cy) / ry;
  return Math.abs(t) >= 1 ? cx : cx - rx * Math.sqrt(1 - t * t);
});
/** Bord irrégulier « coup de pinceau » (pseudo-aléatoire déterministe). */
export const brushEdge = (top: number, bottom: number, amplitude = 1.3, steps = 44): Pt[] => Array.from({ length: steps + 1 }, (_, i) => {
  const y = (i / steps) * 100;
  const noise = Math.sin(i * 12.9898) * 43758.5453;
  const jitter = (noise - Math.floor(noise) - 0.5) * 2 * amplitude;
  return [top + (bottom - top) * (y / 100) + (i === 0 || i === steps ? 0 : jitter), y];
});

/** Catalogue des formes de bord proposées dans le Studio (« Forme du bord »). */
export const EDGE_SHAPES: Record<Exclude<CardEdge, "auto" | "fondu">, Pt[]> = {
  droit: [[57, 0], [57, 100]],
  oblique: [[64, 0], [52, 100]],
  courbe: cubic([62, 0], [50, 32], [68, 66], [56, 100]),
  ovale: ellipseEdge(46, 58),
  arc: ellipseEdge(44, 120),
  vague: along(y => 58 + 3.2 * Math.sin((y / 100) * Math.PI * 3)),
  chevron: [[63, 0], [53, 50], [63, 100]],
  zigzag: Array.from({ length: 17 }, (_, i): Pt => [i % 2 ? 54 : 59.5, (i * 100) / 16]),
  escalier: [[63, 0], [63, 25], [61, 25], [61, 50], [59, 50], [59, 75], [57, 75], [57, 100]],
  organique: [...cubic([62, 0], [55, 18], [66, 34], [58, 52]), ...cubic([58, 52], [51, 68], [64, 84], [56, 100]).slice(1)],
  pinceau: brushEdge(63, 53),
};

/** Largeur d’origine du panneau photo des modèles classiques (découpe CSS dans un cadre à droite). */
const PANEL_LEFT = 56;
const PANEL_WIDTH = 44;

/**
 * Convertit une découpe CSS de panneau (`polygon(...)` ou `ellipse(...)` dans un cadre de 44 % à
 * droite) en bord exprimé dans le repère de la carte : polygone de la photo et tracé du bord.
 */
export function edgeFromClip(clip: string): { clip: string; edge: Pt[] } {
  const toCard = ([x, y]: Pt): Pt => [PANEL_LEFT + (x * PANEL_WIDTH) / 100, y];
  const ellipse = clip.match(/^ellipse\(([\d.]+)%\s+([\d.]+)%\s+at\s+([\d.]+)%\s+([\d.]+)%\)$/);
  if (ellipse) {
    const [rx, ry, cx, cy] = ellipse.slice(1).map(Number);
    const edge = along(y => {
      const t = (y - cy) / ry;
      return Math.max(0, Math.abs(t) >= 1 ? cx : cx - rx * Math.sqrt(1 - t * t));
    }).map(toCard);
    return { clip: clipFromEdge(edge), edge };
  }
  const polygon = clip.match(/^polygon\((.*)\)$/);
  if (!polygon) return { clip: clipFromEdge(EDGE_SHAPES.droit), edge: EDGE_SHAPES.droit };
  const points = polygon[1].split(",").map(part => part.trim().split(/\s+/).map(value => parseFloat(value)) as Pt);
  const isRight = points.map(([x]) => x >= 99.5);
  // Chaîne gauche : du sommet qui suit le bord droit jusqu’à celui qui le précède (polygone cyclique).
  let start = points.findIndex((_, i) => isRight[(i - 1 + points.length) % points.length] && !isRight[i]);
  if (start < 0) start = 0;
  const chain: Pt[] = [];
  for (let k = 0; k < points.length; k++) {
    const index = (start + k) % points.length;
    if (isRight[index]) break;
    chain.push(points[index]);
  }
  if (chain.length && chain[0][1] > chain[chain.length - 1][1]) chain.reverse();
  // Le tracé s’arrête au premier point du bas (un coin coupé en pied reste dans la découpe).
  const bottomIndex = chain.findIndex(([, y]) => y >= 99.5);
  const edge = (bottomIndex >= 0 ? chain.slice(0, bottomIndex + 1) : chain).map(toCard);
  return { clip: `polygon(${points.map(toCard).map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`, edge };
}

/** Polygone CSS de la zone photo : à droite du bord. */
export function clipFromEdge(edge: Pt[]) {
  return `polygon(${edge.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")}, 100% 100%, 100% 0%)`;
}

type Stroke = { offset: number; width: number; color: string; dash?: string; glow?: boolean };

/**
 * Traits d’une bordure. `offset` (cqw) décale le trait vers l’extérieur de la photo ; `width` en cqw.
 * `main` : couleur dominante (secondaire par défaut), `outer` : second filet (principale, ou blanc sur fond sombre).
 */
export function borderStrokes(style: BorderStyle, colors: { main: string; outer: string }, scale = 1): Stroke[] {
  const w = (value: number) => value * scale;
  switch (style) {
    case "simple": return [{ offset: w(0.6), width: w(1.2), color: colors.main }];
    case "double": return [{ offset: w(0.55), width: w(1.1), color: colors.main }, { offset: w(2.3), width: w(0.5), color: colors.outer }];
    case "degrade": return [{ offset: w(0.75), width: w(1.5), color: "url(#GRADIENT)" }];
    case "pointille": return [{ offset: w(0.3), width: w(0.6), color: colors.main }, { offset: w(1.9), width: w(0.55), color: colors.main, dash: `${w(1.5)}cqw ${w(1.1)}cqw` }];
    case "lueur": return [{ offset: w(0.5), width: w(0.95), color: colors.main, glow: true }];
    default: return [];
  }
}

function GradientDef({ id, vertical = true }: { id: string; vertical?: boolean }) {
  return <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2="1">
    <stop offset="0" stopColor="var(--sp-p-bright)" />
    <stop offset="1" stopColor={S} />
  </linearGradient>;
}

const strokeStyle = (stroke: Stroke): React.CSSProperties => ({
  strokeWidth: `${stroke.width}cqw`,
  strokeDasharray: stroke.dash,
  filter: stroke.glow ? `drop-shadow(0 0 1.2cqw ${stroke.color}) drop-shadow(0 0 0.4cqw ${stroke.color})` : undefined,
});

/** Liseré qui suit le bord de la photo (épaisseur constante, même sur un bord courbe ou en zigzag). */
export function EdgeBorder({ edge, style, colors, scale = 1, className }: { edge: Pt[]; style: BorderStyle; colors: { main: string; outer: string }; scale?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const strokes = borderStrokes(style, colors, scale);
  if (!strokes.length) return null;
  return <svg aria-hidden="true" data-reveal="decor" style={delay(140)} viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 z-[3] size-full overflow-visible", className)}>
    <defs><GradientDef id={`${id}-g`} /></defs>
    {strokes.map((stroke, index) => <polyline key={index} points={edge.map(([x, y]) => `${(x - stroke.offset).toFixed(2)},${y.toFixed(2)}`).join(" ")} fill="none" stroke={stroke.color.replace("url(#GRADIENT)", `url(#${id}-g)`)} strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={strokeStyle(stroke)} />)}
  </svg>;
}

/** Contour d’un cadre dans un repère 0–1 (cadre de `aspect` = largeur / hauteur). */
export function framePath(shape: FrameShape | "rect", aspect = 1): string {
  switch (shape) {
    case "rond":
    case "ovale": return "M0.5,0 A0.5,0.5 0 1,1 0.5,1 A0.5,0.5 0 1,1 0.5,0 Z";
    case "arche": {
      const ry = Math.min(0.5, 0.5 * aspect);
      return `M0,1 L0,${ry} A0.5,${ry} 0 0,1 1,${ry} L1,1 Z`;
    }
    case "goutte": return "M0.5,0 L1,0 L1,0.5 A0.5,0.5 0 0,1 0.5,1 A0.5,0.5 0 0,1 0,0.5 A0.5,0.5 0 0,1 0.5,0 Z";
    case "organique": return "M0.54,0.02 C0.8,0.03 0.99,0.22 0.97,0.5 C0.95,0.78 0.76,1 0.48,0.98 C0.2,0.96 0.01,0.76 0.03,0.47 C0.05,0.2 0.28,0.01 0.54,0.02 Z";
    case "hexagone": return "M0.5,0 L0.98,0.25 L0.98,0.75 L0.5,1 L0.02,0.75 L0.02,0.25 Z";
    case "arrondi": return "M0.16,0 L0.84,0 A0.16,0.16 0 0,1 1,0.16 L1,0.84 A0.16,0.16 0 0,1 0.84,1 L0.16,1 A0.16,0.16 0 0,1 0,0.84 L0,0.16 A0.16,0.16 0 0,1 0.16,0 Z";
    default: return "M0.02,0 L0.98,0 A0.02,0.02 0 0,1 1,0.02 L1,0.98 A0.02,0.02 0 0,1 0.98,1 L0.02,1 A0.02,0.02 0 0,1 0,0.98 L0,0.02 A0.02,0.02 0 0,1 0.02,0 Z";
  }
}

/** Anneau(x) autour d’un cadre, tracés à l’extérieur de la forme. */
export function FrameRing({ shape, style, colors, aspect = 1, spin = false, scale = 1 }: { shape: FrameShape | "rect"; style: BorderStyle; colors: { main: string; outer: string }; aspect?: number; spin?: boolean; scale?: number }) {
  const id = useId().replace(/:/g, "");
  const strokes = borderStrokes(style, colors, scale);
  return <>{strokes.map((stroke, index) => {
    const expand = stroke.offset * 1.6;
    return <svg key={index} aria-hidden="true" data-spin={spin && stroke.dash && (shape === "rond") ? "" : undefined} viewBox="0 0 1 1" preserveAspectRatio="none" className="pointer-events-none absolute overflow-visible" style={{ left: `-${expand}cqw`, top: `-${expand}cqw`, width: `calc(100% + ${expand * 2}cqw)`, height: `calc(100% + ${expand * 2}cqw)` }}>
      <defs><GradientDef id={`${id}-g`} vertical={false} /></defs>
      <path d={framePath(shape, aspect)} fill="none" stroke={stroke.color.replace("url(#GRADIENT)", `url(#${id}-g)`)} vectorEffect="non-scaling-stroke" style={strokeStyle(stroke)} />
    </svg>;
  })}</>;
}

/**
 * Photo dans un cadre de forme libre (rond, ovale, arche, goutte, organique, hexagone, carré
 * arrondi) avec sa bordure. Le cadre est positionné par `style` (en `cqw`).
 */
export function PhotoFrame({ shape, border, colors, visual, style, imgClassName, className, aspect = 1, spin = false, children }: {
  shape: FrameShape | "rect";
  border: BorderStyle;
  colors: { main: string; outer: string };
  visual: PosterVisual | null;
  style: React.CSSProperties;
  imgClassName?: string;
  className?: string;
  aspect?: number;
  spin?: boolean;
  children?: React.ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  return <div aria-hidden="true" data-frame-shape={shape} className={cn("absolute", className)} style={style}>
    <svg width="0" height="0" className="absolute"><defs><clipPath id={`${id}-clip`} clipPathUnits="objectBoundingBox"><path d={framePath(shape, aspect)} /></clipPath></defs></svg>
    <FrameRing shape={shape} style={border} colors={colors} aspect={aspect} spin={spin} />
    <div className="absolute inset-0 overflow-hidden bg-[var(--sc-panel)]" style={{ clipPath: `url(#${id}-clip)` }}>
      {visual && <PosterPhoto visual={visual} imgClassName={imgClassName} />}
      {children}
    </div>
  </div>;
}

/** Zone photo d’un panneau : bord choisi (forme du Studio), bord du modèle, ou fondu. */
export type PanelRegion = { left: number; clip?: string; fade?: boolean };

/** Bord effectif : forme du Studio, sinon celle du modèle (`fallback`). */
export function resolveEdge(edge: CardEdge, fallback: Pt[] | "fondu"): Pt[] | "fondu" {
  if (edge === "auto") return fallback;
  return edge === "fondu" ? "fondu" : EDGE_SHAPES[edge];
}

/** Cadre de la photo derrière un bord : la photo occupe la zone à droite du bord (pas toute la carte). */
export function panelRegion(edge: Pt[] | "fondu"): PanelRegion {
  if (edge === "fondu") return { left: 42, fade: true };
  const left = Math.max(0, Math.min(...edge.map(([x]) => x)));
  return { left, clip: clipFromEdge(edge.map(([x, y]): Pt => [((x - left) / (100 - left)) * 100, y])) };
}

/** Photo du panneau, découpée selon le bord (ou fondue dans le fond). */
export function PanelPhoto({ region, visual, imgClassName, className, children }: { region: PanelRegion; visual: PosterVisual | null; imgClassName?: string; className?: string; children?: React.ReactNode }) {
  const mask = region.fade ? "linear-gradient(90deg, transparent 0%, #000 42%)" : undefined;
  return <div aria-hidden="true" data-edge={region.fade ? "fondu" : "decoupe"} className={cn("absolute inset-y-0 right-0 z-[2] overflow-hidden bg-[var(--sc-panel)]", region.fade && "bg-transparent", className)} style={{ left: `${region.left}%`, clipPath: region.clip, WebkitMaskImage: mask, maskImage: mask }}>
    <PosterPhoto visual={visual} imgClassName={imgClassName} />
    {children}
  </div>;
}

/** Cadre rond : boîte carrée centrée dans la boîte demandée (sinon le cercle deviendrait une ellipse). */
export function frameBox(shape: FrameShape | "rect", box: { left: number; top: number; width: number; height: number }) {
  if (shape !== "rond" || box.width === box.height) return box;
  const side = Math.min(box.width, box.height);
  return { left: box.left + (box.width - side) / 2, top: box.top + (box.height - side) / 2, width: side, height: side };
}

/**
 * Personne détourée « qui sort du cadre » : la forme (rond, arche, organique…) est remplie de
 * couleur, le bas de la personne est découpé par la forme et le haut (tête, épaules) passe devant
 * son bord supérieur. Sans détourage disponible, la photo est simplement cadrée dans la forme.
 */
export function CutoutStage({ shape, border, colors, fill, visual, cutoutSrc, box, split = 0.5, rise = 1.22, children }: {
  shape: FrameShape;
  border: BorderStyle;
  colors: { main: string; outer: string };
  fill: string;
  visual: PosterVisual | null;
  cutoutSrc: string | null;
  /** Boîte de la forme, en cqw. */
  box: { left: number; top: number; width: number; height: number };
  /** Hauteur (fraction de la forme) au-dessus de laquelle la personne passe devant le bord. */
  split?: number;
  /** Hauteur de la personne rapportée à la forme (> 1 : la tête dépasse en haut). */
  rise?: number;
  children?: React.ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  const area = frameBox(shape, box);
  const aspect = area.width / area.height;
  const boxStyle: React.CSSProperties = { left: `${area.left}cqw`, top: `${area.top}cqw`, width: `${area.width}cqw`, height: `${area.height}cqw` };
  if (!cutoutSrc) return <PhotoFrame shape={shape} border={border} colors={colors} visual={visual} aspect={aspect} style={boxStyle} imgClassName="object-[55%_18%]" />;
  const person: React.CSSProperties = { left: "-8%", width: "116%", bottom: 0, height: `${rise * 100}%` };
  return <div aria-hidden="true" data-frame-shape={shape} data-cutout="" className="absolute" style={boxStyle}>
    <svg width="0" height="0" className="absolute"><defs><clipPath id={`${id}-clip`} clipPathUnits="objectBoundingBox"><path d={framePath(shape, aspect)} /></clipPath></defs></svg>
    <div data-reveal="frame" className="absolute inset-0" style={{ ...delay(80), clipPath: `url(#${id}-clip)`, background: fill }}>{children}</div>
    <FrameRing shape={shape} style={border} colors={colors} aspect={aspect} />
    {/* Bas de la personne dans la forme… */}
    <div className="absolute inset-0" style={{ clipPath: `url(#${id}-clip)` }}>
      <PosterCutout visual={visual} style={{ ...person, filter: "none" }} />
    </div>
    {/* … haut de la personne devant le bord supérieur (effet « sort du cadre »). */}
    <div className="absolute inset-0" style={{ clipPath: `inset(-60% -30% ${(1 - split) * 100}% -30%)` }}>
      <PosterCutout visual={visual} style={person} />
    </div>
  </div>;
}
