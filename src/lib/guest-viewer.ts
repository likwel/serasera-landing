const GUEST_VIEWER_STORAGE_KEY = "serasera:guest-viewer-id";

function createUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, character => {
    const random = Math.floor(Math.random() * 16);
    const value = character === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

/** Identifiant aléatoire local, utilisé uniquement pour dédupliquer les vues visiteur. */
export function getGuestViewerId() {
  if (typeof window === "undefined") return null;
  try {
    const existing = window.localStorage.getItem(GUEST_VIEWER_STORAGE_KEY);
    if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) return existing;
    const visitorId = createUuid();
    window.localStorage.setItem(GUEST_VIEWER_STORAGE_KEY, visitorId);
    return visitorId;
  } catch {
    return createUuid();
  }
}
