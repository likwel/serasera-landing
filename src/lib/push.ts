/**
 * Notifications push du navigateur pour la messagerie : enregistrement du service worker,
 * autorisation, abonnement (clé VAPID publique du serveur) et désabonnement.
 */

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

function keyBytes(base64: string) {
  const padded = `${base64}${"=".repeat((4 - (base64.length % 4)) % 4)}`.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  return Uint8Array.from(raw, char => char.charCodeAt(0));
}

async function registration() {
  return navigator.serviceWorker.register("/messaging-sw.js", { scope: "/" });
}

export async function currentPushSubscription() {
  if (!pushSupported()) return null;
  const existing = await navigator.serviceWorker.getRegistration("/");
  return existing ? existing.pushManager.getSubscription() : null;
}

/** Demande l’autorisation puis abonne cet appareil ; renvoie l’abonnement à transmettre au serveur. */
export async function subscribePush(publicKey: string) {
  if (!pushSupported()) throw new Error("Votre navigateur ne prend pas en charge les notifications push.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Les notifications sont bloquées pour ce site dans votre navigateur.");
  const worker = await registration();
  await navigator.serviceWorker.ready;
  const subscription = await worker.pushManager.getSubscription() ?? await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
  const json = subscription.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  return { endpoint: json.endpoint, keys: { p256dh: json.keys.p256dh, auth: json.keys.auth } };
}

export async function unsubscribePush() {
  const subscription = await currentPushSubscription();
  if (!subscription) return null;
  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  return endpoint;
}
