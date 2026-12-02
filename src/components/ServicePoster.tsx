import { delay, PosterPhoto, type PosterRow } from "@/components/PosterParts";
import { CutoutStage, PhotoFrame } from "@/components/poster-shapes";
import { cn } from "@/lib/utils";
import type { CardBorder, CardFrame, CardOptions, ServiceTemplate } from "@shared/post-card-template";
import { posterCutoutSrc, type PosterVisual } from "@shared/poster-photos";
import { Check, CheckCircle2, ChevronRight, Clock3, FileText, Mail, MapPin, MessageCircle, Sparkles, Star } from "lucide-react";
import React from "react";

/**
 * Modèles « Services » : la carte d’un service professionnel met en avant ce qu’un client cherche
 * — le tarif (ou « sur devis »), les prestations, la disponibilité et la zone d’intervention.
 * Chaque modèle a sa propre composition (étiquette de prix, carte de visite, carte des prestations,
 * sceau d’expert, flyer, plan technique, étapes, prestige). Les informations restent lisibles par
 * les lecteurs d’écran dans une liste dédiée ; la mise en scène visuelle est décorative.
 */

const P = "var(--sp-p)";
const S = "var(--sp-s)";
const DARK = "var(--sp-dark)";
const NIGHT = "var(--sp-night)";
const SOFT = "var(--sp-p-soft)";
const POSTER_FONT = "\"Serasera Poster\", \"Plus Jakarta Sans\", sans-serif";
const CONDENSED_FONT = "\"Serasera Condensed\", \"Arial Narrow\", sans-serif";
const MONO_FONT = "ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace";

type FrameShape = Exclude<CardFrame, "auto">;
type BorderStyle = Exclude<CardBorder, "auto">;
type TitleKind = "poster" | "condensed" | "serif";

/** Informations d’un service, lues dans les lignes (avec repli raisonnable pour une offre d’emploi). */
export function serviceInfo(rows: PosterRow[]) {
  const find = (...labels: string[]) => rows.find(row => labels.includes(row.label));
  const price = find("Tarif", "Rémunération");
  const formula = find("Formule");
  const availability = find("Disponibilité", "Date limite");
  const location = find("Lieu");
  const prestations = find("Prestations");
  const contact = rows.find(row => row.full);
  const used = new Set([price, formula, availability, location, prestations, contact]);
  const features = prestations
    ? prestations.value.split(/\s*[,;•\n]\s*/).map(part => part.trim()).filter(Boolean)
    : rows.filter(row => !used.has(row)).map(row => row.value);
  const quote = !price || /devis|demande/i.test(price.value);
  return {
    amount: quote ? "Sur devis" : price!.value,
    formula: quote ? "Devis gratuit" : formula?.value ?? (price?.label === "Rémunération" ? "Rémunération" : "Tarif"),
    quote,
    availability: availability?.value ?? null,
    location: location?.value ?? null,
    features: features.slice(0, 4),
    /** Mention de contact (voir posterContactRow) : consigne et adresse, sous la disponibilité. */
    contact: contact ? { label: contact.label, email: contact.value } : null,
  };
}

function titleStyle(typography: CardOptions["typography"], kind: TitleKind) {
  const resolved: TitleKind | "modern" = typography === "modern" ? "modern" : typography === "condensed" ? "condensed" : typography === "editorial" ? "serif" : kind;
  return {
    resolved,
    className: cn(resolved === "serif" ? "poster-serif" : resolved === "modern" ? "font-extrabold" : resolved === "condensed" ? "font-bold uppercase" : "font-black", resolved === "poster" && kind !== "serif" && "uppercase"),
    style: { fontFamily: resolved === "poster" ? POSTER_FONT : resolved === "condensed" ? CONDENSED_FONT : undefined, letterSpacing: resolved === "condensed" || resolved === "serif" ? 0 : "-0.02em", lineHeight: resolved === "serif" ? 1.08 : 1.04 } as React.CSSProperties,
  };
}

/** Taille du titre (cqw) : le mot le plus long tient dans la largeur, un titre long est plus petit. */
function fit(text: string, width: number, kind: TitleKind | "modern", max = 9.5) {
  const longest = Math.max(...text.split(/\s+/).map(word => word.length), 1);
  const char = kind === "condensed" ? 0.56 : kind === "serif" ? 0.58 : kind === "modern" ? 0.64 : 0.86;
  const byLength = text.length <= 14 ? max : text.length <= 24 ? max * 0.84 : text.length <= 38 ? max * 0.7 : max * 0.58;
  return Math.max(4, Math.min(byLength, width / (longest * char)));
}

const frameOf = (options: CardOptions, fallback: FrameShape | "rect") => options.frame === "auto" ? fallback : options.frame;
const borderOf = (options: CardOptions, fallback: BorderStyle) => options.border === "auto" ? fallback : options.border;

function Eyebrow({ text, color, className, style }: { text: string; color: string; className?: string; style?: React.CSSProperties }) {
  return <p data-testid="network-post-template-badge" data-reveal="badge" className={cn("truncate font-extrabold uppercase", className)} style={{ ...delay(40), fontSize: "2.3cqw", letterSpacing: ".2em", color, ...style }}>{text}</p>;
}

function Title({ text, typography, kind, width, color, accent, max, className, style }: { text: string; typography: CardOptions["typography"]; kind: TitleKind; width: number; color: string; accent?: string; max?: number; className?: string; style?: React.CSSProperties }) {
  const look = titleStyle(typography, kind);
  const words = text.trim().split(/\s+/);
  const head = words.length > 2 ? words.slice(0, -1).join(" ") : words[0];
  const tail = words.length > 2 ? words[words.length - 1] : words.slice(1).join(" ");
  return <h2 data-reveal="title" className={cn("max-w-full [overflow-wrap:break-word]", look.className, className)} style={{ ...delay(100), ...look.style, fontSize: `${fit(text, width, look.resolved, max)}cqw`, color, ...style }}>
    {head}{tail && <>{" "}<span style={{ color: accent ?? color }}>{tail}</span></>}
  </h2>;
}

