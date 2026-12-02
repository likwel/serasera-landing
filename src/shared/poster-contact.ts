import { DEFAULT_JOB_REQUIRED_DOCUMENTS, JOB_REQUIRED_DOCUMENT_KINDS, type JobRequiredDocumentKind } from "./application-files";
import type { PostType } from "./post-types";

/**
 * Mention de contact des cartes-affiches (tous les modèles), en ligne d’information sous
 * « Date limite » : la consigne en libellé (« Envoyez votre CV et LM »), l’adresse e-mail
 * en valeur, comme la date sous « Date limite ».
 * Elle n’existe que si l’e-mail est visible : le serveur le vide déjà pour une
 * offre anonyme ou un e-mail masqué (voir server/db.ts, showContactEmail).
 */
export type PosterContact = {
  /** Consigne, en libellé de la ligne : « Envoyez votre CV et LM ». */
  label: string;
  email: string;
};

/** Abréviations des pièces, au format affiche (« CV », « LM » pour lettre de motivation…). */
const DOCUMENT_SHORT_NAMES: Record<JobRequiredDocumentKind, string> = {
  cv: "CV",
  cover_letter: "LM",
  cin: "CIN",
  diploma: "diplômes",
  certificate: "certificats",
  attestation: "attestations",
  other: "pièces demandées",
};

/** « votre CV et LM », « votre CV, LM et diplômes », dans l’ordre du formulaire. */
export function requiredDocumentsPhrase(documents: readonly JobRequiredDocumentKind[] | null | undefined) {
  const selected = JOB_REQUIRED_DOCUMENT_KINDS.filter(kind => (documents?.length ? documents : DEFAULT_JOB_REQUIRED_DOCUMENTS).includes(kind));
  const names = (selected.length ? selected : DEFAULT_JOB_REQUIRED_DOCUMENTS).map(kind => DOCUMENT_SHORT_NAMES[kind]);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
  // « votre » devant une pièce au singulier (CV, LM, CIN), « vos » devant un pluriel (diplômes…).
  return `${["CV", "LM", "CIN"].includes(names[0]) ? "votre" : "vos"} ${list}`;
}

export function posterContact(post: {
  postType: PostType;
  contactEmail?: string | null;
  requiredDocuments?: readonly JobRequiredDocumentKind[] | null;
  priceUnit?: string | null;
}): PosterContact | null {
  const email = post.contactEmail?.trim();
  if (!email) return null;

  let label = post.postType === "job" || post.postType === "internship"
    ? `Envoyez ${requiredDocumentsPhrase(post.requiredDocuments)}`
    : post.postType === "event"
      ? "Inscrivez-vous par e-mail"
      : post.postType === "training"
        ? "Envoyez votre demande d’inscription"
        : post.postType === "service" && (post.priceUnit ?? "quote") === "quote"
          ? "Envoyez votre demande de devis"
          : "Envoyez votre demande";
  label += ` à `;
  return { label, email };
}
