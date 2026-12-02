/**
 * Le chemin /manus-storage est réservé et redirigé par l’hébergement en production.
 * Les médias applicatifs passent par /media, servi directement par Serasera.
 * Cette conversion maintient la compatibilité avec les URLs déjà enregistrées.
 */
export function mediaUrl(value: string | null | undefined): string {
  if (!value) return "";
  const legacyPrefix = "/manus-storage/";
  return value.startsWith(legacyPrefix) ? `/media/${value.slice(legacyPrefix.length)}` : value;
}