/** Prestations cochées (ou lignes d’informations à défaut). */
function Checklist({ items, tone, ink, size = 2.9, gap = 2, mark = "circle", columns = 1 }: { items: string[]; tone: string; ink: string; size?: number; gap?: number; mark?: "circle" | "square" | "plain"; columns?: 1 | 2 }) {
  return <ul className={columns === 2 ? "grid grid-cols-2" : "flex flex-col"} style={{ gap: `${gap}cqw ${gap * 2}cqw` }}>
    {items.map((item, index) => <li key={item} data-reveal="row" className="flex items-start" style={{ ...delay(330, index), gap: "2cqw" }}>
      <span className="grid shrink-0 place-items-center" style={{ width: `${size * 1.55}cqw`, height: `${size * 1.55}cqw`, marginTop: `${size * 0.04}cqw`, borderRadius: mark === "circle" ? "999px" : "1cqw", background: mark === "plain" ? "transparent" : tone, color: mark === "plain" ? tone : "#ffffff", border: mark === "plain" ? `0.3cqw solid ${tone}` : undefined }}><Check strokeWidth={3.2} style={{ width: `${size}cqw`, height: `${size}cqw` }} /></span>
      <span className="line-clamp-3 font-semibold" style={{ fontSize: `${size}cqw`, lineHeight: 1.3, color: ink }}>{item}</span>
    </li>)}
  </ul>;
}

function Chip({ icon: Icon, children, background, color, border, index = 0 }: { icon: typeof MapPin; children: React.ReactNode; background: string; color: string; border?: string; index?: number }) {
  return <span data-reveal="row" className="inline-flex max-w-full items-center rounded-full font-bold" style={{ ...delay(520, index), gap: "1.2cqw", fontSize: "2.4cqw", height: "6.4cqw", paddingInline: "2.6cqw", background, color, border }}>
    <Icon className="shrink-0" style={{ width: "3.2cqw", height: "3.2cqw" }} /><span className="truncate">{children}</span>
  </span>;
}

/** Mention de contact d’un modèle Services : la consigne, l’adresse en dessous, dans le style de sa ligne Disponibilité / Lieu. */
function ContactLine({ contact, color, iconColor, size = 2.4, bold = false, centered = false, index = 0, style }: { contact: { label: string; email: string }; color: string; iconColor?: string; size?: number; bold?: boolean; centered?: boolean; index?: number; style?: React.CSSProperties }) {
  return <p aria-hidden="true" data-reveal="row" data-testid="poster-contact-row" className={cn("flex items-start", bold ? "font-bold" : "font-semibold", centered && "justify-center text-center")} style={{ ...delay(560, index), gap: "1.2cqw", fontSize: `${size}cqw`, lineHeight: 1.3, color, ...style }}>
    <Mail className="shrink-0" style={{ width: `${size * 1.25}cqw`, height: `${size * 1.25}cqw`, color: iconColor ?? color }} />
    <span className="flex min-w-0 flex-col"><span>{contact.label}</span><span className="font-extrabold [overflow-wrap:anywhere]">{contact.email}</span></span>
  </p>;
}

function Amount({ value, size, color, className }: { value: string; size: number; color: string; className?: string }) {
  return <span className={cn("amount block font-black leading-none", className)} style={{ fontFamily: POSTER_FONT, fontSize: `${size}cqw`, color, letterSpacing: "-0.02em" }}>{value}</span>;
}

