/**
 * Messagerie Serasera : discussions privées (deux personnes), canaux créés par les membres
 * (avec invitations) et canaux officiels « Serasera » (annonces et offres de la plateforme,
 * publiés par l’équipe, lus par tous les membres).
 */
export const CONVERSATION_KINDS = ["direct", "channel", "official"] as const;
export type ConversationKind = (typeof CONVERSATION_KINDS)[number];

export const CONVERSATION_ROLES = ["owner", "admin", "member"] as const;
export type ConversationRole = (typeof CONVERSATION_ROLES)[number];

export const MESSAGE_KINDS = ["text", "file", "system"] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];

export const MESSAGE_MAX_LENGTH = 4000;
/** Un message peut être modifié par son auteur pendant 24 heures. */
export const MESSAGE_EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;
/** Réactions rapides proposées sous un message. */
export const MESSAGE_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🎉", "🔥"] as const;
export const CHANNEL_TITLE_MAX = 80;
export const CHANNEL_DESCRIPTION_MAX = 280;
export const CHANNEL_MAX_MEMBERS = 200;
/** Taille maximale d’une pièce jointe (10 Mo). */
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

/** Types de fichiers acceptés en pièce jointe (images, PDF, bureautique, texte, archives). */
export const ATTACHMENT_TYPES: Record<string, string> = {
  "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "image/gif": ".gif",
  "application/pdf": ".pdf",
  "application/msword": ".doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-excel": ".xls", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.ms-powerpoint": ".ppt", "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
  "text/plain": ".txt", "text/csv": ".csv", "application/zip": ".zip",
};
export const ATTACHMENT_ACCEPT = Object.entries(ATTACHMENT_TYPES).flatMap(([type, extension]) => [type, extension]).join(",");

export const isImageAttachment = (mime: string | null | undefined) => Boolean(mime && /^image\/(png|jpeg|webp|gif)$/.test(mime));

/** Canaux officiels du serveur Serasera (créés automatiquement). */
export const OFFICIAL_CHANNELS = [
  { slug: "official:annonces", title: "Annonces Serasera", description: "Les nouveautés et annonces officielles de la plateforme Serasera." },
  { slug: "official:offres", title: "Offres & partenaires", description: "Offres spéciales, promotions et partenaires de Serasera : badges, mise en avant, services entreprises." },
  { slug: "official:astuces", title: "Astuces carrière", description: "Conseils pour réussir vos candidatures, vos recrutements et votre profil Serasera." },
] as const;

/** Événements poussés par le serveur sur la socket de messagerie. */
export type MessagingServerEvent =
  | { type: "connected"; userId: number }
  | { type: "message:new"; conversationId: number; messageId: number; senderUserId: number | null }
  | { type: "message:deleted"; conversationId: number; messageId: number }
  | { type: "message:updated"; conversationId: number; messageId: number }
  | { type: "conversation:updated"; conversationId: number }
  | { type: "read"; conversationId: number; userId: number; at: string }
  | { type: "typing"; conversationId: number; userId: number; name: string }
  | { type: "presence"; userId: number; online: boolean };

/** Messages envoyés par le client sur la socket. */
export type MessagingClientEvent = { type: "typing"; conversationId: number } | { type: "ping" };

export function formatFileSize(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
