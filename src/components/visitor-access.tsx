import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordVisibilityInput } from "@/components/PasswordVisibilityInput";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { startLogin } from "@/const";
import { useGoogleOneTap } from "@/lib/google-one-tap";
import { acceptRegistrationTerms, hasAcceptedRegistrationTerms } from "@/lib/registration-terms";
import { trpc } from "@/lib/trpc";
import { AccentTitle, HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand, HeroOverlap } from "@/components/HeroBand";
import { CityOptions, PasswordStrength } from "@/components/auth-ux";
import { EMAIL_VALIDATION_MESSAGE, isValidEmailAddress } from "@/lib/email";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2, Check, Cookie, LockKeyhole, Loader2, Mail, MailCheck, MapPin, Megaphone, MessagesSquare, Sparkles, Store, UserPlus, UserRound, UsersRound, Wrench } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export type AuthDialogMode = "login" | "register" | "forgot" | "reset";

const COOKIE_CONSENT_KEY = "serasera_cookie_consent";
const WELCOME_DISMISS_KEY = "serasera_welcome_dismissed";
const WELCOME_DISMISSED_EVENT = "serasera-welcome-dismissed";
const GUEST_INVITE_DISMISS_KEY = "serasera_guest_invite_dismissed_at";
const GUEST_INVITE_DELAY_MS = 45_000;
const GUEST_INVITE_COOLDOWN_MS = 24 * 60 * 60 * 1_000;
const GUEST_INVITE_RETRY_MS = 15_000;
const WELCOME_LANGUAGE_KEY = "serasera_welcome_language";

type WelcomeLanguage = "fr" | "mg";

/**
 * Ce qu’on peut faire sur Serasera, une tuile par usage : `href` pour les pages ouvertes aux
 * visiteurs, sans `href` quand un compte est nécessaire (la tuile mène alors à l’inscription).
 */
const WELCOME_USES = [
  { id: "network", icon: UsersRound, href: "/" },
  { id: "offers", icon: BriefcaseBusiness, href: "/offres" },
  { id: "services", icon: Wrench, href: "/offres/services" },
  { id: "market", icon: Store, href: "/marketplace" },
  { id: "publish", icon: Megaphone, href: null },
  { id: "groups", icon: MessagesSquare, href: null },
] as const;

type WelcomeUseId = typeof WELCOME_USES[number]["id"];

/** Textes de la fenêtre de bienvenue : en français par défaut, en malagasy au choix du visiteur. */
const WELCOME_COPY: Record<WelcomeLanguage, { eyebrow: string; title: string; accent: string; description: string; question: string; uses: Record<WelcomeUseId, { title: string; text: string }>; accountRequired: string; register: string; explore: string; loginQuestion: string; login: string }> = {
  fr: {
    eyebrow: "Bienvenue sur Serasera",
    title: "Un réseau, plein de possibilités",
    accent: "plein de possibilités",
    description: "Réseau professionnel, services et opportunités à Madagascar.",
    question: "Que voulez-vous faire ?",
    uses: {
      network: { title: "Réseau pro", text: "Suivez les publications." },
      offers: { title: "Opportunités", text: "Emplois, stages, formations." },
      services: { title: "Services", text: "Trouvez un prestataire." },
      market: { title: "Marketplace", text: "Billets, places, visuels." },
      publish: { title: "Publier", text: "Offre, service ou annonce." },
      groups: { title: "Groupes", text: "Sondages, dépenses partagées." },
    },
    accountRequired: "compte requis",
    register: "Créer mon compte",
    explore: "Explorer sans compte",
    loginQuestion: "Déjà inscrit ?",
    login: "Se connecter",
  },
  mg: {
    eyebrow: "Tongasoa eto amin’ny Serasera",
    title: "Sehatra natao ho an’ny rehetra.",
    accent: "ho an’ny rehetra.",
    description: "Tambajotra matihanina, serivisy ary tolotra eto Madagasikara.",
    question: "Inona no tianao hatao?",
    uses: {
      network: { title: "Tambajotra", text: "Araho ny zava-baovao." },
      offers: { title: "Tolotra", text: "Asa, fanazarana, fiofanana." },
      services: { title: "Serivisy", text: "Mitadiava mpanome tolotra." },
      market: { title: "Marketplace", text: "Tapakila, toerana, sary." },
      publish: { title: "Hamoaka", text: "Tolotra, serivisy, filazana." },
      groups: { title: "Vondrona", text: "Fitsapan-kevitra, fandaniana." },
    },
    accountRequired: "mila kaonty",
    register: "Hamorona kaonty",
    explore: "Hijery aloha",
    loginQuestion: "Efa manana kaonty ?",
    login: "Hiditra",
  },
};

