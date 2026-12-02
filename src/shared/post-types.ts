export const POST_TYPES = ["job", "internship", "event", "training", "service", "other"] as const;

export type PostType = (typeof POST_TYPES)[number];

export const POST_TYPE_LABELS: Record<PostType, string> = {
  job: "Emploi",
  internship: "Stage",
  event: "Événement",
  training: "Formation",
  service: "Service",
  other: "Autre",
};

/**
 * Types proposés au candidat qui publie une annonce ("/creer", méga-menu En-tête, filtres "/annonces").
 * On réutilise des valeurs `PostType` existantes avec des libellés dédiés aux annonces.
 */
export const ANNOUNCEMENT_TYPES = [
  { value: "job", label: "Recherche d’emploi" },
  { value: "other", label: "Disponibilité" },
  { value: "service", label: "Service" },
] as const satisfies readonly { value: PostType; label: string }[];

const ANNOUNCEMENT_TYPE_LABEL_BY_VALUE: Partial<Record<PostType, string>> = Object.fromEntries(
  ANNOUNCEMENT_TYPES.map(entry => [entry.value, entry.label]),
);

/** Libellé d'un type d'annonce, avec repli sur le libellé générique de publication. */
export function announcementTypeLabel(postType: PostType): string {
  return ANNOUNCEMENT_TYPE_LABEL_BY_VALUE[postType] ?? POST_TYPE_LABELS[postType];
}

export const POST_TYPE_TITLE_LABELS: Record<PostType, string> = {
  job: "Intitulé du poste",
  internship: "Intitulé du stage",
  event: "Nom de l’événement",
  training: "Nom de la formation",
  service: "Nom du service",
  other: "Intitulé de l’opportunité",
};

export const POST_TYPE_ACTION_LABELS: Record<PostType, string> = {
  job: "Postuler",
  internship: "Postuler",
  event: "S’inscrire",
  training: "Découvrir la formation",
  service: "Demander un devis",
  other: "Découvrir",
};

export function acceptsApplications(postType: PostType) {
  return postType === "job" || postType === "internship";
}

export function usesEmploymentFields(postType: PostType) {
  return postType === "job";
}

export function usesDateAndDuration(postType: PostType) {
  return postType === "event" || postType === "training" || postType === "internship";
}
