/**
 * Méthode Delphi dans un groupe : un panel répond anonymement à des questions chiffrées (échelle
 * ou estimation) en plusieurs tours. À la fin de chaque tour, l’animateur publie la synthèse —
 * médiane, quartiles, commentaires anonymes — et chacun peut réviser sa réponse au tour suivant,
 * jusqu’au consensus (écart interquartile resserré).
 */

/** `scale` : échelle de Likert (1 à 5, 0 à 10…) ; `estimate` : valeur chiffrée avec unité. */
export const DELPHI_QUESTION_KINDS = ["scale", "estimate"] as const;
export type DelphiQuestionKind = (typeof DELPHI_QUESTION_KINDS)[number];
export const DELPHI_QUESTION_KIND_LABELS: Record<DelphiQuestionKind, string> = { scale: "Échelle", estimate: "Estimation chiffrée" };

/** `collecting` : le tour en cours reçoit les réponses ; `review` : synthèse publiée ; `closed` : étude terminée. */
export const DELPHI_STATUSES = ["collecting", "review", "closed"] as const;
export type DelphiStatus = (typeof DELPHI_STATUSES)[number];
export const DELPHI_STATUS_LABELS: Record<DelphiStatus, string> = { collecting: "Tour en cours", review: "Synthèse du tour", closed: "Étude terminée" };

export const DELPHI_TITLE_MIN = 3;
export const DELPHI_TITLE_MAX = 140;
export const DELPHI_DESCRIPTION_MAX = 2000;
export const DELPHI_PROMPT_MAX = 300;
export const DELPHI_UNIT_MAX = 24;
export const DELPHI_SCALE_LABEL_MAX = 60;
export const DELPHI_COMMENT_MAX = 1000;
export const DELPHI_MAX_QUESTIONS = 20;
export const DELPHI_MAX_ROUNDS = 10;
export const DELPHI_VALUE_LIMIT = 1_000_000_000;
/** Une échelle compte de 2 à 10 crans d’écart (1 à 5, 0 à 10…). */
export const DELPHI_SCALE_MAX_SPAN = 10;
/** Seuil de consensus : écart interquartile ≤ ce pourcentage de l’étendue de la question. */
export const DELPHI_DEFAULT_THRESHOLD = 20;
export const DELPHI_THRESHOLD_MIN = 5;
export const DELPHI_THRESHOLD_MAX = 50;
/** En dessous de 3 réponses, la dispersion ne dit rien d’un consensus. */
export const DELPHI_CONSENSUS_MIN_RESPONSES = 3;

export type DelphiQuestionBounds = { kind: DelphiQuestionKind; minValue: number; maxValue: number };

/** Bornes cohérentes : entières, min < max, échelle de 2 à 10 crans. Renvoie le message d’erreur ou `null`. */
export function delphiBoundsError(question: DelphiQuestionBounds): string | null {
  const { minValue, maxValue } = question;
  if (!Number.isInteger(minValue) || !Number.isInteger(maxValue)) return "Les bornes doivent être des nombres entiers.";
  if (Math.abs(minValue) > DELPHI_VALUE_LIMIT || Math.abs(maxValue) > DELPHI_VALUE_LIMIT) return "Bornes trop grandes.";
  if (minValue >= maxValue) return "La borne haute doit dépasser la borne basse.";
  if (question.kind === "scale" && maxValue - minValue > DELPHI_SCALE_MAX_SPAN) return `Une échelle compte au plus ${DELPHI_SCALE_MAX_SPAN + 1} crans.`;
  return null;
}

/** Une réponse est un entier compris dans les bornes de la question. */
export function isValidDelphiValue(question: Pick<DelphiQuestionBounds, "minValue" | "maxValue">, value: number) {
  return Number.isInteger(value) && value >= question.minValue && value <= question.maxValue;
}

/** Quantile à interpolation linéaire (méthode usuelle des tableurs, QUARTILE.INCLURE) sur des valeurs triées. */
export function quantile(sorted: readonly number[], p: number) {
  if (!sorted.length) return Number.NaN;
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

export type DelphiStats = {
  count: number;
  median: number;
  q1: number;
  q3: number;
  iqr: number;
  mean: number;
  min: number;
  max: number;
  /** Écart interquartile rapporté à l’étendue de la question, en %. */
  spreadPercent: number;
  consensus: boolean;
};

/** Synthèse d’un tour pour une question ; `null` sans aucune réponse. */
export function delphiStats(values: readonly number[], question: Pick<DelphiQuestionBounds, "minValue" | "maxValue">, thresholdPercent = DELPHI_DEFAULT_THRESHOLD): DelphiStats | null {
  if (!values.length) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const range = Math.max(1, question.maxValue - question.minValue);
  const spreadPercent = (iqr / range) * 100;
  return {
    count: sorted.length,
    median: quantile(sorted, 0.5),
    q1,
    q3,
    iqr,
    mean: sorted.reduce((sum, value) => sum + value, 0) / sorted.length,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    spreadPercent,
    consensus: sorted.length >= DELPHI_CONSENSUS_MIN_RESPONSES && spreadPercent <= thresholdPercent,
  };
}

/**
 * La synthèse d’un tour n’est visible qu’une fois le tour clos : un tour passé, ou le tour courant
 * en synthèse ou après la fin de l’étude. Pendant la collecte, personne ne voit les réponses des autres.
 */
export function delphiRoundPublished(study: { status: DelphiStatus; currentRound: number }, round: number) {
  if (round < 1 || round > study.currentRound) return false;
  return round < study.currentRound || study.status !== "collecting";
}

/** Nombre au format français, une décimale au plus : 3,5 · 12 000. */
export function formatDelphiNumber(value: number) {
  return value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}