function initials(name: string | null | undefined) {
  return (name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "·";
}

export function ServicePosterContent({ template, title, headline, rows, options, visual, ownerName }: {
  template: ServiceTemplate;
  title: string;
  headline: string;
  rows: PosterRow[];
  options: CardOptions;
  visual: PosterVisual | null;
  ownerName?: string | null;
}) {
  const info = serviceInfo(rows);
  const typography = options.typography;
  const accessible = <dl className="sr-only">{rows.map(row => <div key={row.label} data-testid={row.label === "Contrat" ? "network-post-template-contract-mode" : undefined}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>;
  const footChips = (dark: boolean, index = 0) => <div className="flex flex-wrap" style={{ gap: "1.4cqw" }}>
    {info.availability && <Chip icon={Clock3} index={index} background={dark ? "rgb(255 255 255 / .12)" : SOFT} color={dark ? "#ffffff" : P}>{info.availability}</Chip>}
    {info.location && <Chip icon={MapPin} index={index + 1} background={dark ? "rgb(255 255 255 / .12)" : SOFT} color={dark ? "#ffffff" : P}>{info.location}</Chip>}
  </div>;
  const framed = (box: { left: number; top: number; width: number; height: number }, shape: FrameShape | "rect", border: BorderStyle, colors: { main: string; outer: string }, imgClassName = "object-[55%_18%]") => {
    const side = shape === "rond" ? Math.min(box.width, box.height) : null;
    const area = side ? { left: box.left + (box.width - side) / 2, top: box.top + (box.height - side) / 2, width: side, height: side } : box;
    return <PhotoFrame shape={shape} border={border} colors={colors} visual={visual} aspect={area.width / area.height} spin imgClassName={imgClassName} className="z-[2]"
      style={{ left: `${area.left}cqw`, top: `${area.top}cqw`, width: `${area.width}cqw`, height: `${area.height}cqw` }} />;
  };

  switch (template) {
    // Étiquette de prix suspendue sur la photo, prestations cochées.
    case "devis": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(160deg, #fffdf8 40%, #f8efe0)" }} />
      <div aria-hidden="true" className="absolute inset-y-0 right-0 z-[1] overflow-hidden" style={{ width: "41cqw", borderBottomLeftRadius: "20cqw" }}>
        <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(200deg, transparent 50%, color-mix(in oklab, ${P} 55%, transparent))` }} />
      </div>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 z-[1] size-full"><g data-reveal="decor" style={delay(120)}>
        <path d="M0,86 C10,84 18,90 22,100 L0,100 Z" fill={S} /><path d="M0,92 C6,91 10,95 12,100 L0,100 Z" fill={P} />
      </g></svg>
      <div aria-hidden="true" className="absolute z-[3]" style={{ left: "75.5cqw", top: 0, width: "0.35cqw", height: "16cqw", background: "rgb(15 23 42 / .55)" }} />
      <div aria-hidden="true" data-reveal="frame" className="service-swing absolute z-[3]" style={{ ...delay(220), left: "58cqw", top: "14cqw", width: "35cqw", transformOrigin: "50% 0" }}>
        <div className="relative bg-white text-center" style={{ padding: "8cqw 3cqw 4cqw", clipPath: "polygon(50% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)", filter: "drop-shadow(0 1.6cqw 2.4cqw rgb(0 0 0 / .3))", borderRadius: "1cqw" }}>
          <span className="absolute left-1/2 rounded-full" style={{ top: "3.6cqw", width: "2.6cqw", height: "2.6cqw", transform: "translateX(-50%)", background: "#f1f5f9", boxShadow: "inset 0 0.3cqw 0.4cqw rgb(0 0 0 / .25)" }} />
          <span className="block font-extrabold uppercase" style={{ fontSize: "2.2cqw", letterSpacing: ".14em", color: S }}>{info.formula}</span>
          <Amount value={info.amount} size={info.amount.length > 12 ? 4.6 : 6.2} color={P} className="mt-[1.2cqw]" />
          <span className="mt-[1.6cqw] block rounded-full font-bold text-white" style={{ fontSize: "2.1cqw", padding: "0.9cqw 1.6cqw", background: P }}>{info.quote ? "Réponse rapide" : "Devis gratuit"}</span>
        </div>
      </div>
      <div className="relative z-10 flex flex-col" style={{ padding: "8cqw 0 6cqw 6cqw", width: "56cqw", gap: "2.8cqw" }}>
        <span data-testid="network-post-template-badge" data-reveal="badge" className="self-start truncate rounded-full font-extrabold uppercase text-white" style={{ ...delay(40), fontSize: "2.3cqw", letterSpacing: ".08em", padding: "1.3cqw 2.8cqw", background: S, maxWidth: "100%" }}>{headline}</span>
        <Title text={title} typography={typography} kind="poster" width={50} color={P} accent={S} max={8.6} />
        <span aria-hidden="true" data-reveal="line" className="rounded-full" style={{ ...delay(260), width: "12cqw", height: "0.9cqw", background: S }} />
        <div aria-hidden="true" style={{ marginTop: "1cqw" }}><Checklist items={info.features} tone={P} ink="#1f2937" /></div>
        <div aria-hidden="true" style={{ marginTop: "1cqw" }}>{footChips(false)}</div>
        {info.contact && <ContactLine contact={info.contact} color={P} bold />}
      </div>
      {accessible}
    </>;

    // Carte de visite posée sur un fond profond.
    case "visite": return <>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(circle at 85% 10%, color-mix(in oklab, ${S} 35%, transparent), transparent 45%), linear-gradient(150deg, ${DARK}, ${NIGHT})` }} />
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(135deg, rgb(255 255 255 / .04) 0 0.4cqw, transparent 0.4cqw 2.4cqw)" }} />
      <div className="relative z-10 flex flex-col items-center" style={{ padding: "9cqw 6cqw 8cqw" }}>
        <div className="relative w-full">
          <div aria-hidden="true" data-reveal="frame" className="absolute inset-0" style={{ ...delay(80), background: S, borderRadius: "3.4cqw", transform: "rotate(5deg) translate(2cqw, 1cqw)" }} />
          <div data-reveal="panel" className="relative overflow-hidden bg-white text-slate-900" style={{ ...delay(140), borderRadius: "3.4cqw", padding: "7cqw 6cqw 5.4cqw 8cqw", transform: "rotate(-2deg)", boxShadow: "0 3cqw 6cqw -2cqw rgb(0 0 0 / .55)" }}>
            <span aria-hidden="true" className="absolute inset-y-0 left-0" style={{ width: "2.2cqw", background: `linear-gradient(180deg, ${S}, ${P})` }} />
            <div className="flex items-center" style={{ gap: "4cqw" }}>
              <div aria-hidden="true" className="relative shrink-0" style={{ width: "19cqw", height: "19cqw" }}>
                {visual ? framed({ left: 0, top: 0, width: 19, height: 19 }, frameOf(options, "rond"), borderOf(options, "simple"), { main: S, outer: P }) : <span className="grid size-full place-items-center rounded-full font-black text-white" style={{ background: P, fontSize: "6cqw" }}>{initials(ownerName)}</span>}
              </div>
              <div className="min-w-0">
                <Eyebrow text={headline} color={S} style={{ letterSpacing: ".16em" }} />
                {ownerName && <p aria-hidden="true" className="mt-[0.8cqw] truncate font-bold uppercase text-slate-500" style={{ fontSize: "2.3cqw", letterSpacing: ".12em" }}>{ownerName}</p>}
              </div>
            </div>
            <Title text={title} typography={typography} kind="poster" width={66} color={P} accent={S} max={7.6} style={{ marginTop: "4cqw" }} />
            <span aria-hidden="true" data-reveal="line" className="block rounded-full" style={{ ...delay(260), width: "14cqw", height: "0.8cqw", marginTop: "2.6cqw", background: S }} />
            <div aria-hidden="true" className="grid grid-cols-2" style={{ gap: "3cqw 4cqw", marginTop: "4cqw" }}>
              <div data-reveal="row" style={delay(330)}><p className="font-extrabold uppercase text-slate-500" style={{ fontSize: "2cqw", letterSpacing: ".12em" }}>{info.formula}</p><Amount value={info.amount} size={info.amount.length > 12 ? 3.8 : 4.8} color={P} className="mt-[0.8cqw]" /></div>
              <div data-reveal="row" className="flex flex-col" style={{ ...delay(400), gap: "1.4cqw", fontSize: "2.6cqw" }}>
                {info.availability && <span className="flex items-center font-semibold" style={{ gap: "1.4cqw" }}><Clock3 className="shrink-0" style={{ width: "3.2cqw", height: "3.2cqw", color: S }} /><span className="line-clamp-3">{info.availability}</span></span>}
                {info.location && <span className="flex items-center font-semibold" style={{ gap: "1.4cqw" }}><MapPin className="shrink-0" style={{ width: "3.2cqw", height: "3.2cqw", color: S }} /><span className="truncate">{info.location}</span></span>}
              </div>
            </div>
            {info.contact && <ContactLine contact={info.contact} color="inherit" iconColor={S} size={2.6} style={{ marginTop: "3cqw" }} />}
            {info.features.length > 0 && <div aria-hidden="true" className="flex flex-wrap border-t border-dashed border-slate-200" style={{ gap: "1.4cqw", marginTop: "4cqw", paddingTop: "3.4cqw" }}>
              {info.features.slice(0, 3).map((item, index) => <span key={item} data-reveal="row" className="max-w-full truncate rounded-full font-bold" style={{ ...delay(470, index), fontSize: "2.3cqw", padding: "1cqw 2.4cqw", background: SOFT, color: P }}>{item}</span>)}
            </div>}
          </div>
        </div>
      </div>
      {accessible}
    </>;

    // Carte des prestations : filets fins, numéros, tarif centré.
    case "menu": {
      const look = titleStyle(typography, "serif");
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "#fffaf2" }} />
        <div aria-hidden="true" data-reveal="frame" className="absolute" style={{ ...delay(60), inset: "3.4cqw", border: `0.35cqw solid ${P}` }} />
        <div aria-hidden="true" className="absolute" style={{ inset: "4.8cqw", border: `0.18cqw solid color-mix(in oklab, ${S} 70%, transparent)` }} />
        {[["4cqw", "4cqw"], ["4cqw", "auto"], ["auto", "4cqw"], ["auto", "auto"]].map(([top, left], index) => <span key={index} aria-hidden="true" className="absolute rotate-45" style={{ top: top === "auto" ? undefined : "2.6cqw", bottom: top === "auto" ? "2.6cqw" : undefined, left: left === "auto" ? undefined : "2.6cqw", right: left === "auto" ? "2.6cqw" : undefined, width: "2cqw", height: "2cqw", background: S }} />)}
        <div className="relative z-10 flex flex-col items-center text-center" style={{ padding: "7.5cqw 12cqw 7.5cqw" }}>
          {visual && <div aria-hidden="true" className="relative" style={{ width: "15cqw", height: "15cqw" }}>{framed({ left: 0, top: 0, width: 15, height: 15 }, frameOf(options, "rond"), borderOf(options, "simple"), { main: S, outer: P })}</div>}
          <Eyebrow text={`— ${headline} —`} color={S} className="mt-[2.6cqw] max-w-full" style={{ letterSpacing: ".18em" }} />
          <h2 data-reveal="title" className={cn("mt-[1.6cqw] max-w-full [overflow-wrap:break-word]", look.className)} style={{ ...delay(100), ...look.style, fontSize: `${fit(title, 70, look.resolved, 8)}cqw`, color: P }}>{title}</h2>
          <div aria-hidden="true" data-reveal="line" className="flex items-center" style={{ ...delay(260), gap: "1.6cqw", marginTop: "2.6cqw" }}><span style={{ width: "10cqw", height: "0.25cqw", background: S }} /><Star className="fill-current" style={{ width: "2.6cqw", height: "2.6cqw", color: S }} /><span style={{ width: "10cqw", height: "0.25cqw", background: S }} /></div>
          <ol aria-hidden="true" className="w-full text-left" style={{ marginTop: "3cqw" }}>
            {info.features.map((item, index) => <li key={item} data-reveal="row" className="flex items-baseline" style={{ ...delay(330, index), gap: "2cqw", paddingBlock: "1.1cqw" }}>
              <span className="shrink-0 font-black" style={{ fontFamily: POSTER_FONT, fontSize: "3cqw", color: S }}>{String(index + 1).padStart(2, "0")}</span>
              <span className="line-clamp-3 font-semibold text-stone-800" style={{ fontSize: "3cqw" }}>{item}</span>
              <span className="min-w-[4cqw] flex-1 border-b-[0.3cqw] border-dotted" style={{ borderColor: `color-mix(in oklab, ${P} 35%, transparent)` }} />
              <Check className="shrink-0" strokeWidth={3} style={{ width: "3cqw", height: "3cqw", color: P }} />
            </li>)}
          </ol>
          <div aria-hidden="true" data-reveal="row" style={{ ...delay(620), marginTop: "3cqw" }}>
            <p className="font-extrabold uppercase" style={{ fontSize: "2.2cqw", letterSpacing: ".2em", color: S }}>{info.formula}</p>
            <Amount value={info.amount} size={info.amount.length > 12 ? 5 : 6.2} color={P} className="mt-[1cqw]" />
            {(info.availability || info.location) && <p className="mt-[2cqw] font-semibold text-stone-600" style={{ fontSize: "2.6cqw" }}>{[info.availability, info.location].filter(Boolean).join(" · ")}</p>}
            {info.contact && <ContactLine contact={info.contact} color="#57534e" size={2.6} centered style={{ marginTop: "1.4cqw" }} />}
          </div>
        </div>
        {accessible}
      </>;
    }

    // Expert : personne détourée, sceau, tuiles d’informations.
    case "expert": {
      const tiles = [
        { label: info.formula, value: info.amount, amount: true },
        info.availability ? { label: "Disponibilité", value: info.availability } : null,
        info.location ? { label: "Zone", value: info.location } : null,
      ].filter((tile): tile is { label: string; value: string; amount?: boolean } => Boolean(tile));
      return <>
        <div aria-hidden="true" className="absolute inset-0 bg-white" />
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><g data-reveal="decor" style={delay(80)}>
          <path d="M44,0 L100,0 L100,62 C88,70 70,66 60,56 C48,44 52,18 44,0 Z" fill={SOFT} />
          <circle cx="6" cy="94" r="10" fill={S} opacity=".18" />
        </g></svg>
        {visual && <CutoutStage shape={frameOf(options, "rond") as FrameShape} border={borderOf(options, "double")} colors={{ main: S, outer: P }} fill={`linear-gradient(160deg, ${P}, ${DARK})`} visual={visual} cutoutSrc={posterCutoutSrc(visual)} box={{ left: 52, top: 9, width: 42, height: 42 }} split={0.5} rise={1.32} />}
        <div aria-hidden="true" data-reveal="frame" className="absolute z-[4] grid place-items-center" style={{ ...delay(260), left: "47cqw", top: "38cqw", width: "17cqw", height: "17cqw" }}>
          <svg viewBox="0 0 100 100" className="service-seal absolute inset-0 size-full"><path d={Array.from({ length: 32 }, (_, index) => { const angle = (index * Math.PI) / 16; const radius = index % 2 ? 44 : 50; return `${index ? "L" : "M"}${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`; }).join(" ") + " Z"} fill={S} /><circle cx="50" cy="50" r="36" fill="none" stroke="#ffffff" strokeWidth="2" strokeDasharray="3 3" /></svg>
          <span className="relative text-center font-black uppercase leading-none text-white" style={{ fontSize: "2.3cqw", letterSpacing: ".08em" }}><Star className="mx-auto fill-current" style={{ width: "3.6cqw", height: "3.6cqw" }} />Expert</span>
        </div>
        <div className="relative z-10 flex flex-col" style={{ padding: "8cqw 6cqw 6cqw" }}>
          <div className="flex flex-col items-start" style={{ width: "44cqw", gap: "2.6cqw", minHeight: "40cqw" }}>
            <span data-testid="network-post-template-badge" data-reveal="badge" className="inline-flex max-w-full items-center truncate rounded-full font-extrabold uppercase" style={{ ...delay(40), gap: "1.2cqw", fontSize: "2.3cqw", padding: "1.2cqw 2.6cqw", background: SOFT, color: P }}><Sparkles className="shrink-0" style={{ width: "3cqw", height: "3cqw" }} />{headline}</span>
            <Title text={title} typography={typography} kind="poster" width={44} color={DARK} accent={P} max={8} />
            <span aria-hidden="true" data-reveal="line" className="rounded-full" style={{ ...delay(260), width: "12cqw", height: "0.9cqw", background: S }} />
          </div>
          <div aria-hidden="true" className="grid" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))`, gap: "2cqw", marginTop: "4cqw" }}>
            {tiles.map((tile, index) => <div key={tile.label} data-reveal="row" className="min-w-0 rounded-[2.6cqw]" style={{ ...delay(330, index), padding: "2.6cqw 2.8cqw", background: index === 0 ? P : SOFT, color: index === 0 ? "#ffffff" : DARK }}>
              <p className="truncate font-extrabold uppercase" style={{ fontSize: "1.9cqw", letterSpacing: ".1em", opacity: 0.8 }}>{tile.label}</p>
              {tile.amount ? <Amount value={tile.value} size={tile.value.length > 12 ? 3.4 : 4.2} color="inherit" className="mt-[1cqw]" /> : <p className="mt-[1cqw] line-clamp-3 font-bold" style={{ fontSize: "2.8cqw", lineHeight: 1.25 }}>{tile.value}</p>}
            </div>)}
          </div>
          {info.contact && <ContactLine contact={info.contact} color={DARK} iconColor={P} style={{ marginTop: "3cqw" }} />}
          {info.features.length > 0 && <div aria-hidden="true" className="flex flex-wrap" style={{ gap: "1.4cqw", marginTop: "3cqw" }}>
            {info.features.map((item, index) => <span key={item} data-reveal="row" className="inline-flex max-w-full items-center rounded-full font-bold" style={{ ...delay(480, index), gap: "1cqw", fontSize: "2.4cqw", padding: "1.1cqw 2.4cqw", border: `0.3cqw solid ${S}`, color: DARK }}><CheckCircle2 className="shrink-0" style={{ width: "3cqw", height: "3cqw", color: S }} /><span className="truncate">{item}</span></span>)}
          </div>}
        </div>
        {accessible}
      </>;
    }

    // Flyer : macaron de prix, photo en biais, bandeau défilant.
    case "promo": {
      const ticker = [info.availability, info.location, info.quote ? "Devis gratuit" : `${info.formula} ${info.amount}`].filter(Boolean).join("  •  ");
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${P}, color-mix(in oklab, ${P} 70%, #000000))` }} />
        <div aria-hidden="true" className="absolute inset-y-0 right-0 overflow-hidden" style={{ left: "46cqw", clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%)" }}>
          <PosterPhoto visual={visual} imgClassName="object-[55%_18%]" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, color-mix(in oklab, ${P} 45%, transparent), transparent 40%)` }} />
        </div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><g data-reveal="decor" style={delay(120)}>
          <path d="M55,0 L58.5,0 L46.5,100 L43,100 Z" fill={S} />
          <path d="M0,0 L26,0 L0,20 Z" fill="#ffffff" opacity=".07" />
        </g></svg>
        <div aria-hidden="true" data-reveal="frame" className="absolute z-[3] grid place-items-center" style={{ ...delay(240), left: "52cqw", top: "50cqw", width: "30cqw", height: "30cqw" }}>
          <svg viewBox="0 0 100 100" className="service-burst absolute inset-0 size-full drop-shadow-[0_1.4cqw_1.6cqw_rgb(0_0_0_/_.35)]"><path d={Array.from({ length: 36 }, (_, index) => { const angle = (index * Math.PI) / 18; const radius = index % 2 ? 41 : 50; return `${index ? "L" : "M"}${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`; }).join(" ") + " Z"} fill={S} /></svg>
          <div className="relative rotate-[-8deg] text-center" style={{ color: NIGHT, width: "22cqw" }}>
            <span className="block font-extrabold uppercase" style={{ fontSize: "2.3cqw", letterSpacing: ".08em" }}>{info.quote ? "Devis" : info.formula}</span>
            <Amount value={info.quote ? "Gratuit" : info.amount} size={info.quote ? 5 : info.amount.length > 11 ? 3.6 : 4.6} color={NIGHT} className="mt-[0.6cqw]" />
          </div>
        </div>
        <div className="relative z-10 flex flex-col" style={{ padding: "8cqw 0 0 6cqw" }}>
          <div className="flex flex-col items-start" style={{ width: "46cqw", gap: "2.6cqw", minHeight: "66cqw" }}>
            <span data-testid="network-post-template-badge" data-reveal="badge" className="max-w-full truncate rounded-full font-extrabold uppercase text-white" style={{ ...delay(40), fontSize: "2.3cqw", letterSpacing: ".1em", padding: "1.2cqw 2.6cqw", border: "0.3cqw solid rgb(255 255 255 / .6)" }}>{headline}</span>
            <Title text={title} typography={typography} kind="condensed" width={46} color="#ffffff" accent={S} max={10.5} />
            <ul aria-hidden="true" className="flex flex-col" style={{ gap: "1.6cqw", marginTop: "1cqw" }}>
              {info.features.map((item, index) => <li key={item} data-reveal="row" className="flex items-start font-semibold text-white" style={{ ...delay(330, index), gap: "1cqw", fontSize: "2.9cqw", lineHeight: 1.25 }}><ChevronRight className="shrink-0" strokeWidth={3.4} style={{ width: "3.4cqw", height: "3.4cqw", color: S }} /><span className="line-clamp-3">{item}</span></li>)}
            </ul>
            {info.contact && <ContactLine contact={info.contact} color="#ffffff" iconColor={S} size={2.6} style={{ marginTop: "1cqw" }} />}
          </div>
          <div aria-hidden="true" data-reveal="line" className="relative overflow-hidden" style={{ ...delay(560), marginTop: "4cqw", marginLeft: "-8cqw", width: "116cqw", transform: "rotate(-2.4deg)", background: S, paddingBlock: "2.2cqw" }}>
            <div className="service-ticker flex w-max whitespace-nowrap font-black uppercase" style={{ fontFamily: CONDENSED_FONT, fontSize: "3.6cqw", letterSpacing: ".04em", color: NIGHT, gap: "4cqw" }}>
              {[0, 1, 2].map(copy => <span key={copy}>{ticker || title}  •  </span>)}
            </div>
          </div>
          <div style={{ height: "5cqw" }} />
        </div>
        {accessible}
      </>;
    }

    // Plan technique : grille, cotes, tableau des spécifications.
    case "plan": {
      type Spec = { label: string; value: string; amount?: boolean; full?: boolean };
      const specs = ([
        { label: info.quote ? "TARIF" : info.formula.toUpperCase(), value: info.amount, amount: true },
        info.availability ? { label: "DÉLAI", value: info.availability } : null,
        info.location ? { label: "ZONE", value: info.location } : null,
        info.contact ? { label: info.contact.label.toUpperCase(), value: info.contact.email, full: true } : null,
      ] as Array<Spec | null>).filter((spec): spec is Spec => Boolean(spec));
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${P}, ${DARK})` }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgb(255 255 255 / .1) 0.15cqw, transparent 0.15cqw), linear-gradient(90deg, rgb(255 255 255 / .1) 0.15cqw, transparent 0.15cqw), linear-gradient(rgb(255 255 255 / .04) 0.1cqw, transparent 0.1cqw), linear-gradient(90deg, rgb(255 255 255 / .04) 0.1cqw, transparent 0.1cqw)", backgroundSize: "10cqw 10cqw, 10cqw 10cqw, 2.5cqw 2.5cqw, 2.5cqw 2.5cqw" }} />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 flex flex-col justify-between" style={{ width: "2.6cqw", paddingBlock: "6cqw" }}>{Array.from({ length: 19 }, (_, index) => <span key={index} style={{ height: "0.2cqw", width: index % 3 ? "1.4cqw" : "2.6cqw", background: "rgb(255 255 255 / .45)" }} />)}</div>
        {[["3cqw", "3cqw", "0.35cqw 0 0 0.35cqw"], ["3cqw", "auto", "0.35cqw 0.35cqw 0 0"], ["auto", "3cqw", "0 0 0.35cqw 0.35cqw"], ["auto", "auto", "0 0.35cqw 0.35cqw 0"]].map(([top, left, width], index) => <span key={index} aria-hidden="true" className="absolute" style={{ top: top === "auto" ? undefined : top, bottom: top === "auto" ? "3cqw" : undefined, left: left === "auto" ? undefined : left, right: left === "auto" ? "3cqw" : undefined, width: "5cqw", height: "5cqw", borderStyle: "solid", borderColor: S, borderWidth: width }} />)}
        {visual && <div aria-hidden="true">
          {framed({ left: 62, top: 9, width: 31, height: 31 }, frameOf(options, "rect"), borderOf(options, "simple"), { main: S, outer: "rgb(255 255 255 / .5)" })}
          <span className="absolute font-bold" style={{ left: "62cqw", top: "42.4cqw", width: "31cqw", fontFamily: MONO_FONT, fontSize: "1.9cqw", color: S, borderTop: `0.2cqw solid ${S}`, paddingTop: "0.6cqw", textAlign: "center" }}>VUE 01 · RÉALISATION</span>
        </div>}
        <div className="relative z-10 flex flex-col" style={{ padding: "8cqw 7cqw 7cqw" }}>
          <div className="flex flex-col items-start" style={{ width: "52cqw", gap: "2.4cqw", minHeight: visual ? "38cqw" : undefined }}>
            <p data-testid="network-post-template-badge" data-reveal="badge" className="max-w-full truncate font-bold uppercase" style={{ ...delay(40), fontFamily: MONO_FONT, fontSize: "2.2cqw", color: S, letterSpacing: ".06em" }}>[ {headline} ]</p>
            <Title text={title} typography={typography} kind="condensed" width={52} color="#ffffff" accent={S} max={9.5} />
            <span aria-hidden="true" data-reveal="line" style={{ ...delay(260), width: "16cqw", height: "0.5cqw", background: S }} />
          </div>
          <div aria-hidden="true" data-reveal="panel" className="text-white" style={{ ...delay(320), marginTop: "4cqw", border: "0.25cqw solid rgb(255 255 255 / .35)", background: "rgb(255 255 255 / .05)" }}>
            {specs.map((spec, index) => <div key={spec.label} className={cn("flex", spec.full ? "flex-col items-start" : "items-center")} style={{ gap: spec.full ? "0.8cqw" : "2cqw", padding: "1.8cqw 2.6cqw", borderTop: index ? "0.2cqw dashed rgb(255 255 255 / .25)" : undefined }}>
              {/* Ligne de contact : la consigne, plus longue, au-dessus de l’adresse. */}
              <span className="shrink-0 font-bold" style={{ fontFamily: MONO_FONT, fontSize: "2.1cqw", color: S, width: spec.full ? undefined : "20cqw" }}>{spec.label}</span>
              {spec.amount ? <Amount value={spec.value} size={3.8} color="#ffffff" /> : <span data-testid={spec.full ? "poster-contact-row" : undefined} className={cn(spec.full ? "min-w-0 [overflow-wrap:anywhere]" : "line-clamp-3", "font-semibold")} style={{ fontSize: "2.8cqw" }}>{spec.value}</span>}
            </div>)}
          </div>
          {info.features.length > 0 && <ul aria-hidden="true" className="grid grid-cols-2" style={{ gap: "1.8cqw 3cqw", marginTop: "3.4cqw" }}>
            {info.features.map((item, index) => <li key={item} data-reveal="row" className="flex items-start text-white" style={{ ...delay(420, index), gap: "1.4cqw", fontSize: "2.6cqw" }}><span className="shrink-0 font-bold" style={{ fontFamily: MONO_FONT, color: S }}>[✓]</span><span className="line-clamp-3 font-semibold">{item}</span></li>)}
          </ul>}
        </div>
        {accessible}
      </>;
    }

    // Étapes : contact → devis → réalisation.
    case "etapes": {
      const steps = [{ icon: MessageCircle, label: "Contact" }, { icon: FileText, label: "Devis" }, { icon: CheckCircle2, label: "Réalisation" }];
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(170deg, #ffffff 35%, ${SOFT})` }} />
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><g data-reveal="decor" style={delay(80)}>
          <circle cx="96" cy="4" r="22" fill={P} opacity=".08" /><circle cx="2" cy="70" r="8" fill={S} opacity=".2" />
        </g></svg>
        {visual && framed({ left: 66, top: 7, width: 28, height: 28 }, frameOf(options, "rond"), borderOf(options, "double"), { main: S, outer: P })}
        <div className="relative z-10 flex flex-col" style={{ padding: "7cqw 6cqw 5.5cqw" }}>
          <div className="flex flex-col items-start" style={{ width: "56cqw", gap: "2.4cqw", minHeight: "27cqw" }}>
            <Eyebrow text={headline} color={S} />
            <Title text={title} typography={typography} kind="poster" width={56} color={DARK} accent={P} max={8} />
          </div>
          <ol aria-hidden="true" className="relative grid grid-cols-3" style={{ marginTop: "3.4cqw" }}>
            <span className="service-path absolute" style={{ left: "16%", right: "16%", top: "5.3cqw", height: "0.5cqw", backgroundImage: `repeating-linear-gradient(90deg, color-mix(in oklab, ${P} 50%, transparent) 0 2cqw, transparent 2cqw 3.4cqw)`, backgroundSize: "3.4cqw 100%" }} />
            {steps.map(({ icon: Icon, label }, index) => <li key={label} data-reveal="row" className="relative flex flex-col items-center text-center" style={delay(330, index * 1.6)}>
              <span className="relative grid place-items-center rounded-full text-white" style={{ width: "11cqw", height: "11cqw", background: index === 2 ? S : P, boxShadow: `0 0 0 1.2cqw #ffffff, 0 1.2cqw 2.4cqw -0.8cqw color-mix(in oklab, ${P} 60%, transparent)` }}>
                <Icon style={{ width: "5cqw", height: "5cqw" }} />
                <span className="absolute grid place-items-center rounded-full bg-white font-black" style={{ right: "-1cqw", top: "-1cqw", width: "4.4cqw", height: "4.4cqw", fontSize: "2.3cqw", color: P, boxShadow: "0 0.4cqw 1cqw rgb(0 0 0 / .18)" }}>{index + 1}</span>
              </span>
              <span className="mt-[2cqw] font-extrabold" style={{ fontSize: "2.8cqw", color: DARK }}>{label}</span>
            </li>)}
          </ol>
          {info.features.length > 0 && <div aria-hidden="true" style={{ marginTop: "4cqw" }}><Checklist items={info.features} tone={S} ink="#1f2937" size={2.6} gap={1.6} mark="square" columns={2} /></div>}
          <div aria-hidden="true" data-reveal="panel" className="flex flex-wrap items-center justify-between rounded-[3cqw] text-white" style={{ ...delay(560), marginTop: "4cqw", padding: "2.8cqw 3.4cqw", gap: "2cqw", background: `linear-gradient(110deg, ${P}, ${DARK})` }}>
            <div className="min-w-0"><p className="font-extrabold uppercase" style={{ fontSize: "1.9cqw", letterSpacing: ".12em", opacity: 0.75 }}>{info.formula}</p><Amount value={info.amount} size={info.amount.length > 12 ? 4 : 5} color="#ffffff" className="mt-[0.6cqw]" /></div>
            <div className="flex min-w-0 flex-col items-end" style={{ gap: "1cqw", fontSize: "2.4cqw" }}>
              {info.availability && <span className="inline-flex max-w-full items-center rounded-full font-bold" style={{ gap: "1cqw", padding: "1cqw 2.2cqw", background: S, color: NIGHT }}><Clock3 className="shrink-0" style={{ width: "3cqw", height: "3cqw" }} /><span className="truncate">{info.availability}</span></span>}
              {info.location && <span className="inline-flex max-w-full items-center font-semibold" style={{ gap: "1cqw" }}><MapPin className="shrink-0" style={{ width: "3cqw", height: "3cqw" }} /><span className="truncate">{info.location}</span></span>}
            </div>
          </div>
          {info.contact && <ContactLine contact={info.contact} color={DARK} iconColor={P} style={{ marginTop: "2.6cqw" }} />}
        </div>
        {accessible}
      </>;
    }

    // Prestige : fond nuit, filets dorés, portrait en arche, titre serif.
    case "prestige": {
      const look = titleStyle(typography, "serif");
      return <>
        <div aria-hidden="true" className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 0%, color-mix(in oklab, ${S} 22%, transparent), transparent 55%), linear-gradient(180deg, color-mix(in oklab, ${P} 85%, #000000), ${NIGHT})` }} />
        <div aria-hidden="true" data-reveal="frame" className="absolute" style={{ ...delay(60), inset: "3.6cqw", border: `0.25cqw solid color-mix(in oklab, ${S} 75%, transparent)` }} />
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><g fill="none" stroke={S} strokeWidth=".35" data-reveal="decor" style={delay(120)}>
          <path d="M6,14 C6,9 9,6 14,6" /><path d="M86,6 C91,6 94,9 94,14" /><path d="M6,86 C6,91 9,94 14,94" /><path d="M94,86 C94,91 91,94 86,94" />
        </g></svg>
        <div className="relative z-10 flex flex-col items-center text-center" style={{ padding: "7.5cqw 11cqw 7cqw" }}>
          {visual && <div aria-hidden="true" className="relative" style={{ width: "26cqw", height: "31cqw" }}>{framed({ left: 0, top: 0, width: 26, height: 31 }, frameOf(options, "arche"), borderOf(options, "double"), { main: S, outer: "rgb(255 255 255 / .35)" })}</div>}
          <Eyebrow text={headline} color={S} className="mt-[3.4cqw] max-w-full" style={{ letterSpacing: ".3em", fontSize: "2.1cqw" }} />
          <h2 data-reveal="title" className={cn("mt-[2cqw] max-w-full text-white [overflow-wrap:break-word]", look.className)} style={{ ...delay(100), ...look.style, fontSize: `${fit(title, 76, look.resolved, 8.4)}cqw` }}>{title}</h2>
          <div aria-hidden="true" data-reveal="line" className="flex items-center" style={{ ...delay(260), gap: "1.4cqw", marginTop: "2.8cqw" }}><span style={{ width: "9cqw", height: "0.2cqw", background: S }} /><span className="rotate-45" style={{ width: "1.6cqw", height: "1.6cqw", background: S }} /><span style={{ width: "9cqw", height: "0.2cqw", background: S }} /></div>
          {info.features.length > 0 && <p aria-hidden="true" data-reveal="row" className="line-clamp-3 font-medium text-white/80" style={{ ...delay(330), marginTop: "3cqw", fontSize: "2.7cqw", lineHeight: 1.5 }}>{info.features.join("  ·  ")}</p>}
          <div aria-hidden="true" data-reveal="row" className="grid w-full grid-cols-2 text-white" style={{ ...delay(420), marginTop: "3.4cqw", borderTop: `0.2cqw solid color-mix(in oklab, ${S} 45%, transparent)`, paddingTop: "2.6cqw" }}>
            <div className="min-w-0" style={{ borderRight: `0.2cqw solid color-mix(in oklab, ${S} 45%, transparent)`, paddingInline: "2cqw" }}><p className="font-bold uppercase" style={{ fontSize: "1.9cqw", letterSpacing: ".24em", color: S }}>{info.quote ? "Honoraires" : info.formula}</p><Amount value={info.amount} size={info.amount.length > 12 ? 3.8 : 4.6} color="#ffffff" className="mt-[1cqw]" /></div>
            <div className="min-w-0" style={{ paddingInline: "2cqw" }}><p className="font-bold uppercase" style={{ fontSize: "1.9cqw", letterSpacing: ".24em", color: S }}>Disponibilité</p><p className="mt-[1cqw] line-clamp-3 font-semibold" style={{ fontSize: "2.8cqw" }}>{info.availability || "Sur rendez-vous"}</p></div>
          </div>
          {info.location && <p aria-hidden="true" data-reveal="row" className="flex items-center font-semibold text-white/70" style={{ ...delay(480), gap: "1cqw", marginTop: "2.4cqw", fontSize: "2.4cqw" }}><MapPin style={{ width: "3cqw", height: "3cqw", color: S }} />{info.location}</p>}
          {info.contact && <ContactLine contact={info.contact} color="rgb(255 255 255 / .7)" iconColor={S} centered style={{ marginTop: "1.6cqw" }} />}
        </div>
        {accessible}
      </>;
    }
  }
}
