import { useEffect, useRef } from "react";

/**
 * Connexion « One Tap » Google : le navigateur suggère automatiquement le compte
 * Google de l'utilisateur dès l'ouverture du modal de connexion. Au choix du
 * compte, Google fournit un jeton d'identité transmis à `/api/auth/google/one-tap`.
 *
 * Inactif tant que `VITE_GOOGLE_CLIENT_ID` n'est pas renseigné (aucune erreur).
 */

const GSI_SRC = "https://accounts.google.com/gsi/client";
const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ?? "";

type CredentialResponse = { credential?: string };

type GoogleIdentityApi = {
  accounts: {
    id: {
      initialize: (config: Record<string, unknown>) => void;
      prompt: (listener?: (notification: unknown) => void) => void;
      cancel: () => void;
    };
  };
};

// `window.google` est déjà typé pour Google Maps ailleurs : on lit l'API
// Identity via un accès local sans réaugmenter le type global.
function getGoogleIdentity(): GoogleIdentityApi | undefined {
  return (window as unknown as { google?: { accounts?: GoogleIdentityApi["accounts"] } }).google?.accounts?.id
    ? ((window as unknown as { google: GoogleIdentityApi }).google)
    : undefined;
}

let scriptPromise: Promise<GoogleIdentityApi | null> | null = null;

function loadGoogleIdentity(): Promise<GoogleIdentityApi | null> {
  if (typeof window === "undefined" || !CLIENT_ID) return Promise.resolve(null);
  const ready = getGoogleIdentity();
  if (ready) return Promise.resolve(ready);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<GoogleIdentityApi | null>(resolve => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", () => resolve(getGoogleIdentity() ?? null), { once: true });
    script.addEventListener("error", () => { scriptPromise = null; resolve(null); }, { once: true });
    if (!existing) document.head.appendChild(script);
  });
  return scriptPromise;
}

export function useGoogleOneTap({ enabled, onSuccess }: { enabled: boolean; onSuccess: () => void }) {
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    if (!enabled || !CLIENT_ID) return;
    let cancelled = false;

    void loadGoogleIdentity().then(google => {
      if (cancelled || !google) return;

      google.accounts.id.initialize({
        client_id: CLIENT_ID,
        auto_select: true,
        cancel_on_tap_outside: false,
        use_fedcm_for_prompt: true,
        callback: async (response: CredentialResponse) => {
          if (!response.credential) return;
          try {
            const result = await fetch("/api/auth/google/one-tap", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: JSON.stringify({ credential: response.credential }),
            });
            if (result.ok) onSuccessRef.current();
          } catch {
            // Silencieux : l'utilisateur garde le bouton « Continuer avec Google ».
          }
        },
      });
      google.accounts.id.prompt();
    });

    return () => {
      cancelled = true;
      getGoogleIdentity()?.accounts.id.cancel();
    };
  }, [enabled]);
}
