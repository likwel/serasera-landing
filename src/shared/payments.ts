import { BADGE_LABELS, BADGE_PRICES, BADGE_TYPES, type BadgeType } from "./badges";

/**
 * Paiements en ligne de Serasera (Papi : Mobile Money et carte Visa) : barème, produits payables et
 * libellés, partagés client / serveur. Le serveur recalcule toujours le montant à partir d’ici.
 */

export const PAYMENT_OPERATORS = ["MVOLA", "ORANGE_MONEY", "AIRTEL_MONEY"] as const;
export type PaymentOperator = (typeof PAYMENT_OPERATORS)[number];

export const PAYMENT_OPERATOR_LABELS: Record<PaymentOperator, string> = {
  MVOLA: "MVola",
  ORANGE_MONEY: "Orange Money",
  AIRTEL_MONEY: "Airtel Money",
};

/** Moyens de paiement Papi : les trois opérateurs Mobile Money et la carte Visa (BRED). */
export const PAYMENT_METHODS = [...PAYMENT_OPERATORS, "BRED"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = { ...PAYMENT_OPERATOR_LABELS, BRED: "Carte Visa" };

export function isMobileMoneyMethod(method: PaymentMethod): method is PaymentOperator {
  return method !== "BRED";
}

/** Préfixes des numéros Mobile Money : le paiement doit venir d’un numéro de l’opérateur choisi. */
export const PAYMENT_OPERATOR_PREFIXES: Record<PaymentOperator, readonly string[]> = {
  MVOLA: ["034", "036", "038"],
  ORANGE_MONEY: ["032", "037"],
  AIRTEL_MONEY: ["033", "035"],
};

/** Numéro malgache au format `03XXXXXXXX` (accepte espaces, `+261` ou 9 chiffres sans le 0). */
export function normalizeMalagasyPhone(value: string) {
  const digits = value.replace(/[^\d+]/g, "");
  const local = digits.startsWith("+261") ? `0${digits.slice(4)}` : digits.startsWith("261") ? `0${digits.slice(3)}` : digits.length === 9 && !digits.startsWith("0") ? `0${digits}` : digits;
  return /^03\d{8}$/.test(local) ? local : null;
}

export function operatorForPhone(phone: string): PaymentOperator | null {
  const normalized = normalizeMalagasyPhone(phone);
  if (!normalized) return null;
  return PAYMENT_OPERATORS.find(operator => PAYMENT_OPERATOR_PREFIXES[operator].includes(normalized.slice(0, 3))) ?? null;
}

/** Publication anonyme d’une offre : prix unique par offre. */
export const ANONYMOUS_PUBLICATION_PRICE = 5_000;
/** Mise en avant dans la rubrique Offres (ou d’une annonce candidat) : prix par jour. */
export const SPONSORSHIP_DAY_PRICE = 5_000;
/** Mise en avant d’une offre en tête de la page d’accueil : forfait de 7 jours. */
export const HOME_SPONSORSHIP_PRICE = 50_000;
export const HOME_SPONSORSHIP_DAYS = 7;
export const SPONSORSHIP_DAY_OPTIONS = [1, 3, 7, 14, 30] as const;
export type SponsorshipPlacement = "offers" | "home";

export const PAYMENT_PURPOSES = ["badge", "anonymous_publication", "job_sponsorship", "announcement_sponsorship", "event_ticket", "marketplace", "marketplace_sponsorship", "expense_settlement"] as const;
export type PaymentPurpose = (typeof PAYMENT_PURPOSES)[number];

/** Services vendus par Serasera : son chiffre d’affaires. Les autres paiements sont encaissés pour le compte des membres. */
export const SERASERA_REVENUE_PURPOSES = ["badge", "job_sponsorship", "announcement_sponsorship", "marketplace_sponsorship", "anonymous_publication"] as const satisfies readonly PaymentPurpose[];

export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  badge: "Badges de confiance",
  job_sponsorship: "Mise en avant des offres",
  announcement_sponsorship: "Mise en avant des annonces",
  marketplace_sponsorship: "Mise en avant Marketplace",
  anonymous_publication: "Publications anonymes",
  event_ticket: "Billetterie",
  marketplace: "Ventes Marketplace",
  expense_settlement: "Remboursements de dépenses",
};

