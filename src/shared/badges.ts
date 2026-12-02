/**
 * Badges payants de Serasera : prix annuels (ariary) et libellés, partagés client / serveur.
 * La vérification du profil, elle, est gratuite et distincte : elle n’affiche aucun badge, seulement
 * la mention « Profil vérifié » sur la page du profil.
 */
export const BADGE_TYPES = ["verified", "gold", "recommended"] as const;
export type BadgeType = (typeof BADGE_TYPES)[number];

/** Prix d’un badge pour un an, en ariary. Le serveur fixe le montant d’une demande à partir de ce barème. */
export const BADGE_PRICES: Record<BadgeType, number> = {
  verified: 15_000,
  gold: 20_000,
  recommended: 10_000,
};

export const BADGE_LABELS: Record<BadgeType, string> = {
  verified: "Badge bleu",
  gold: "Gold (bleu & recommandé)",
  recommended: "Recommandé",
};

/**
 * Badge affiché à côté du nom, au choix du membre : le meilleur badge actif (Gold si bleu et
 * recommandé sont réunis), l’un des deux seulement, ou aucun. Les badges restent actifs et payés.
 */
export const BADGE_DISPLAY_OPTIONS = ["auto", "verified", "recommended", "hidden"] as const;
export type BadgeDisplay = (typeof BADGE_DISPLAY_OPTIONS)[number];

export const BADGE_DISPLAY_LABELS: Record<BadgeDisplay, { label: string; hint: string }> = {
  auto: { label: "Mon meilleur badge", hint: "Gold si vos badges bleu et Recommandé sont actifs ensemble." },
  verified: { label: "Badge bleu seulement", hint: "L’étoile Recommandé reste active mais n’est pas affichée." },
  recommended: { label: "Étoile Recommandé seulement", hint: "Le badge bleu reste actif mais n’est pas affiché." },
  hidden: { label: "Aucun badge", hint: "Rien à côté de votre nom ; vos badges restent actifs." },
};

/** Badge réellement affiché, d’après les badges actifs (`tier`) et le choix du membre. */
export function displayedBadgeTier(tier: BadgeType | null, display: BadgeDisplay | null | undefined): BadgeType | null {
  if (!tier || display === "hidden") return null;
  if (display === "verified") return tier === "recommended" ? null : "verified";
  if (display === "recommended") return tier === "verified" ? null : "recommended";
  return tier;
}

/** Durée de validité d’un badge approuvé. */
export const BADGE_VALIDITY_DAYS = 365;

export const BADGE_PAYMENT_METHODS = ["mvola", "orange_money", "airtel_money", "card", "bank_transfer", "cash"] as const;
export type BadgePaymentMethod = (typeof BADGE_PAYMENT_METHODS)[number];

export const BADGE_PAYMENT_METHOD_LABELS: Record<BadgePaymentMethod, string> = {
  mvola: "MVola",
  orange_money: "Orange Money",
  airtel_money: "Airtel Money",
  card: "Carte bancaire",
  bank_transfer: "Virement bancaire",
  cash: "Espèces",
};

/** Le badge exige-t-il plus de 50 % d’avis qui recommandent le profil ? */
export function badgeRequiresRecommendation(type: BadgeType) {
  return type === "gold" || type === "recommended";
}

export function formatAriary(amount: number) {
  return `${amount.toLocaleString("fr-FR").replace(/ | /g, " ")} Ar`;
}

/**
 * Consigne de paiement affichée au membre avant la déclaration. À compléter par Serasera avec les
 * coordonnées officielles (numéros marchands Mobile Money, RIB) avant l’ouverture des paiements.
 */
export const BADGE_PAYMENT_INSTRUCTIONS = "Réglez le montant auprès de Serasera par Mobile Money, virement ou en espèces (coordonnées communiquées par l’équipe Serasera), puis déclarez ici la référence de la transaction.";