function GoogleMark({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path fill="#4285F4" d="M21.8 12.23c0-.71-.06-1.23-.2-1.78H12v3.56h5.64c-.11.88-.7 2.2-2.01 3.09l-.02.12 2.92 2.22.2.02c1.83-1.65 3.07-4.08 3.07-7.23Z" />
    <path fill="#34A853" d="M12 21.95c2.76 0 5.08-.89 6.77-2.43l-3.22-2.36c-.86.58-2.02.98-3.55.98-2.7 0-4.99-1.76-5.81-4.19l-.12.01-3.04 2.3-.04.11A10.18 10.18 0 0 0 12 21.95Z" />
    <path fill="#FBBC05" d="M6.19 13.95A6.01 6.01 0 0 1 5.86 12c0-.68.12-1.34.32-1.95l-.01-.13-3.08-2.34-.1.05A9.72 9.72 0 0 0 1.95 12c0 1.57.38 3.06 1.04 4.37l3.2-2.42Z" />
    <path fill="#EA4335" d="M12 5.86c1.93 0 3.24.82 3.98 1.5l2.9-2.77C17.07 2.93 14.76 1.95 12 1.95a10.18 10.18 0 0 0-9.01 5.68l3.2 2.42C7.02 7.62 9.3 5.86 12 5.86Z" />
  </svg>;
}

function getStorageValue(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setStorageValue(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // La préférence reste fonctionnelle pour la session même si le navigateur bloque le stockage local.
  }
}

function getSessionValue(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function setSessionValue(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Le modal reste refermable même si le navigateur bloque le stockage de session.
  }
}

type StoredPasswordCredential = { id: string; password?: string | null; name?: string | null };

function credentialApiAvailable() {
  return typeof window !== "undefined" && "credentials" in navigator && "PasswordCredential" in window;
}

/**
 * Récupère un identifiant déjà enregistré (adresse e-mail + mot de passe) dès
 * l'ouverture du modal. `mediation: "silent"` : aucune fenêtre ni invite du
 * navigateur, la suggestion n'apparaît que dans le bouton de connexion.
 */
async function requestStoredCredential(): Promise<StoredPasswordCredential | null> {
  if (!credentialApiAvailable()) return null;
  try {
    const credential = await navigator.credentials.get({ password: true, mediation: "silent" } as CredentialRequestOptions);
    if (!credential || credential.type !== "password") return null;
    const stored = credential as unknown as StoredPasswordCredential;
    return stored.id ? stored : null;
  } catch {
    return null;
  }
}

/** Mémorise l'identifiant après une connexion réussie pour qu'il soit reproposé ensuite. */
async function persistCredential(email: string, password: string, name?: string | null) {
  if (!credentialApiAvailable() || !email || !password) return;
  try {
    const PasswordCredentialCtor = (window as unknown as {
      PasswordCredential: new (data: Record<string, unknown>) => Credential;
    }).PasswordCredential;
    await navigator.credentials.store(new PasswordCredentialCtor({ id: email, password, name: name || email }));
  } catch {
    // Le navigateur peut refuser (navigation privée, politique) : la connexion reste valide.
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (getStorageValue(COOKIE_CONSENT_KEY)) return;
    if (getSessionValue(WELCOME_DISMISS_KEY)) {
      setVisible(true);
      return;
    }
    const showAfterWelcome = () => setVisible(true);
    window.addEventListener(WELCOME_DISMISSED_EVENT, showAfterWelcome);
    return () => window.removeEventListener(WELCOME_DISMISSED_EVENT, showAfterWelcome);
  }, []);

  const saveChoice = (choice: "accepted" | "refused") => {
    setStorageValue(COOKIE_CONSENT_KEY, choice);
    // Sortie en glissé avant de retirer la carte.
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 280);
  };

  if (!visible) return null;

  return (
    <section data-testid="cookie-consent-banner" aria-label="Préférences cookies" className={cn("cookie-pop fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[80] mx-auto max-w-[440px] rounded-[20px] border border-border bg-card p-4 text-card-foreground shadow-[0_24px_60px_-28px_rgb(2_6_23_/_0.5)] transition-[opacity,transform] duration-300 sm:p-5 lg:bottom-6 lg:left-6 lg:right-auto lg:mx-0 lg:w-[420px]", leaving && "translate-y-6 opacity-0")}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400"><Cookie className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-extrabold tracking-[-.02em] text-foreground"><AccentTitle text="Vos préférences de navigation" /></p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Serasera utilise des cookies essentiels à son fonctionnement. Vous pouvez accepter ou refuser les cookies non essentiels ; vos préférences restent enregistrées sur cet appareil.</p>
          <a href="/conditions-generales" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary underline-offset-4 hover:underline">Conditions générales et confidentialité<ArrowUpRight className="size-3.5" /></a>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={() => saveChoice("refused")} className="h-10 rounded-xl font-bold">Refuser</Button>
        <Button type="button" onClick={() => saveChoice("accepted")} className="h-10 rounded-xl font-bold">Accepter</Button>
      </div>
    </section>
  );
}