export type PaymentProduct =
  | { kind: "badge"; badgeType: BadgeType }
  | { kind: "anonymous_publication"; jobId: number }
  | { kind: "job_sponsorship"; jobId: number; placement: SponsorshipPlacement; days: number }
  | { kind: "announcement_sponsorship"; announcementId: number; days: number }
  | { kind: "event_ticket"; jobId: number; quantity: number }
  /** Marketplace : design payant (quantité 1) ou réservation (places numérotées `seats`, sinon `quantity`). */
  | { kind: "marketplace"; productId: number; quantity: number; seats?: string[] }
  /** Mise en avant d’un produit Marketplace par son créateur (même barème que les offres). */
  | { kind: "marketplace_sponsorship"; productId: number; days: number }
  /** Remboursement d’une dépense partagée (compte en ariary) : versé sur le portefeuille du bénéficiaire. */
  | { kind: "expense_settlement"; accountId: number; toUserId: number; amount: number };

/** Billetterie d’événement : prix fixé par l’organisateur (bornes), places par commande. */
export const EVENT_TICKET_MIN_PRICE = 1_000;
export const EVENT_TICKET_MAX_PRICE = 2_000_000;
export const EVENT_TICKET_MAX_PER_ORDER = 10;
/** Montant maximal d’un paiement Mobile Money. */
export const PAYMENT_MAX_AMOUNT = 2_500_000;

export const PAYMENT_STATUSES = ["pending", "succeeded", "expired", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export function isSponsorshipDayOption(days: number) {
  return (SPONSORSHIP_DAY_OPTIONS as readonly number[]).includes(days);
}

/** Durée de mise en avant achetée (le forfait accueil vaut toujours 7 jours). */
export function sponsorshipDays(product: Extract<PaymentProduct, { kind: "job_sponsorship" | "announcement_sponsorship" }>) {
  return product.kind === "job_sponsorship" && product.placement === "home" ? HOME_SPONSORSHIP_DAYS : product.days;
}

/**
 * Montant en ariary d’un produit du barème ; `null` s’il n’y figure pas. Un billet d’événement
 * dépend du prix fixé par l’organisateur : il est chiffré par le serveur (`null` ici).
 */
export function paymentAmount(product: PaymentProduct): number | null {
  switch (product.kind) {
    case "event_ticket":
    case "marketplace":
    case "expense_settlement":
      return null;
    case "badge":
      return (BADGE_TYPES as readonly string[]).includes(product.badgeType) ? BADGE_PRICES[product.badgeType] : null;
    case "anonymous_publication":
      return ANONYMOUS_PUBLICATION_PRICE;
    case "job_sponsorship":
      if (product.placement === "home") return HOME_SPONSORSHIP_PRICE;
      return isSponsorshipDayOption(product.days) ? product.days * SPONSORSHIP_DAY_PRICE : null;
    case "announcement_sponsorship":
    case "marketplace_sponsorship":
      return isSponsorshipDayOption(product.days) ? product.days * SPONSORSHIP_DAY_PRICE : null;
  }
}

const dayLabel = (days: number) => `${days} jour${days > 1 ? "s" : ""}`;

/** Libellé court du produit (récapitulatif, historique, description envoyée à Papi). */
export function paymentProductLabel(product: PaymentProduct) {
  switch (product.kind) {
    case "badge":
      return `Badge « ${BADGE_LABELS[product.badgeType]} » · 1 an`;
    case "anonymous_publication":
      return "Publication anonyme d’une offre";
    case "job_sponsorship":
      return product.placement === "home" ? `Mise en avant en page d’accueil · ${dayLabel(HOME_SPONSORSHIP_DAYS)}` : `Mise en avant dans les offres · ${dayLabel(product.days)}`;
    case "announcement_sponsorship":
      return `Mise en avant de l’annonce · ${dayLabel(product.days)}`;
    case "marketplace_sponsorship":
      return `Mise en avant Marketplace · ${dayLabel(product.days)}`;
    case "event_ticket":
      return `${product.quantity > 1 ? "Billets" : "Billet"} d’événement · ${product.quantity} place${product.quantity > 1 ? "s" : ""}`;
    case "expense_settlement":
      return `Remboursement de dépenses partagées · ${product.amount.toLocaleString("fr-FR")} Ar`;
    case "marketplace": {
      const seats = product.seats?.length ?? 0;
      if (seats) return `Réservation · ${seats === 1 ? `place ${product.seats![0]}` : `places ${product.seats!.join(", ")}`}`;
      return product.quantity > 1 ? `Réservation · ${product.quantity} places` : "Achat Marketplace";
    }
  }
}

export function purposeOf(product: PaymentProduct): PaymentPurpose {
  return product.kind;
}
