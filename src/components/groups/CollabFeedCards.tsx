import { useAuth } from "@/_core/hooks/useAuth";
import { PollChoiceList, pollDraftChanged, pollPicked, type PollDraft } from "@/components/groups/PollChoices";
import { ProgressRing } from "@/components/groups/visuals";
import { formatRelativeDate } from "@/components/serasera";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { DELPHI_STATUS_LABELS, formatDelphiNumber } from "@shared/delphi";
import { COLLAB_VISIBILITY_LABELS, groupInitials } from "@shared/groups";
import { formatPollSlot, POLL_ANSWER_LABELS, type PollAnswer } from "@shared/polls";
import { ArrowUpRight, CalendarCheck, Check, CheckCircle2, ChevronDown, Clock, Globe, Loader2, Lock, MapPin, Send, Target, Trophy, X, type LucideIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

/**
 * Publications de groupe dans le Réseau : sondage et étude Delphi, chacun dans son modèle de carte,
 * avec réponse directe depuis le fil. Même enveloppe que les cartes du fil : en-tête du groupe,
 * corps, barre d’action.
 */

export type CollabFeedItem = { kind: "poll" | "delphi"; [key: string]: any };
export type PollItem = any;
export type DelphiItem = any;

const KIND_STYLES: Record<CollabFeedItem["kind"], { label: string; icon: LucideIcon; band: string; badge: string }> = {
  poll: { label: "Sondage", icon: CalendarCheck, band: "border-sky-500/25 bg-sky-500/[.07]", badge: "bg-sky-600" },
  delphi: { label: "Étude Delphi", icon: Target, band: "border-violet-500/25 bg-violet-500/[.07]", badge: "bg-violet-600" },
};

/** Options affichées d’emblée sur la publication d’un sondage ; les autres se déplient. */
export const POLL_CARD_OPTIONS = 5;

/** « 1 réponse », « 3 réponses » ; `many` pour un pluriel qui touche plusieurs mots (« autres options »). */
const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count > 1 ? many : one}`;

/** Insère une publication spéciale (sondage) en tête puis toutes les `every` publications ; le reste à la fin. */
export function interleaveFeed<T>(posts: T[], extras: T[], every = 4): T[] {
  const result: T[] = [];
  let next = 0;
  posts.forEach((post, index) => {
    if (index % every === 0 && next < extras.length) result.push(extras[next++]);
    result.push(post);
  });
  return [...result, ...extras.slice(next)];
}

function OpenButton({ href, label, primary }: { href: string; label: string; primary?: boolean }) {
  const [, setLocation] = useLocation();
  return <button type="button" onClick={event => { event.stopPropagation(); setLocation(href); }} className={cn("inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", primary ? "bg-primary text-primary-foreground hover:bg-primary/90" : "text-primary hover:bg-primary/10")}>{label}<ArrowUpRight className="size-3.5" /></button>;
}

/**
 * Enveloppe commune : groupe et contexte en tête, contenu, puis barre d’action. `clickable` ouvre
 * la fiche au clic n’importe où (cartes du bandeau) ; la publication d’un sondage, interactive, ne
 * l’est pas.
 */
function CardShell({ item, context, children, footer, action, clickable = true, className }: { item: CollabFeedItem; context: string; children: React.ReactNode; footer: React.ReactNode; action: React.ReactNode; clickable?: boolean; className?: string }) {
  const [, setLocation] = useLocation();
  const style = KIND_STYLES[item.kind];
  const VisibilityIcon = item.visibility === "public" ? Globe : Lock;
  const open = () => setLocation(item.href);
  return <article data-testid={`collab-card-${item.kind}`} onClick={clickable ? open : undefined} className={cn("flex h-full w-full min-w-0 flex-col overflow-hidden border bg-card shadow-xs transition-[box-shadow,border-color] duration-200 hover:shadow-md", item.kind === "poll" && "digits-upright", clickable && "cursor-pointer", item.needsAction ? "border-amber-500/45" : "border-border/80 hover:border-foreground/15", className ?? "rounded-2xl")}>
    {/* Bandeau discret à la couleur du type : sondage ou étude, d’un coup d’œil. */}
    <div data-testid="collab-card-band" className={cn("border-b px-4 pb-3 pt-3 sm:px-5", style.band)}>
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="relative grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white" style={{ background: item.group.color }}>
          {groupInitials(item.group.name)}
          <span className={cn("absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full text-white ring-2 ring-card", style.badge)}><style.icon className="size-2.5" /></span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-foreground">{item.group.name}</p>
          <p className="flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground"><span className="truncate">{style.label} · {context}</span><span aria-hidden="true">·</span><VisibilityIcon className="size-3 shrink-0" /><span className="shrink-0">{COLLAB_VISIBILITY_LABELS[item.visibility]}</span></p>
        </div>
        {item.needsAction && <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">À répondre</span>}
      </div>
      <button type="button" onClick={event => { event.stopPropagation(); open(); }} className="mt-2 block text-left font-display text-lg font-extrabold leading-snug tracking-[-.02em] text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item.title}</button>
    </div>
    <div className="flex min-w-0 flex-1 flex-col px-4 pb-3.5 pt-2 sm:px-5">
      {children}
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-secondary/40 px-4 py-2.5 text-xs font-semibold text-muted-foreground sm:px-5">
      <span className="min-w-0 truncate">{footer}</span>
      {action}
    </div>
  </article>;
}

function Excerpt({ text }: { text: string }) {
  return text ? <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">{text}</p> : null;
}

/**
 * Publication d’un sondage dans le fil : chaque option avec sa part de « Oui » et de « Si
 * nécessaire ». Un membre du groupe répond directement depuis la carte (une réponse par option,
 * puis « Envoyer ») ; un lecteur d’un sondage public, ou un sondage clôturé, s’affiche en lecture.
 */
export function PollFeedCard({ item }: { item: PollItem }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [draft, setDraft] = useState<Record<number, PollAnswer>>(item.myAnswers);
  const [expanded, setExpanded] = useState(false);
  // Nouvelles réponses du serveur (après envoi ou rafraîchissement) : le brouillon repart d’elles.
  useEffect(() => { setDraft(item.myAnswers); }, [item.myAnswers]);
  const vote = trpc.polls.vote.useMutation({
    onSuccess: async () => {
      await Promise.all([utils.groups.feed.invalidate(), utils.polls.get.invalidate({ pollId: item.id }), utils.polls.list.invalidate()]);
      toast.success(item.answered ? "Réponse mise à jour." : "Réponse envoyée.");
    },
    onError: error => toast.error(error.message),
  });
  const canVote = item.isMember && item.acceptsVotes;
  const ids = item.options.map(option => option.id);
  const changed = pollDraftChanged(ids, draft, item.myAnswers);
  const picked = pollPicked(ids, draft);
  const shown = expanded ? item.options : item.options.slice(0, POLL_CARD_OPTIONS);
  const context = [item.author ? `proposé par ${item.author}` : null, formatRelativeDate(item.createdAt)].filter(Boolean).join(" · ");
  const send = (answers: PollDraft) => vote.mutate({ pollId: item.id, answers: item.options.map(option => ({ optionId: option.id, answer: answers[option.id] ?? "no" })) });
  const submit = () => send(draft);
  const action = canVote
    ? <button type="button" disabled={!changed || !picked || vote.isPending} onClick={submit} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">{vote.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}{item.answered ? "Mettre à jour" : "Envoyer ma réponse"}</button>
    : !isAuthenticated && item.acceptsVotes ? <OpenButton href={item.href} label="Se connecter pour répondre" />
      : <OpenButton href={item.href} label={item.acceptsVotes ? "Voir les réponses" : "Voir le résultat"} />;

  return <CardShell item={item} context={context} clickable={false} className="rounded-[22px]" action={action}
    footer={item.respondentCount ? `${plural(item.respondentCount, "réponse")}${item.answered ? " · dont la vôtre" : ""}` : canVote ? "Soyez le premier à répondre" : "Aucune réponse pour l’instant"}>
    <Excerpt text={item.excerpt} />
    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold text-muted-foreground">
      {item.location && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5"><MapPin className="size-3" />{item.location}</span>}
      {item.acceptsVotes
        ? item.deadlineAt && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5"><Clock className="size-3" />Jusqu’au {new Date(item.deadlineAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
        : <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5"><Lock className="size-3" />Clôturé</span>}
      {item.isMember || !item.acceptsVotes ? null : isAuthenticated && <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5">Réservé aux membres du groupe</span>}
    </div>
    {canVote && <p className="mt-3 text-sm font-extrabold">Cochez ce qui vous convient</p>}
    <div className="mt-2">
      <PollChoiceList respondents={item.respondentCount} draft={draft} allowMaybe={item.allowMaybe} canVote={canVote} onChange={setDraft}
        options={shown.map(option => ({ id: option.id, yes: option.yes, maybe: option.maybe, best: option.best && !item.finalOptionId, final: option.id === item.finalOptionId,
          startsAt: item.pollKind === "dates" ? option.startsAt : null,
          label: item.pollKind === "dates" && option.startsAt ? `${formatPollSlot(option.startsAt)}${option.label ? ` · ${option.label}` : ""}` : option.label }))} />
    </div>
    {item.options.length > POLL_CARD_OPTIONS && <button type="button" onClick={() => setExpanded(value => !value)} aria-expanded={expanded} className="mt-2 inline-flex items-center gap-1 self-start text-xs font-extrabold text-primary hover:underline">{expanded ? "Réduire" : `Afficher ${plural(item.options.length - POLL_CARD_OPTIONS, "autre option", "autres options")}`}<ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} /></button>}
    {canVote && <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <span role="status">{picked ? `${plural(picked, "choix sélectionné", "choix sélectionnés")}` : "Rien de coché pour l’instant"}</span>
      <button type="button" disabled={vote.isPending} onClick={() => { setDraft({}); send({}); }} className="font-bold underline-offset-2 hover:text-foreground hover:underline">Aucune ne me convient</button>
    </div>}
  </CardShell>;
}

/** Bande de l’intervalle interquartile et médiane, sur l’étendue de la question. */
function MiniRange({ minValue, maxValue, q1, q3, median, mine }: { minValue: number; maxValue: number; q1: number; q3: number; median: number; mine?: number }) {
  const at = (value: number) => `${((value - minValue) / Math.max(1, maxValue - minValue)) * 100}%`;
  return <span aria-hidden="true" className="relative mt-2 mb-1 block h-2.5 rounded-full bg-secondary">
    <span className="absolute inset-y-0 rounded-full bg-violet-500/35" style={{ left: at(q1), width: `calc(${at(q3)} - ${at(q1)})`, minWidth: 3 }} />
    <span className="absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full bg-violet-600" style={{ left: at(median) }} />
    {mine != null && <span title="Votre réponse précédente" className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-amber-500" style={{ left: at(mine) }} />}
  </span>;
}

/** Questions affichées d’emblée sur la publication d’une étude ; les autres se déplient. */
export const DELPHI_CARD_QUESTIONS = 3;

type DelphiDraft = { value: string; comment: string; withComment: boolean };

/**
 * Publication d’une étude Delphi dans le fil. Pendant un tour, un membre du panel répond sur place
 * à chaque question (échelle ou valeur), au vu de la synthèse anonyme du tour précédent ; sa
 * réponse précédente est proposée pour qu’il la confirme ou la révise. Sinon : synthèse en lecture.
 */
export function DelphiFeedCard({ item }: { item: DelphiItem }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const initial = () => Object.fromEntries(item.questions.map(question => {
    const value = question.myAnswer?.value ?? question.myPrevious;
    return [question.id, { value: value == null ? "" : String(value), comment: question.myAnswer?.comment ?? "", withComment: Boolean(question.myAnswer?.comment) }];
  })) as Record<number, DelphiDraft>;
  const [draft, setDraft] = useState<Record<number, DelphiDraft>>(initial);
  const [expanded, setExpanded] = useState(false);
  // Réponses relues après l’envoi (nouvelle liste de questions) : le brouillon repart d’elles.
  useEffect(() => { setDraft(initial()); }, [item.questions]);
  const respond = trpc.delphi.respond.useMutation({
    onSuccess: async result => {
      await Promise.all([utils.groups.feed.invalidate(), utils.delphi.get.invalidate({ studyId: item.id }), utils.delphi.list.invalidate()]);
      toast.success(`${plural(result.saved, "réponse enregistrée", "réponses enregistrées")} pour le tour ${item.currentRound}.`);
    },
    onError: error => toast.error(error.message),
  });
  const collecting = item.status === "collecting";
  const canAnswer = item.isMember && collecting;
  const valid = (question: DelphiItem["questions"][number]) => {
    const raw = draft[question.id]?.value ?? "";
    const value = Number(raw);
    return raw !== "" && Number.isInteger(value) && value >= question.minValue && value <= question.maxValue;
  };
  const ready = item.questions.filter(valid);
  const changed = ready.some(question => Number(draft[question.id].value) !== question.myAnswer?.value || draft[question.id].comment.trim() !== (question.myAnswer?.comment ?? ""));
  const setQuestion = (questionId: number, patch: Partial<DelphiDraft>) => setDraft(current => ({ ...current, [questionId]: { ...current[questionId], ...patch } }));
  const submit = () => respond.mutate({ studyId: item.id, answers: ready.map(question => ({ questionId: question.id, value: Number(draft[question.id].value), comment: draft[question.id].withComment ? draft[question.id].comment.trim() || null : null })) });
  const shown = expanded ? item.questions : item.questions.slice(0, DELPHI_CARD_QUESTIONS);
  const context = [item.author ? `animée par ${item.author}` : null, formatRelativeDate(item.createdAt)].filter(Boolean).join(" · ");
  const participation = item.memberCount ? Math.round((item.respondents / item.memberCount) * 100) : 0;
  const answeredThisRound = item.questions.filter(question => question.myAnswer).length;
  const action = canAnswer
    ? <button type="button" disabled={!ready.length || !changed || respond.isPending} onClick={submit} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-extrabold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50">{respond.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}{answeredThisRound ? "Mettre à jour" : "Envoyer mes réponses"}</button>
    : !isAuthenticated && collecting ? <OpenButton href={item.href} label="Se connecter pour participer" />
      : <OpenButton href={item.href} label={item.status === "closed" ? "Voir les résultats" : item.publishedRound ? "Voir la synthèse" : "Voir l’étude"} />;

  return <CardShell item={item} context={context} clickable={false} className="rounded-[22px]" action={action}
    footer={collecting ? `${item.respondents}/${item.memberCount} panélistes ont répondu au tour ${item.currentRound}` : item.publishedRound ? `Synthèse du tour ${item.publishedRound} · réponses anonymes` : "Réponses anonymes"}>
    <Excerpt text={item.excerpt} />
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
      <span className={cn("rounded-full px-2 py-0.5", collecting ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : item.status === "review" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300" : "bg-secondary text-muted-foreground")}>Tour {item.currentRound} · {DELPHI_STATUS_LABELS[item.status]}</span>
      {item.publishedRound > 0 && <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5", item.consensusCount === item.questionCount && item.questionCount ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-secondary text-muted-foreground")}><CheckCircle2 className="size-3" />Consensus {item.consensusCount}/{item.questionCount}</span>}
      {!item.isMember && isAuthenticated && collecting && <span className="rounded-full bg-secondary px-2 py-0.5 text-muted-foreground">Panel réservé aux membres du groupe</span>}
    </div>
    {collecting && <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-violet-500/[.07] px-3 py-2">
      <ProgressRing percent={participation} label="Participation au tour" size={48} />
      <p className="min-w-0 text-xs font-semibold text-muted-foreground"><span className="block text-sm font-extrabold text-foreground">Participation au tour {item.currentRound}</span>{plural(item.respondents, "panéliste")} sur {item.memberCount}</p>
    </div>}
    <ol aria-label="Questions de l’étude" className="mt-3 space-y-2.5">
      {shown.map((question, index) => {
        const entry = draft[question.id] ?? { value: "", comment: "", withComment: false };
        const unit = question.unit ? ` ${question.unit}` : "";
        const fromPrevious = canAnswer && !question.myAnswer && question.myPrevious != null && entry.value === String(question.myPrevious);
        return <li key={question.id} className="rounded-xl border border-border/70 p-3">
          <p className="flex gap-2 text-sm font-bold leading-5 text-foreground"><span className="grid size-5 shrink-0 place-items-center rounded-md bg-violet-500/12 text-[10px] font-extrabold text-violet-700 dark:text-violet-300">{index + 1}</span><span className="min-w-0">{question.prompt}</span></p>
          {question.stats ? <div className="mt-2 rounded-lg bg-secondary/50 px-2.5 py-2">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <span>Tour {item.publishedRound} · médiane <span className="font-display text-sm font-extrabold text-violet-700 dark:text-violet-300">{formatDelphiNumber(question.stats.median)}{unit}</span></span>
              <span className={cn("inline-flex items-center gap-1 font-bold", question.stats.consensus && "text-emerald-700 dark:text-emerald-300")}>{question.stats.consensus ? <><CheckCircle2 className="size-3" />Consensus</> : `50 % central : ${formatDelphiNumber(question.stats.q1)} – ${formatDelphiNumber(question.stats.q3)}`}</span>
            </p>
            <MiniRange minValue={question.minValue} maxValue={question.maxValue} {...question.stats} mine={question.myPrevious ?? undefined} />
          </div> : !canAnswer && <p className="mt-1.5 text-[11px] font-semibold text-muted-foreground">Synthèse publiée à la clôture du tour {item.currentRound}.</p>}
          {canAnswer && <div className="mt-2.5">
            {question.kind === "scale" ? <>
              <div role="radiogroup" aria-label={`Votre réponse à la question ${index + 1}`} className="flex flex-wrap gap-1">
                {Array.from({ length: question.maxValue - question.minValue + 1 }, (_, offset) => question.minValue + offset).map(value => {
                  const selected = entry.value === String(value);
                  return <button key={value} type="button" role="radio" aria-checked={selected} onClick={() => setQuestion(question.id, { value: selected ? "" : String(value) })}
                    className={cn("grid h-9 min-w-9 flex-1 place-items-center rounded-lg border text-sm font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "border-violet-600 bg-violet-600 text-white" : "border-border bg-card hover:border-violet-400")}>{value}</button>;
                })}
              </div>
              {(question.minLabel || question.maxLabel) && <div className="mt-1 flex justify-between gap-3 text-[10px] font-semibold text-muted-foreground"><span>{question.minLabel}</span><span className="text-right">{question.maxLabel}</span></div>}
            </> : <label className="flex items-center gap-2">
              <input type="number" inputMode="numeric" step={1} min={question.minValue} max={question.maxValue} value={entry.value} aria-label={`Votre réponse à la question ${index + 1}`} placeholder={`${question.minValue} à ${question.maxValue}`}
                onChange={event => setQuestion(question.id, { value: event.target.value })} className="h-9 w-40 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
              {question.unit && <span className="text-sm font-bold text-muted-foreground">{question.unit}</span>}
            </label>}
            {entry.value !== "" && !valid(question) && <p className="mt-1 text-[11px] font-bold text-destructive">Entier entre {formatDelphiNumber(question.minValue)} et {formatDelphiNumber(question.maxValue)}.</p>}
            {fromPrevious && <p className="mt-1 text-[11px] text-muted-foreground">Votre réponse du tour précédent : confirmez-la ou révisez-la.</p>}
            {entry.withComment
              ? <textarea value={entry.comment} maxLength={1000} onChange={event => setQuestion(question.id, { comment: event.target.value })} aria-label={`Votre argument pour la question ${index + 1}`} placeholder="Votre argument, partagé sans votre nom" className="mt-2 min-h-16 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
              : <button type="button" onClick={() => setQuestion(question.id, { withComment: true })} className="mt-1.5 text-[11px] font-extrabold text-primary hover:underline">Ajouter un argument (anonyme)</button>}
          </div>}
        </li>;
      })}
    </ol>
    {item.questions.length > DELPHI_CARD_QUESTIONS && <button type="button" onClick={() => setExpanded(value => !value)} aria-expanded={expanded} className="mt-2 inline-flex items-center gap-1 self-start text-xs font-extrabold text-primary hover:underline">{expanded ? "Réduire" : `Afficher ${plural(item.questions.length - DELPHI_CARD_QUESTIONS, "autre question", "autres questions")}`}<ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} /></button>}
    {canAnswer && <p className="mt-2 text-[11px] text-muted-foreground">{ready.length}/{item.questions.length} réponse{item.questions.length > 1 ? "s" : ""} prête{ready.length > 1 ? "s" : ""} · modifiables jusqu’à la clôture du tour.</p>}
  </CardShell>;
}

/** Publication de groupe dans le fil : sondage ou étude Delphi. */
export function CollabFeedCard({ item }: { item: CollabFeedItem }) {
  return item.kind === "poll" ? <PollFeedCard item={item} /> : <DelphiFeedCard item={item} />;
}