/** Titre (partie en accent italique) et texte du bandeau pour chaque parcours d’accès. */
const AUTH_COPY: Record<AuthDialogMode, { title: string; accent?: string; description: string }> = {
  login: { title: "Bon retour sur Serasera", accent: "Serasera", description: "Connectez-vous pour retrouver vos opportunités, vos messages et votre réseau." },
  register: { title: "Créez votre compte", description: "Candidat ou recruteur : rejoignez le réseau en quelques secondes." },
  forgot: { title: "Mot de passe oublié", accent: "oublié", description: "Recevez un lien sécurisé pour choisir un nouveau mot de passe." },
  reset: { title: "Nouveau mot de passe", description: "Choisissez un mot de passe d’au moins 8 caractères." },
};

/** Onglet du sélecteur Connexion / Inscription (pastille glissante, comme sur l’accueil). */
const AUTH_TAB = "relative z-10 h-full rounded-full px-3 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground data-[state=active]:!bg-transparent data-[state=active]:!text-primary data-[state=active]:!shadow-none dark:data-[state=active]:!border-transparent";

export function AuthDialog({ open, onOpenChange, initialMode = "login" }: { open: boolean; onOpenChange: (open: boolean) => void; initialMode?: AuthDialogMode }) {
  const [mode, setMode] = useState<AuthDialogMode>(initialMode);
  const [termsAccepted, setTermsAccepted] = useState(() => hasAcceptedRegistrationTerms());
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [detectedEmail, setDetectedEmail] = useState<string | null>(null);
  const loginFormRef = useRef<HTMLFormElement>(null);
  // Erreur affichée dans la fenêtre, confirmation animée, lien envoyé, mot de passe saisi (jauge).
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [emailHints, setEmailHints] = useState<Record<string, string | null>>({});
  const finePointer = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: fine)").matches);
  const checkEmail = (field: string) => (event: React.FocusEvent<HTMLInputElement>) => {
    const value = event.target.value.trim();
    setEmailHints(current => ({ ...current, [field]: value && !isValidEmailAddress(value) ? EMAIL_VALIDATION_MESSAGE : null }));
  };
  const utils = trpc.useUtils();
  const login = trpc.auth.emailLogin.useMutation();
  const register = trpc.auth.emailRegister.useMutation();
  const requestPasswordReset = trpc.auth.requestPasswordReset.useMutation();
  const resetPassword = trpc.auth.resetPassword.useMutation();

  useEffect(() => {
    if (!open) return;
    const tokenFromUrl = new URLSearchParams(window.location.search).get("resetPassword");
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setMode("reset");
      return;
    }
    const accepted = hasAcceptedRegistrationTerms();
    setTermsAccepted(accepted);
    setMode(initialMode);
  }, [initialMode, open]);

  useEffect(() => { setFormError(null); setNewPassword(""); setEmailHints({}); if (mode !== "forgot") setSentTo(null); }, [mode, open]);
  useEffect(() => { if (open) setSuccess(null); }, [open]);

  // À l'ouverture (connexion ou inscription), détecte un identifiant enregistré
  // dans le navigateur : l'adresse est suggérée dans les boutons, et le
  // formulaire de connexion est pré-rempli pour continuer directement.
  useEffect(() => {
    if (!open || (mode !== "login" && mode !== "register")) {
      setDetectedEmail(null);
      return;
    }
    let cancelled = false;
    void requestStoredCredential().then(credential => {
      if (cancelled || !credential) return;
      const form = loginFormRef.current;
      const emailField = form?.elements.namedItem("email");
      const passwordField = form?.elements.namedItem("password");
      if (emailField instanceof HTMLInputElement) emailField.value = credential.id;
      if (passwordField instanceof HTMLInputElement && credential.password) passwordField.value = credential.password;
      setDetectedEmail(credential.id);
    });
    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  const completeAuthentication = async (name: string | null | undefined) => {
    // Confirmation animée dans la fenêtre avant de la refermer.
    setFormError(null);
    setSuccess(name ? `Bienvenue, ${name.trim().split(/\s+/)[0]} !` : "Vous êtes connecté.");
    await new Promise(resolve => window.setTimeout(resolve, 800));
    await Promise.all([utils.auth.me.invalidate(), utils.profile.mine.invalidate()]);
    toast.success(name ? `Bienvenue sur Serasera, ${name}.` : "Vous êtes maintenant connecté à Serasera.");
    onOpenChange(false);
  };

  // Suggestion automatique du compte Google (One Tap) dès l'ouverture du modal.
  useGoogleOneTap({
    enabled: open && (mode === "login" || mode === "register"),
    onSuccess: () => void completeAuthentication(undefined),
  });

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "");
    const password = String(values.get("password") ?? "");
    try {
      const result = await login.mutateAsync({ email, password });
      void persistCredential(email, password, result.user.name);
      await completeAuthentication(result.user.name);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "La connexion n’a pas pu être finalisée.");
    }
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!termsAccepted) {
      setFormError("Veuillez accepter les conditions de Serasera pour créer votre compte.");
      return;
    }
    const values = new FormData(event.currentTarget);
    try {
      const role = values.get("accountType") === "company" ? "company" : "candidate";
      const result = await register.mutateAsync({
        name: String(values.get("name") ?? ""),
        email: String(values.get("email") ?? ""),
        password: String(values.get("password") ?? ""),
        role,
        location: String(values.get("location") ?? ""),
        consent: termsAccepted,
      });
      await completeAuthentication(result.user.name);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "L’inscription n’a pas pu être finalisée.");
    }
  };

  const handleForgotPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "");
    try {
      await requestPasswordReset.mutateAsync({ email });
      setSentTo(email);
    } catch {
      setFormError("La demande n’a pas pu être envoyée. Réessayez dans quelques instants.");
    }
  };

  const handleResetPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") ?? "");
    const confirmation = String(values.get("confirmation") ?? "");
    if (password !== confirmation) {
      setFormError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    if (!resetToken) {
      setFormError("Le lien de réinitialisation est invalide ou a expiré.");
      return;
    }
    try {
      const result = await resetPassword.mutateAsync({ token: resetToken, password });
      window.history.replaceState({}, "", window.location.pathname);
      await completeAuthentication(result.user.name);
      toast.success("Votre mot de passe a été réinitialisé.");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Le lien de réinitialisation est invalide ou a expiré.");
    }
  };

  const copy = AUTH_COPY[mode];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="email-auth-dialog" className="dialog-close-light max-h-[min(760px,calc(100dvh-1.5rem))] gap-0 overflow-hidden rounded-[22px] border-border p-0 sm:max-w-[440px]">
        <div className="max-h-[min(760px,calc(100dvh-1.5rem))] overflow-y-auto overscroll-contain">
          <HeroBand eyebrow="Votre espace Serasera" className="pr-12 sm:pr-14">
            <DialogTitle className={HERO_TITLE_CLASS}><AccentTitle text={copy.title} accent={copy.accent} /></DialogTitle>
            <DialogDescription className={HERO_TEXT_CLASS}>{copy.description}</DialogDescription>
          </HeroBand>
          <HeroOverlap cardClassName="space-y-4 p-4 sm:p-5">
            {formError && <div role="alert" key={formError} className="auth-shake flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/[.06] px-3 py-2.5 text-sm font-semibold text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{formError}</div>}
            {mode === "forgot" && sentTo ? (
              <div className="space-y-4 py-2 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><MailCheck className="size-6" /></span>
                <div>
                  <p className="font-display text-xl font-extrabold tracking-[-.03em] text-foreground"><AccentTitle text="Vérifiez vos e-mails" /></p>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">Si <span className="font-bold text-foreground">{sentTo}</span> correspond à un compte, un lien de réinitialisation vient d’y être envoyé. Il reste valable <span className="font-numeric">60</span> minutes ; pensez aux indésirables.</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2"><Button type="button" variant="outline" onClick={() => setSentTo(null)} className="h-11 rounded-xl font-bold">Renvoyer</Button><Button type="button" onClick={() => setMode("login")} className="h-11 rounded-xl font-bold">Retour à la connexion</Button></div>
              </div>
            ) : mode === "forgot" ? (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">Saisissez votre adresse e-mail. Compte créé avec Google ? Ce lien vous permet aussi de définir un mot de passe.</p>
                <div className="space-y-2"><Label htmlFor="email-forgot">Adresse e-mail</Label><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email-forgot" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={320} autoFocus={finePointer} placeholder="vous@exemple.com" className="h-11 rounded-xl pl-10" /></div></div>
                <Button type="submit" disabled={requestPasswordReset.isPending} className="h-11 w-full rounded-xl font-bold">{requestPasswordReset.isPending ? <><Loader2 className="size-4 animate-spin" />Envoi…</> : "Envoyer le lien"}</Button>
                <Button type="button" variant="ghost" onClick={() => setMode("login")} className="h-10 w-full rounded-xl font-bold">Retour à la connexion</Button>
              </form>
            ) : mode === "reset" ? (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <p className="text-sm leading-6 text-muted-foreground">Le lien est à usage unique et expire dans une heure.</p>
                <div className="space-y-2"><Label htmlFor="password-reset">Nouveau mot de passe</Label><PasswordVisibilityInput id="password-reset" name="password" autoComplete="new-password" required minLength={8} maxLength={128} value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="Au moins 8 caractères" className="h-11 rounded-xl" /><PasswordStrength password={newPassword} /></div>
                <div className="space-y-2"><Label htmlFor="password-reset-confirmation">Confirmer le mot de passe</Label><PasswordVisibilityInput id="password-reset-confirmation" name="confirmation" autoComplete="new-password" required minLength={8} maxLength={128} placeholder="Répétez le mot de passe" className="h-11 rounded-xl" /></div>
                <Button type="submit" disabled={resetPassword.isPending} className="h-11 w-full rounded-xl font-bold">{resetPassword.isPending ? <><Loader2 className="size-4 animate-spin" />Réinitialisation…</> : "Réinitialiser le mot de passe"}</Button>
              </form>
            ) : <>
              <Tabs value={mode} onValueChange={value => setMode(value as AuthDialogMode)} className="gap-4">
                <TabsList aria-label="Choisir un parcours d’accès" className="relative grid h-10 w-full grid-cols-2 rounded-full bg-secondary p-1">
                  <span aria-hidden="true" className={cn("absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card shadow-sm ring-1 ring-border transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none", mode === "register" && "translate-x-full")} />
                  <TabsTrigger value="login" className={AUTH_TAB}><LockKeyhole className="size-4" />Connexion</TabsTrigger>
                  <TabsTrigger value="register" className={AUTH_TAB}><UserPlus className="size-4" />Inscription</TabsTrigger>
                </TabsList>
                <TabsContent value="login">
                  <form ref={loginFormRef} onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2"><Label htmlFor="email-login">Adresse e-mail</Label><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email-login" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={320} autoFocus={finePointer} onBlur={checkEmail("login")} aria-invalid={Boolean(emailHints.login)} placeholder="vous@exemple.com" className="h-11 rounded-xl pl-10" /></div>{emailHints.login && <p className="text-xs font-semibold text-destructive">{emailHints.login}</p>}</div>
                    <div className="space-y-2"><div className="flex items-baseline justify-between gap-3"><Label htmlFor="password-login">Mot de passe</Label><button type="button" onClick={() => setMode("forgot")} className="text-xs font-bold text-primary underline-offset-4 hover:underline">Mot de passe oublié ?</button></div><PasswordVisibilityInput id="password-login" name="password" autoComplete="current-password" required minLength={8} maxLength={128} placeholder="Au moins 8 caractères" className="h-11 rounded-xl" /></div>
                    <Button type="submit" disabled={login.isPending} className="h-11 w-full rounded-xl font-bold">{login.isPending ? <><Loader2 className="size-4 animate-spin" />Connexion…</> : "Se connecter"}</Button>
                  </form>
                </TabsContent>
                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2"><Label htmlFor="name-register">Nom complet</Label><Input id="name-register" name="name" autoComplete="name" required minLength={2} maxLength={160} autoFocus={finePointer} placeholder="Votre nom complet ou nom d’entreprise" className="h-11 rounded-xl" /></div>
                    <fieldset className="space-y-2" aria-describedby="account-type-help" aria-required="true">
                      <div className="flex items-baseline justify-between gap-3"><legend className="text-sm font-bold text-foreground">Type de compte</legend><span className="text-[11px] font-medium text-muted-foreground">Choisissez votre profil</span></div>
                      <p id="account-type-help" className="sr-only">Choisissez Candidat ou Recruteur. L’option cochée sera utilisée pour créer votre profil.</p>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="relative cursor-pointer">
                          <input type="radio" name="accountType" value="candidate" defaultChecked required className="peer sr-only" />
                          <span className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-3 pr-9 text-sm font-bold text-foreground transition-[border-color,background-color] duration-150 peer-checked:border-primary peer-checked:bg-primary/[.06] peer-focus-visible:ring-2 peer-focus-visible:ring-ring"><UserRound className="size-4 shrink-0 text-primary" />Candidat</span>
                          <span aria-hidden="true" className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full border border-border bg-background text-transparent transition-all duration-150 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"><Check className="size-3.5 stroke-[3]" /></span>
                        </label>
                        <label className="relative cursor-pointer">
                          <input type="radio" name="accountType" value="company" className="peer sr-only" />
                          <span className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-3 pr-9 text-sm font-bold text-foreground transition-[border-color,background-color] duration-150 peer-checked:border-primary peer-checked:bg-primary/[.06] peer-focus-visible:ring-2 peer-focus-visible:ring-ring"><Building2 className="size-4 shrink-0 text-primary" />Recruteur</span>
                          <span aria-hidden="true" className="absolute right-3 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full border border-border bg-background text-transparent transition-all duration-150 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"><Check className="size-3.5 stroke-[3]" /></span>
                        </label>
                      </div>
                    </fieldset>
                    <div className="space-y-2"><Label htmlFor="location-register">Localisation</Label><div className="relative"><MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="location-register" name="location" list="serasera-cities" autoComplete="address-level2" required minLength={2} maxLength={140} placeholder="Ville ou adresse" className="h-11 rounded-xl pl-10" /><CityOptions id="serasera-cities" /></div></div>
                    <div className="space-y-2"><Label htmlFor="email-register">Adresse e-mail</Label><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="email-register" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={320} onBlur={checkEmail("register")} aria-invalid={Boolean(emailHints.register)} placeholder="vous@exemple.com" className="h-11 rounded-xl pl-10" /></div>{emailHints.register && <p className="text-xs font-semibold text-destructive">{emailHints.register}</p>}</div>
                    <div className="space-y-2"><Label htmlFor="password-register">Mot de passe</Label><PasswordVisibilityInput id="password-register" name="password" autoComplete="new-password" required minLength={8} maxLength={128} value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="Au moins 8 caractères" className="h-11 rounded-xl" /><PasswordStrength password={newPassword} /></div>
                    <div data-testid="registration-terms-accepted" className="flex items-center gap-2.5"><Checkbox id="registration-terms" data-testid="registration-terms-checkbox" checked={termsAccepted} onCheckedChange={checked => { const accepted = checked === true; setTermsAccepted(accepted); if (accepted) acceptRegistrationTerms(); }} aria-label="Accepter les conditions de Serasera" aria-describedby="registration-terms-help" aria-required="true" className="size-4 shrink-0 rounded" /><Label htmlFor="registration-terms" id="registration-terms-help" className="block cursor-pointer text-xs leading-5 text-muted-foreground">J’accepte les <a href="/conditions" className="font-bold text-primary underline-offset-4 hover:underline">CGU</a> et la <a href="/politique-confidentialite" className="font-bold text-primary underline-offset-4 hover:underline">politique de confidentialité</a>.</Label></div>
                    <Button type="submit" disabled={register.isPending || !termsAccepted} className="h-11 w-full rounded-xl font-bold">{register.isPending ? <><Loader2 className="size-4 animate-spin" />Création du compte…</> : "Créer mon compte"}</Button>
                  </form>
                </TabsContent>
              </Tabs>
              <div className="relative text-center before:absolute before:inset-x-0 before:top-1/2 before:border-t before:border-border"><span className="relative bg-card px-3 text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">ou</span></div>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={startLogin}
                  title={detectedEmail ? `Continuer avec Google · ${detectedEmail}` : undefined}
                  className={`w-full rounded-xl border-border bg-card font-bold hover:bg-secondary/60 ${detectedEmail ? "flex h-auto flex-col gap-0.5 py-2" : "h-11"}`}
                >
                  <span className="flex items-center gap-2"><GoogleMark className="size-[18px]" />Continuer avec Google</span>
                  {detectedEmail && <span className="max-w-full truncate text-xs font-medium text-muted-foreground">{detectedEmail}</span>}
                </Button>
                <p className="px-2 text-center text-[11px] leading-4 text-muted-foreground">Google vous proposera les comptes déjà connectés dans votre navigateur. Avec la même adresse, Google et e-mail ouvrent le même compte.</p>
              </div>
            </>}
          </HeroOverlap>
        </div>
        {success && <div role="status" data-testid="auth-success" className="absolute inset-0 z-20 grid place-items-center bg-card px-6 text-center">
          <div>
            <span className="check-pop mx-auto grid size-14 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-7" strokeWidth={3} /></span>
            <p className="mt-5 font-display text-2xl font-extrabold tracking-[-.035em] text-foreground"><AccentTitle text={success} /></p>
            <p className="mt-1 text-sm text-muted-foreground">Ouverture de votre espace…</p>
          </div>
        </div>}
      </DialogContent>
    </Dialog>
  );
}

