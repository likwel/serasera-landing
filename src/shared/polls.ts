/**
 * Sondages de groupe façon Doodle : des créneaux (date et heure) ou des choix libres, chaque
 * membre répond « Oui », « Si nécessaire » ou « Non » à chacun. L’organisateur clôt le sondage et
 * retient l’option finale.
 */

export const POLL_KINDS = ["dates", "choices"] as const;
export type PollKind = (typeof POLL_KINDS)[number];
export const POLL_KIND_LABELS: Record<PollKind, string> = { dates: "Trouver une date", choices: "Choisir une option" };

export const POLL_STATUSES = ["open", "closed"] as const;
export type PollStatus = (typeof POLL_STATUSES)[number];

export const POLL_ANSWERS = ["yes", "maybe", "no"] as const;
export type PollAnswer = (typeof POLL_ANSWERS)[number];
export const POLL_ANSWER_LABELS: Record<PollAnswer, string> = { yes: "Oui", maybe: "Si nécessaire", no: "Non" };

export const POLL_TITLE_MIN = 3;
export const POLL_TITLE_MAX = 140;
export const POLL_DESCRIPTION_MAX = 1000;
export const POLL_LOCATION_MAX = 160;
export const POLL_OPTION_LABEL_MAX = 120;
export const POLL_MIN_OPTIONS = 2;
export const POLL_MAX_OPTIONS = 30;

/** Points d’une réponse : « Si nécessaire » compte pour moitié. */
const ANSWER_POINTS: Record<PollAnswer, number> = { yes: 2, maybe: 1, no: 0 };

export type PollTally = { optionId: number; yes: number; maybe: number; no: number; score: number; best: boolean };

/**
 * Décompte par option. `score` = 2 × oui + 1 × si nécessaire ; les options en tête (score maximal
 * non nul) sont marquées `best`. Une réponse sur une option inconnue est ignorée.
 */
export function tallyPoll(optionIds: readonly number[], votes: readonly { optionId: number; answer: PollAnswer }[]): PollTally[] {
  const byOption = new Map<number, PollTally>(optionIds.map(optionId => [optionId, { optionId, yes: 0, maybe: 0, no: 0, score: 0, best: false }]));
  for (const vote of votes) {
    const entry = byOption.get(vote.optionId);
    if (!entry) continue;
    entry[vote.answer] += 1;
    entry.score += ANSWER_POINTS[vote.answer];
  }
  const tallies = Array.from(byOption.values());
  const top = Math.max(0, ...tallies.map(entry => entry.score));
  if (top > 0) for (const entry of tallies) entry.best = entry.score === top;
  return tallies;
}

/** Un sondage accepte des réponses tant qu’il est ouvert et que sa date limite n’est pas passée. */
export function pollAcceptsVotes(poll: { status: PollStatus; deadlineAt: Date | string | null }, now = new Date()) {
  if (poll.status !== "open") return false;
  return !poll.deadlineAt || new Date(poll.deadlineAt).getTime() > now.getTime();
}

/** Libellé d’un créneau : « mar. 3 nov., 14:30 » (sans heure si elle vaut minuit). */
export function formatPollSlot(startsAt: Date | string) {
  const date = new Date(startsAt);
  const day = date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
  if (date.getHours() === 0 && date.getMinutes() === 0) return day;
  return `${day}, ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}
