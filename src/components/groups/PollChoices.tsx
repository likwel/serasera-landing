import { DateTile, share } from "@/components/groups/visuals";
import { cn } from "@/lib/utils";
import type { PollAnswer } from "@shared/polls";
import { Check, Trophy } from "lucide-react";
import React from "react";

/**
 * Vote d’un sondage, au plus simple : on coche ce qui convient (toute la ligne se touche), et un
 * bouton à part dit « Si nécessaire » quand l’auteur le permet. Ce qui n’est pas coché vaut « Non ».
 */
export type PollChoice = { id: number; label: string; startsAt?: Date | string | null; yes: number; maybe: number; best: boolean; final: boolean };
export type PollDraft = Record<number, PollAnswer>;

/** Le brouillon diffère-t-il du vote enregistré ? Une absence de réponse vaut « Non ». */
export const pollDraftChanged = (ids: number[], draft: PollDraft, saved: PollDraft) => ids.some(id => (draft[id] ?? "no") !== (saved[id] ?? "no"));
/** Options cochées (« Oui » ou « Si nécessaire »). */
export const pollPicked = (ids: number[], draft: PollDraft) => ids.filter(id => draft[id] === "yes" || draft[id] === "maybe").length;

export function PollChoiceList({ options, respondents, draft, allowMaybe, canVote, onChange }: {
  options: PollChoice[]; respondents: number; draft: PollDraft; allowMaybe: boolean; canVote: boolean; onChange: (next: PollDraft) => void;
}) {
  const hasFinal = options.some(option => option.final);
  const set = (id: number, answer: PollAnswer | undefined) => {
    const next = { ...draft };
    if (answer) next[id] = answer; else delete next[id];
    onChange(next);
  };
  return <ul aria-label="Options du sondage" className="space-y-2">
    {options.map(option => {
      const highlight = option.final || (option.best && !hasFinal);
      const mine = canVote ? draft[option.id] : undefined;
      const percent = share(option.yes, respondents);
      const body = <>
        {canVote && <span aria-hidden="true" data-testid="poll-checkbox" className={cn("grid size-6 shrink-0 place-items-center rounded-lg border-2 transition-colors", mine === "yes" ? "border-emerald-600 bg-emerald-600 text-white" : mine === "maybe" ? "border-amber-400 bg-amber-400 text-amber-950" : "border-border bg-card")}>
          {mine === "yes" ? <Check className="size-4" strokeWidth={3} /> : mine === "maybe" ? <span className="text-xs font-black">?</span> : null}
        </span>}
        {option.startsAt && <DateTile startsAt={option.startsAt} highlight={highlight} />}
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            {highlight && <Trophy aria-hidden="true" className="size-3.5 shrink-0 text-emerald-600" />}
            <span className="line-clamp-2 min-w-0 text-sm font-bold leading-5 text-foreground">{option.label}</span>
            {option.final && <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">Retenue</span>}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">{option.yes} oui{option.maybe ? ` · ${option.maybe} si nécessaire` : ""}</span>
        </span>
        <span className="shrink-0 text-sm font-extrabold text-foreground">{percent} %</span>
      </>;
      return <li key={option.id} data-best={highlight || undefined} className={cn("overflow-hidden rounded-xl border bg-card transition-colors", mine === "yes" ? "border-emerald-500 bg-emerald-500/[.05]" : mine === "maybe" ? "border-amber-400 bg-amber-400/[.07]" : highlight ? "border-emerald-500/50" : "border-border/80")}>
        <div className="flex flex-wrap items-center gap-2 pr-2 sm:flex-nowrap">
          {canVote
            ? <button type="button" role="checkbox" aria-checked={mine === "yes" ? true : mine === "maybe" ? "mixed" : false} aria-label={`${option.label} : Oui`} onClick={() => set(option.id, mine === "yes" ? undefined : "yes")}
              className="flex min-h-14 min-w-0 flex-1 basis-full items-center sm:basis-0 gap-3 px-3 py-2 text-left transition-colors hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">{body}</button>
            : <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2">{body}</div>}
          {canVote && allowMaybe && <button type="button" aria-pressed={mine === "maybe"} aria-label={`${option.label} : Si nécessaire`} title="Si nécessaire" onClick={() => set(option.id, mine === "maybe" ? undefined : "maybe")}
            className={cn("mb-2 ml-12 shrink-0 rounded-full border px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mb-0 sm:ml-0", mine === "maybe" ? "border-amber-400 bg-amber-400 text-amber-950" : "border-border text-muted-foreground hover:border-amber-400 hover:text-foreground")}>Si nécessaire</button>}
        </div>
        {/* Une seule ligne fine pour la part des « Oui » : pas d’aplat derrière le texte. */}
        <span aria-hidden="true" className="block h-1 bg-secondary/60"><span data-testid="poll-option-fill" className={cn("block h-full transition-[width] duration-500 motion-reduce:transition-none", highlight ? "bg-emerald-500" : "bg-sky-500")} style={{ width: `${percent}%` }} /></span>
      </li>;
    })}
  </ul>;
}