export function WelcomeDialog({ isAuthenticated, isAuthLoading, onSelectMode }: { isAuthenticated: boolean; isAuthLoading: boolean; onSelectMode: (mode: AuthDialogMode) => void }) {
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<WelcomeLanguage>(() => getStorageValue(WELCOME_LANGUAGE_KEY) === "mg" ? "mg" : "fr");
  const chooseLanguage = (next: WelcomeLanguage) => { setLanguage(next); setStorageValue(WELCOME_LANGUAGE_KEY, next); };

  const dismiss = () => {
    setSessionValue(WELCOME_DISMISS_KEY, "seen");
    setOpen(false);
    window.dispatchEvent(new Event(WELCOME_DISMISSED_EVENT));
  };

  const selectMode = (mode: AuthDialogMode) => {
    dismiss();
    onSelectMode(mode);
  };

  // Une tuile ouvre sa page ; celles qui demandent un compte mènent à l’inscription.
  const openUse = (href: string | null) => {
    if (!href) return selectMode("register");
    dismiss();
    setLocation(href);
  };

  useEffect(() => {
    if (isAuthLoading) {
      setOpen(false);
      return;
    }
    if (isAuthenticated) {
      setOpen(false);
      return;
    }
    if (!getSessionValue(WELCOME_DISMISS_KEY)) setOpen(true);
  }, [isAuthenticated, isAuthLoading]);

  if (isAuthenticated || isAuthLoading) return null;

  const copy = WELCOME_COPY[language];
  return (
    <Dialog open={open} onOpenChange={nextOpen => { if (nextOpen) setOpen(true); else dismiss(); }}>
      {/* Le focus va à la fenêtre elle-même : aucun bouton n’apparaît présélectionné à l’ouverture. */}
      <DialogContent data-testid="welcome-dialog" lang={language} overlayClassName="z-[70]" onOpenAutoFocus={event => { event.preventDefault(); (event.currentTarget as HTMLElement | null)?.focus(); }} className="dialog-close-light z-[70] max-h-[min(760px,calc(100dvh-1.5rem))] gap-0 overflow-y-auto overscroll-contain rounded-[22px] border-border p-0 sm:max-w-[440px]">
        <HeroBand className="pb-12 pr-12 sm:pb-12 sm:pr-14" eyebrow={<span className="flex items-center justify-between gap-2">
          <span>{copy.eyebrow}</span>
          <span role="group" aria-label="Langue · Fiteny" className="inline-flex shrink-0 rounded-full bg-white/15 p-0.5">
            {(["fr", "mg"] as const).map(option => <button key={option} type="button" aria-pressed={language === option} aria-label={option === "fr" ? "Français" : "Malagasy"} onClick={() => chooseLanguage(option)} className={cn("rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white", language === option ? "bg-white text-[var(--hero-from)]" : "text-white/80 hover:text-white")}>{option}</button>)}
          </span>
        </span>}>
          <DialogTitle className={HERO_TITLE_CLASS}><AccentTitle text={copy.title} accent={copy.accent} /></DialogTitle>
          <DialogDescription className={HERO_TEXT_CLASS}>{copy.description}</DialogDescription>
        </HeroBand>
        <HeroOverlap cardClassName="space-y-3 p-4">
          <p id="welcome-uses-title" className="text-sm font-extrabold text-foreground">{copy.question}</p>
          <ul aria-labelledby="welcome-uses-title" className="grid grid-cols-2 gap-2">
            {WELCOME_USES.map(({ id, icon: Icon, href }, index) => <li key={`${language}-${id}`} className="animate-rise flex" style={{ "--rise-index": index + 1 } as React.CSSProperties}>
              <button type="button" data-testid={`welcome-use-${id}`} onClick={() => openUse(href)} className="group/use flex w-full min-w-0 flex-col items-start gap-0.5 rounded-xl border border-border/80 bg-card px-2.5 py-2 text-left transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/[.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex w-full items-center gap-1.5">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform duration-150 group-hover/use:scale-110" />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-extrabold text-foreground">{copy.uses[id].title}</span>
                  {!href && <span className="shrink-0 text-muted-foreground" title={copy.accountRequired}><LockKeyhole aria-hidden="true" className="size-3" /><span className="sr-only">({copy.accountRequired})</span></span>}
                </span>
                <span className="text-[11px] leading-4 text-muted-foreground">{copy.uses[id].text}</span>
              </button>
            </li>)}
          </ul>
          <Button type="button" onClick={() => selectMode("register")} className="group h-12 w-full rounded-xl text-[15px] font-extrabold"><UserPlus className="size-4" />{copy.register}<ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" /></Button>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <button type="button" onClick={dismiss} className="py-1 font-bold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">{copy.explore}</button>
            <p className="text-muted-foreground">{copy.loginQuestion} <button type="button" onClick={() => selectMode("login")} className="py-1 font-extrabold text-primary underline-offset-4 hover:underline">{copy.login}</button></p>
          </div>
        </HeroOverlap>
      </DialogContent>
    </Dialog>
  );
}

