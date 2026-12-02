import { delay, posterColorVariables } from "@/components/PosterParts";
import { usePosterReveal } from "@/components/PublicationPosterCard";
import { mediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import type { CardMotion } from "@shared/post-card-template";
import { suggestSecondaryColor } from "@shared/publication-card";
import { CalendarDays, CheckCircle2, Clock3, Heart, MapPin, Ticket, UsersRound } from "lucide-react";
import React, { useId } from "react";

/**
 * Affiche d’événement du fil : billet daté (jour, mois, heure), compte à rebours, titre fort et
 * repères (lieu, fin, places, entrée), sur la photo de l’événement ou une scène illustrée
 * (faisceaux lumineux, anneaux, confettis). Mêmes animations d’entrée que les cartes-affiches ;
 * la carte s’allonge si le titre est long. Les boutons de réponse sont exclus de l’image exportée.
 */

export type EventPosterData = {
  title: string;
  headline?: string | null;
  location?: string | null;
  startAt?: Date | string | null;
  endAt?: Date | string | null;
  capacity?: number | null;
  price?: string | null;
  accent: string;
  motion: CardMotion;
  backgroundImage?: string;
  goingCount: number;
  interestedCount: number;
  response?: "going" | "interested" | null;
  /** Billetterie Serasera : prix du billet, places restantes (si capacité) et places du membre. */
  ticketPrice?: number | null;
  ticketsLeft?: number | null;
  myTicketCount?: number;
  ticketsSold?: number;
  /** Le membre organise l’événement : le bouton mène à sa billetterie. */
  organizer?: boolean;
};

const POSTER_FONT = "\"Serasera Poster\", \"Plus Jakarta Sans\", sans-serif";
const DAY_MS = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const hasTime = (date: Date) => date.getHours() !== 0 || date.getMinutes() !== 0;
const time = (date: Date) => new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date).replace(":", " h ");
const shortDay = (date: Date) => new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date);

/** Repère temporel : « Aujourd’hui », « Demain », « Dans 12 jours », « En cours », « Terminé ». */
export function eventCountdown(start: Date | null, end: Date | null, now = new Date()): { label: string; live: boolean; past: boolean } | null {
  if (!start) return null;
  const finish = end && end > start ? end : null;
  if (finish ? finish < now : startOfDay(start) < startOfDay(now)) return { label: "Terminé", live: false, past: true };
  if (start <= now) return { label: "En cours", live: true, past: false };
  const days = Math.round((startOfDay(start) - startOfDay(now)) / DAY_MS);
  if (days === 0) return { label: "Aujourd’hui", live: true, past: false };
  if (days === 1) return { label: "Demain", live: false, past: false };
  if (days < 60) return { label: `Dans ${days} jours`, live: false, past: false };
  return { label: `Dans ${Math.round(days / 30)} mois`, live: false, past: false };
}

function titleSize(title: string) {
  const longest = Math.max(...title.split(/\s+/).map(word => word.length), 1);
  const byLength = title.length <= 18 ? 8.4 : title.length <= 32 ? 7 : title.length <= 50 ? 5.9 : 5;
  return Math.max(4.4, Math.min(byLength, 60 / (longest * 0.72)));
}

