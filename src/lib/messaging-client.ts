import type { MessagingClientEvent, MessagingServerEvent } from "@shared/messaging";

/**
 * Client de la socket de messagerie : une seule connexion par onglet, reconnexion progressive,
 * abonnements multiples (fournisseur, pages). Une session refusée (4401) n’est pas relancée.
 */

export type ConversationItem = any;
export type ConversationDetail = any;
export type ChatMessage = any;
export type Person = any;

type Listener = (event: MessagingServerEvent) => void;
const listeners = new Set<Listener>();
let socket: WebSocket | null = null;

export function startMessagingSocket() {
  // Version de démonstration : pas de serveur, donc aucune connexion.
}

export function stopMessagingSocket() {
  socket?.close();
  socket = null;
}

export function subscribeMessaging(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function sendMessagingEvent(event: MessagingClientEvent) {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(event));
}

// ---------------------------------------------------------------------------
// Mise en forme
// ---------------------------------------------------------------------------

const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const messageTime = (value: Date | string) => timeFormat.format(new Date(value));

/** Heure du jour, « Hier », jour de la semaine, puis date courte (liste des discussions). */
export function listTime(value: Date | string, now = new Date()) {
  const date = new Date(value);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days <= 0) return timeFormat.format(date);
  if (days === 1) return "Hier";
  if (days < 7) return new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(date);
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit" }).format(date);
}

/** Séparateur de jour dans une discussion. */
export function dayLabel(value: Date | string, now = new Date()) {
  const date = new Date(value);
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days === 0) return "Aujourd’hui";
  if (days === 1) return "Hier";
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) }).format(date);
}

export const sameDay = (left: Date | string, right: Date | string) => startOfDay(new Date(left)) === startOfDay(new Date(right));

export function initialsOf(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "·";
}

/** Aperçu d’un dernier message (liste, notifications). */
export function previewText(message: { kind: string; body: string; attachmentName?: string | null; deleted?: boolean } | null | undefined) {
  if (!message) return "Aucun message";
  if (message.deleted) return "Message supprimé";
  if (message.kind === "file") return message.body ? `📎 ${message.body}` : `📎 ${message.attachmentName || "Fichier"}`;
  return message.body.replace(/\s+/g, " ").trim() || "Message";
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Lecture impossible"));
    reader.readAsDataURL(file);
  });
}