export function GuestInviteDialog({ isAuthenticated, onSelectMode }: { isAuthenticated: boolean; onSelectMode: (mode: AuthDialogMode) => void }) {
  const invitationShown = useRef(false);
  const utils = trpc.useUtils();

  useEffect(() => {
    let timer: number | undefined;
    const scheduleLoginInvitation = () => {
      if (timer || invitationShown.current || isAuthenticated || !getSessionValue(WELCOME_DISMISS_KEY)) return;
      const dismissedAt = Number(getStorageValue(GUEST_INVITE_DISMISS_KEY) ?? 0);
      if (dismissedAt && Date.now() - dismissedAt < GUEST_INVITE_COOLDOWN_MS) return;
      const showInvitation = async () => {
        // Jamais par-dessus une fenêtre ouverte (connexion, candidature…) : on repasse plus tard.
        if (document.querySelector('[role="dialog"][data-state="open"]')) {
          timer = window.setTimeout(() => void showInvitation(), GUEST_INVITE_RETRY_MS);
          return;
        }
        invitationShown.current = true;
        setStorageValue(GUEST_INVITE_DISMISS_KEY, String(Date.now()));
        // Nombre d’offres actives, mis en valeur dans le style des chiffres italiques de l’application.
        const stats = await utils.network.stats.fetch().catch(() => null);
        toast.info("Une opportunité vous attend", {
          description: stats?.jobs ? <div className="text-xs text-muted-foreground"><span className="font-numeric text-[15px]">{stats.jobs.toLocaleString("fr-FR")}</span> offres actives vous attendent. Connectez-vous pour interagir avec le réseau et suivre celles qui vous intéressent.</div> : "Connectez-vous pour interagir avec le réseau et suivre les offres qui vous intéressent.",
          action: { label: "Se connecter", onClick: () => onSelectMode("login") },
          duration: 12_000,
          className: "guest-invite-toast",
          icon: <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground"><Sparkles className="size-4" /></span>,
        });
      };
      timer = window.setTimeout(() => void showInvitation(), GUEST_INVITE_DELAY_MS);
    };

    if (isAuthenticated) {
      return;
    }
    scheduleLoginInvitation();
    window.addEventListener(WELCOME_DISMISSED_EVENT, scheduleLoginInvitation);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener(WELCOME_DISMISSED_EVENT, scheduleLoginInvitation);
    };
  }, [isAuthenticated, onSelectMode, utils]);

  return null;
}