/** Scène de repli (sans photo) : dégradé nuit, faisceaux de projecteurs, anneaux et confettis. */
function EventStage() {
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${uid}-${name}`;
  const confetti = [[8, 22, 2.2, 18, "s"], [17, 9, 1.4, -24, "w"], [31, 18, 1.8, 40, "s"], [45, 7, 1.2, 12, "w"], [58, 15, 2, -30, "p"], [70, 6, 1.5, 60, "s"], [86, 16, 1.3, -12, "w"], [94, 30, 1.9, 28, "s"], [79, 38, 1.1, 0, "w"], [52, 30, 1, 45, "w"]] as const;
  const fill = { s: "var(--sp-s)", w: "#ffffff", p: "var(--sp-p-bright)" };
  return <svg data-testid="network-post-event-fallback" aria-hidden="true" viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
    <defs>
      <linearGradient id={id("event-sky")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--sp-night)" /><stop offset=".55" stopColor="var(--sp-dark)" /><stop offset="1" stopColor="var(--sp-p)" /></linearGradient>
      <linearGradient id={id("event-beam")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".55" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
      <radialGradient id={id("event-glow")} cx=".72" cy=".2" r=".6"><stop offset="0" stopColor="var(--sp-s)" stopOpacity=".55" /><stop offset="1" stopColor="var(--sp-s)" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="100" height="80" fill={`url(#${id("event-sky")})`} />
    <rect width="100" height="80" fill={`url(#${id("event-glow")})`} />
    <g className="event-beams" opacity=".5">
      <path className="event-beam" d="M22,-4 L30,-4 L52,80 L2,80 Z" fill={`url(#${id("event-beam")})`} />
      <path className="event-beam event-beam-2" d="M70,-4 L77,-4 L98,80 L50,80 Z" fill={`url(#${id("event-beam")})`} />
    </g>
    <g fill="none" stroke="#ffffff" data-spin style={{ transformOrigin: "88% 6%", transformBox: "view-box" }}>
      <circle cx="88" cy="5" r="15" strokeWidth=".35" opacity=".35" strokeDasharray="1.2 1.6" />
      <circle cx="88" cy="5" r="22" strokeWidth=".25" opacity=".22" />
    </g>
    <circle cx="88" cy="5" r="8" fill="var(--sp-s)" opacity=".85" />
    <circle cx="88" cy="5" r="8" fill="none" stroke="#ffffff" strokeWidth=".5" opacity=".6" />
    {confetti.map(([x, y, size, rotate, tone]) => <rect key={`${x}-${y}`} x={x} y={y} width={size} height={size * 0.45} rx=".2" fill={fill[tone]} opacity={tone === "w" ? 0.7 : 0.95} transform={`rotate(${rotate} ${x} ${y})`} />)}
    <path d="M0,62 C18,55 34,66 52,60 C70,54 84,62 100,57 L100,80 L0,80 Z" fill="var(--sp-night)" opacity=".55" />
  </svg>;
}

export function EventPoster({ data, onOpen, onRespond, onTicket, responsePending, className }: {
  data: EventPosterData;
  onOpen: () => void;
  onRespond: (response: "going" | "interested") => void;
  /** Événement payant : acheter un billet (ou retrouver le sien). */
  onTicket?: () => void;
  responsePending: boolean;
  className?: string;
}) {
  const { ref, phase } = usePosterReveal(data.motion, null);
  const start = data.startAt ? new Date(data.startAt) : null;
  const end = data.endAt ? new Date(data.endAt) : null;
  const multiDay = Boolean(start && end && startOfDay(end) > startOfDay(start));
  const countdown = eventCountdown(start, end);
  const isGoing = data.response === "going";
  const isInterested = data.response === "interested";
  const size = titleSize(data.title);
  const month = start ? new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(start).replace(".", "").toUpperCase() : "";
  const chip = "inline-flex max-w-full items-center rounded-full border border-white/20 bg-black/30 font-bold text-white backdrop-blur-md";
  const chipStyle: React.CSSProperties = { gap: "1.3cqw", fontSize: "2.5cqw", height: "6.4cqw", paddingInline: "2.6cqw" };
  const icon: React.CSSProperties = { width: "3.4cqw", height: "3.4cqw", flexShrink: 0 };

  return <section ref={ref as React.Ref<HTMLElement>} data-testid="network-post-event-card" data-motion={data.motion} data-phase={phase} role="button" tabIndex={0} aria-label={`Ouvrir le détail de l’événement ${data.title}`}
    onClick={onOpen} onKeyDown={event => { if (event.target !== event.currentTarget) return; if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpen(); } }}
    style={posterColorVariables(data.accent, suggestSecondaryColor(data.accent))}
    className={cn("poster-card @container relative isolate mt-4 -mx-4 min-h-[300px] cursor-pointer overflow-hidden bg-[var(--sp-night)] text-white shadow-[0_18px_34px_-26px_rgba(2,6,23,0.9)] outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:-mx-5", className)}>
    <div className="relative flex aspect-[5/4] w-full flex-col overflow-clip">
      {/* Fond : photo de l’événement (voile coloré) ou scène illustrée. */}
      <div aria-hidden="true" className="absolute inset-0">
        {data.backgroundImage ? <>
          <div data-reveal="photo" style={delay(0)} className="absolute inset-0 overflow-hidden"><img data-testid="network-post-event-background-image" data-photo-img src={mediaUrl(data.backgroundImage)} alt="" className="absolute inset-0 size-full object-cover object-[50%_28%]" loading="lazy" /></div>
          <div className="absolute inset-0 mix-blend-multiply" style={{ background: "linear-gradient(115deg, color-mix(in oklab, var(--sp-p) 80%, transparent) 0%, transparent 62%)" }} />
        </> : <EventStage />}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, color-mix(in oklab, var(--sp-night) 55%, transparent) 0%, transparent 26%, transparent 38%, color-mix(in oklab, var(--sp-night) 82%, transparent) 70%, var(--sp-night) 100%)" }} />
      </div>

      <div className="relative z-10 flex flex-1 flex-col" style={{ padding: "4.4cqw 4.6cqw 4.2cqw" }}>
        <div className="flex items-start justify-between" style={{ gap: "2cqw" }}>
          <span data-reveal="badge" style={{ ...delay(40), ...chipStyle }} className={cn(chip, "font-extrabold uppercase tracking-[.12em]")}><CalendarDays style={icon} />À l’agenda</span>
          <div className="flex flex-wrap items-center justify-end" style={{ gap: "1.4cqw" }}>
            {countdown && <span data-reveal="badge" data-testid="event-countdown" style={{ ...delay(90), ...chipStyle }} className={cn(chip, countdown.past && "opacity-80")}>
              {!countdown.past && <span aria-hidden="true" className={cn("relative grid shrink-0 place-items-center", countdown.live && "event-live")} style={{ width: "1.6cqw", height: "1.6cqw" }}><span className="size-full rounded-full" style={{ background: countdown.live ? "#4ade80" : "var(--sp-s)" }} /></span>}
              {countdown.label}
            </span>}
            <span data-reveal="badge" style={{ ...delay(130), ...chipStyle, background: "var(--sp-s)", color: "var(--sp-night)", borderColor: "transparent" }} className={cn(chip, "font-extrabold uppercase tracking-[.09em]")}>Événement</span>
          </div>
        </div>

        <div className="flex-1" style={{ minHeight: "8cqw" }} />

        <div className="flex items-end" style={{ gap: "4.4cqw" }}>
          {/* Billet daté : bande colorée, grand jour, mois, heure ; encoches de billet. */}
          {start ? <div data-reveal="frame" data-testid="event-ticket" style={{ ...delay(160), width: "23cqw", transform: "rotate(-4deg)", WebkitMaskImage: "radial-gradient(circle 1.7cqw at 0 64%, #0000 97%, #000), radial-gradient(circle 1.7cqw at 100% 64%, #0000 97%, #000)", WebkitMaskComposite: "source-in", maskImage: "radial-gradient(circle 1.7cqw at 0 64%, #0000 97%, #000), radial-gradient(circle 1.7cqw at 100% 64%, #0000 97%, #000)", maskComposite: "intersect", borderRadius: "2.6cqw", boxShadow: "0 2cqw 4cqw -1.6cqw rgb(0 0 0 / .55)" }} className="shrink-0 overflow-hidden bg-white text-center text-slate-950">
            <p className="truncate font-extrabold uppercase" style={{ background: "var(--sp-s)", color: "var(--sp-night)", fontSize: "2.2cqw", letterSpacing: ".12em", padding: "1.5cqw 1cqw" }}>{new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(start)}</p>
            <p className="font-black leading-none" style={{ fontFamily: POSTER_FONT, fontSize: multiDay ? "9.4cqw" : "12cqw", color: "var(--sp-dark)", paddingTop: "2cqw", letterSpacing: "-0.04em" }}>{start.getDate()}{multiDay && end && <span style={{ fontSize: "0.5em", color: "var(--sp-p)" }}>–{end.getDate()}</span>}</p>
            <p className="font-extrabold uppercase" style={{ fontSize: "2.7cqw", letterSpacing: ".1em", color: "var(--sp-p)", paddingBottom: "2cqw" }}>{month} {start.getFullYear()}</p>
            <p className="flex items-center justify-center border-t border-dashed border-slate-300 font-bold text-slate-600" style={{ gap: "1cqw", fontSize: "2.4cqw", padding: "1.6cqw 1cqw 1.9cqw", marginInline: "2.4cqw" }}>{hasTime(start) ? <><Clock3 style={{ width: "2.8cqw", height: "2.8cqw" }} />{time(start)}</> : <><Ticket style={{ width: "2.8cqw", height: "2.8cqw" }} />Journée</>}</p>
          </div> : <div data-reveal="frame" style={{ ...delay(160), width: "23cqw", borderRadius: "2.6cqw", padding: "3cqw 1.5cqw", fontSize: "2.6cqw" }} className="shrink-0 bg-white/12 text-center font-bold text-white backdrop-blur-md"><CalendarDays className="mx-auto" style={{ width: "6cqw", height: "6cqw" }} /><span className="mt-[1.4cqw] block">Date à confirmer</span></div>}

          <div className="min-w-0 flex-1">
            <p data-reveal="badge" style={{ ...delay(200), fontSize: "2.2cqw", letterSpacing: ".14em", color: "var(--sp-s)" }} className="truncate font-extrabold uppercase">{data.headline?.trim() || "Rendez-vous professionnel"}</p>
            <h2 data-reveal="title" style={{ ...delay(240), fontFamily: POSTER_FONT, fontSize: `${size}cqw`, lineHeight: 1.04, letterSpacing: "-0.025em", marginTop: "1.2cqw", textShadow: "0 0.4cqw 2.4cqw rgb(0 0 0 / .35)" }} className="font-black [overflow-wrap:anywhere]">{data.title}</h2>
            <span aria-hidden="true" data-reveal="line" className="block rounded-full" style={{ ...delay(320), width: "13cqw", height: "0.9cqw", marginTop: "2.2cqw", background: "var(--sp-s)" }} />
          </div>
        </div>

        <div className="flex flex-wrap" style={{ gap: "1.5cqw", marginTop: "3.4cqw" }}>
          {data.location && <span data-reveal="row" style={{ ...delay(380), ...chipStyle }} className={chip}><MapPin style={icon} /><span className="truncate">{data.location}</span></span>}
          {start && end && (multiDay || hasTime(end)) && <span data-reveal="row" style={{ ...delay(430), ...chipStyle }} className={chip}><Clock3 style={icon} />{multiDay ? `Jusqu’au ${shortDay(end)}` : `Jusqu’à ${time(end)}`}</span>}
          {data.capacity ? <span data-reveal="row" style={{ ...delay(480), ...chipStyle }} className={chip}><UsersRound style={icon} />{data.capacity} places</span> : null}
          {data.price && <span data-reveal="row" style={{ ...delay(530), ...chipStyle }} className={chip}><Ticket style={icon} /><span className="amount" style={{ color: "inherit" }}>{data.price}</span></span>}
        </div>

        <div data-export-exclude="" className="flex flex-wrap items-center" style={{ gap: "1.6cqw", marginTop: "3.4cqw" }} aria-label="Répondre à l’événement">
          {data.ticketPrice && onTicket ? (() => {
            if (data.organizer) return <button type="button" data-testid="event-ticket-action" data-reveal="row" onClick={event => { event.stopPropagation(); onTicket(); }} style={delay(560)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-black/30 px-3 text-xs font-extrabold text-white shadow-sm backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <Ticket className="size-4" />Votre billetterie<span className="ml-0.5 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">{data.ticketsSold ?? 0} vendu{(data.ticketsSold ?? 0) > 1 ? "s" : ""}</span>
            </button>;
            const owned = (data.myTicketCount ?? 0) > 0;
            const soldOut = !owned && data.ticketsLeft === 0;
            const closed = !owned && Boolean(countdown?.past);
            return <button type="button" data-testid="event-ticket-action" data-reveal="row" disabled={soldOut || closed} onClick={event => { event.stopPropagation(); onTicket(); }} style={delay(560)} className={cn("inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold shadow-sm backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60", owned ? "border-transparent bg-emerald-400 text-emerald-950" : "border-transparent bg-[var(--sp-s)] text-[var(--sp-night)] hover:brightness-105")}>
              <Ticket className="size-4" />
              {owned ? `Billet confirmé · ${data.myTicketCount} place${(data.myTicketCount ?? 0) > 1 ? "s" : ""}` : soldOut ? "Complet" : closed ? "Billetterie fermée" : <>Prendre un billet · <span className="whitespace-nowrap">{data.ticketPrice.toLocaleString("fr-FR")} Ar</span></>}
              {!owned && !soldOut && !closed && typeof data.ticketsLeft === "number" && data.ticketsLeft <= 20 && <span className="ml-0.5 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">{data.ticketsLeft} restante{data.ticketsLeft > 1 ? "s" : ""}</span>}
            </button>;
          })() : <button type="button" data-testid="event-going-action" data-reveal="row" onClick={event => { event.stopPropagation(); onRespond("going"); }} disabled={responsePending} aria-pressed={isGoing} style={delay(560)} className={cn("inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold shadow-sm backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60", isGoing ? "border-transparent bg-[var(--sp-s)] text-[var(--sp-night)]" : "border-white/25 bg-black/30 text-white hover:bg-white/15")}><CheckCircle2 className="size-4" />{isGoing ? "Vous participez" : "Je participe"}<span className="ml-0.5 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">{data.goingCount}</span></button>}
          <button type="button" data-testid="event-interested-action" data-reveal="row" onClick={event => { event.stopPropagation(); onRespond("interested"); }} disabled={responsePending} aria-pressed={isInterested} style={delay(610)} className={cn("inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold shadow-sm backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60", isInterested ? "border-amber-100 bg-amber-200 text-amber-950" : "border-white/25 bg-black/30 text-white hover:bg-white/15")}><Heart className={cn("size-4", isInterested && "fill-current")} />{isInterested ? "Vous êtes intéressé" : "Intéressé"}<span className="ml-0.5 rounded-md bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">{data.interestedCount}</span></button>
        </div>
      </div>
    </div>
  </section>;
}
