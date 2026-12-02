export const APPLICATION_FILE_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type ApplicationFileMimeType = typeof APPLICATION_FILE_MIME_TYPES[number];

/** Pièces sélectionnables par le recruteur pour constituer un dossier de candidature. */
export const JOB_REQUIRED_DOCUMENT_KINDS = ["cv", "cover_letter", "cin", "diploma", "certificate", "attestation", "other"] as const;
export type JobRequiredDocumentKind = typeof JOB_REQUIRED_DOCUMENT_KINDS[number];
export const DEFAULT_JOB_REQUIRED_DOCUMENTS: readonly JobRequiredDocumentKind[] = ["cv"];

/** "attachment" est conservé pour les anciens dossiers déjà enregistrés. */
export type ApplicationDocumentKind = JobRequiredDocumentKind | "attachment";

export const APPLICATION_DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;
export const APPLICATION_DOCUMENT_MAX_ATTACHMENTS = 4;

export function isApplicationFileMimeType(value: string): value is ApplicationFileMimeType {
  return (APPLICATION_FILE_MIME_TYPES as readonly string[]).includes(value);
}

export function extensionForApplicationFile(mimeType: ApplicationFileMimeType) {
  return {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
  }[mimeType];
}

export function applicationDocumentLabel(kind: ApplicationDocumentKind) {
  return {
    cv: "CV",
    cover_letter: "Lettre de motivation",
    cin: "CIN / pièce d’identité",
    diploma: "Diplôme",
    certificate: "Certificat",
    attestation: "Attestation",
    other: "Autre document",
    attachment: "Pièce jointe",
  }[kind];
}
