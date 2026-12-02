/**
 * Action proposée sur une mise en avant : l’arrêter si elle tourne, la reprendre s’il reste des
 * jours payés, sinon l’acheter (fenêtre de paiement).
 */
export type SponsorshipAction = "stop" | "resume" | "buy";

export function sponsorshipAction(item: { sponsorshipStatus?: string | null; sponsoredUntil?: Date | string | null; isSponsored?: boolean | null }, now = Date.now()): SponsorshipAction {
  const active = item.sponsorshipStatus ? item.sponsorshipStatus === "active" : Boolean(item.isSponsored);
  if (active) return "stop";
  const until = item.sponsoredUntil ? new Date(item.sponsoredUntil).getTime() : 0;
  return until > now ? "resume" : "buy";
}

export const SPONSORSHIP_ACTION_LABELS: Record<SponsorshipAction, string> = {
  stop: "Arrêter la promotion",
  resume: "Reprendre la promotion",
  buy: "Mettre en avant…",
};
