/**
 * Page de paiement du prestataire ouverte à côté de Serasera : petite fenêtre centrée sur
 * ordinateur, nouvel onglet sur mobile (les navigateurs mobiles ignorent la taille demandée).
 *
 * La fenêtre est ouverte au clic, avant la création du paiement (sinon le navigateur la
 * bloquerait), puis dirigée vers la page de paiement. Au retour sur Serasera, elle prévient
 * l’onglet d’origine (BroadcastChannel, ou `localStorage` à défaut) et se ferme.
 */

export const PAYMENT_WINDOW_NAME = "serasera-paiement";
const CHANNEL_NAME = "serasera-payments";
const STORAGE_EVENT_KEY = "serasera_payment_returned";

type PaymentWindowEntry = { window: Window; url: string };
/** Fenêtres de paiement ouvertes depuis cet onglet, par référence. */
const openWindows = new Map<string, PaymentWindowEntry>();

function windowFeatures() {
  const width = 480;
  const height = Math.min(820, Math.max(560, window.screen?.availHeight ? window.screen.availHeight - 80 : 760));
  const left = Math.max(0, Math.round((window.screenX ?? 0) + ((window.outerWidth || width) - width) / 2));
  const top = Math.max(0, Math.round((window.screenY ?? 0) + ((window.outerHeight || height) - height) / 2));
  return `popup=yes,width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
}

const LOADING_PAGE = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Paiement sécurisé · Serasera</title>
<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#0A66C2;color:#fff}
.box{text-align:center;padding:24px}.spin{width:42px;height:42px;margin:0 auto 18px;border:4px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:s 1s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}p{margin:6px 0;opacity:.85;font-size:14px}strong{font-size:18px}</style></head>
<body><div class="box"><div class="spin"></div><strong>Ouverture du paiement sécurisé…</strong><p>Gardez cette fenêtre ouverte jusqu’à la confirmation.</p></div></body></html>`;

/** À appeler pendant le clic : ouvre la fenêtre (page d’attente). `null` si le navigateur la bloque. */
export function openPaymentWindow(): Window | null {
  try {
    const popup = window.open("", PAYMENT_WINDOW_NAME, windowFeatures());
    if (!popup) return null;
    try {
      popup.document.open();
      popup.document.write(LOADING_PAGE);
      popup.document.close();
    } catch {
      // Fenêtre déjà dirigée vers un autre site (paiement précédent) : elle sera simplement redirigée.
    }
    popup.focus();
    return popup;
  } catch {
    return null;
  }
}

/** Dirige la fenêtre ouverte vers la page de paiement et la rattache à sa référence. */
export function showPaymentInWindow(popup: Window, reference: string, url: string) {
  popup.location.href = url;
  openWindows.set(reference, { window: popup, url });
}

export function isPaymentWindowOpen(reference: string) {
  const entry = openWindows.get(reference);
  return Boolean(entry && !entry.window.closed);
}

/** Remet la fenêtre de paiement au premier plan, ou la rouvre (à appeler pendant un clic). */
export function focusPaymentWindow(reference: string, url: string) {
  const entry = openWindows.get(reference);
  if (entry && !entry.window.closed) {
    entry.window.focus();
    return true;
  }
  const popup = window.open(url, PAYMENT_WINDOW_NAME, windowFeatures());
  if (!popup) return false;
  openWindows.set(reference, { window: popup, url });
  popup.focus();
  return true;
}

export function closePaymentWindow(reference?: string, popup?: Window | null) {
  const target = popup ?? (reference ? openWindows.get(reference)?.window : undefined);
  try { if (target && !target.closed) target.close(); } catch { /* fenêtre déjà fermée */ }
  if (reference) openWindows.delete(reference);
}

/** Depuis la fenêtre de paiement revenue sur Serasera : prévient l’onglet d’origine. */
export function announcePaymentReturn(reference: string, status: string) {
  const message = { type: "payment-returned", reference, status, at: Date.now() };
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage(message);
    channel.close();
  } catch {
    try { window.localStorage.setItem(STORAGE_EVENT_KEY, JSON.stringify(message)); } catch { /* pas de stockage : l’onglet d’origine relit seul */ }
  }
}

/** Dans l’onglet d’origine : être prévenu du retour d’un paiement (fenêtre de paiement revenue). */
export function onPaymentReturn(callback: (reference: string, status: string) => void) {
  const handle = (data: unknown) => {
    const message = data as { type?: string; reference?: string; status?: string } | null;
    if (message?.type === "payment-returned" && typeof message.reference === "string") callback(message.reference, message.status ?? "");
  };
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = event => handle(event.data);
  } catch { channel = null; }
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_EVENT_KEY || !event.newValue) return;
    try { handle(JSON.parse(event.newValue)); } catch { /* message illisible */ }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    channel?.close();
    window.removeEventListener("storage", onStorage);
  };
}
