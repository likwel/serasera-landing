import { AccentTitle, HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand, HeroOverlap } from "@/components/HeroBand";
import type { CheckoutRequest } from "@/components/payments/PaymentCheckout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { closePaymentWindow, openPaymentWindow, showPaymentInWindow } from "@/lib/payment-window";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import {
  EVENT_TICKET_MAX_PER_ORDER, HOME_SPONSORSHIP_DAYS, HOME_SPONSORSHIP_PRICE, PAYMENT_METHOD_LABELS, PAYMENT_METHODS, PAYMENT_OPERATOR_LABELS, PAYMENT_OPERATOR_PREFIXES, SPONSORSHIP_DAY_OPTIONS, SPONSORSHIP_DAY_PRICE,
  isMobileMoneyMethod, normalizeMalagasyPhone, operatorForPhone, paymentAmount, paymentProductLabel, type PaymentMethod, type PaymentProduct,
} from "@shared/payments";
import { AlertCircle, Check, CreditCard, FlaskConical, Home, Loader2, LockKeyhole, Minus, Plus, Smartphone, Ticket } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLocation } from "wouter";

const PAYER_STORAGE_KEY = "serasera_payment_payer";
const METHOD_TONES: Record<PaymentMethod, string> = { MVOLA: "bg-[#ffcc00]", ORANGE_MONEY: "bg-[#ff7900]", AIRTEL_MONEY: "bg-[#e40000]", BRED: "bg-[#1a1f71]" };
/** Numéros de test de la sandbox Papi (paiement accepté). */
const SANDBOX_NUMBERS: Record<PaymentMethod, string> = { MVOLA: "034 12 300 01", ORANGE_MONEY: "032 12 300 01", AIRTEL_MONEY: "033 12 300 01", BRED: "4242 4242 4242 4242" };

function readStoredPayer(): { phone?: string; method?: PaymentMethod } {
  try {
    const stored = JSON.parse(window.localStorage.getItem(PAYER_STORAGE_KEY) || "{}") as { phone?: string; method?: PaymentMethod; operator?: PaymentMethod };
    return { phone: stored.phone, method: stored.method ?? stored.operator };
  } catch { return {}; }
}
function storePayer(value: { phone: string; method: PaymentMethod }) {
  try { window.localStorage.setItem(PAYER_STORAGE_KEY, JSON.stringify(value)); } catch { /* préférence facultative */ }
}

const TITLES: Record<PaymentProduct["kind"], { text: string; accent?: string }> = {
  badge: { text: "Activer votre badge" },
  anonymous_publication: { text: "Publier en anonyme" },
  job_sponsorship: { text: "Mettre en avant votre offre", accent: "votre offre" },
  announcement_sponsorship: { text: "Mettre en avant votre annonce", accent: "votre annonce" },
  event_ticket: { text: "Réserver vos places", accent: "vos places" },
  marketplace: { text: "Finaliser votre achat", accent: "votre achat" },
  marketplace_sponsorship: { text: "Mettre en avant votre produit", accent: "votre produit" },
  expense_settlement: { text: "Rembourser un membre", accent: "un membre" },
};

function Ariary({ amount, className }: { amount: number; className?: string }) {
  return <span className={cn("whitespace-nowrap", className)}><span className="font-numeric">{amount.toLocaleString("fr-FR")}</span> Ar</span>;
}

/**
 * Paiement via le prestataire actif (Papi : Mobile Money ou carte Visa ; FiveOne Pay : Mobile
 * Money) : choix de la formule (mise en avant), récapitulatif du montant fixé par le serveur, moyen
 * de paiement et numéro (exigé ou facultatif selon le prestataire). La page du prestataire
 * s’ouvre dans une fenêtre à part (onglet sur mobile) pendant que Serasera affiche le suivi du
 * paiement ; si le navigateur bloque la fenêtre, la page actuelle est redirigée.
 */
export default function PaymentCheckoutDialog({ request, open, onOpenChange }: { request: CheckoutRequest; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [product, setProduct] = useState<PaymentProduct>(request.product);
  const stored = typeof window === "undefined" ? {} : readStoredPayer();
  const [phone, setPhone] = useState(stored.phone ?? "");
  const [method, setMethod] = useState<PaymentMethod | null>(stored.method && (PAYMENT_METHODS as readonly string[]).includes(stored.method) ? stored.method : null);
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [, setLocation] = useLocation();
  const config = trpc.payments.config.useQuery(undefined, { staleTime: 5 * 60_000 });
  const quote = trpc.payments.quote.useQuery(product, { enabled: open, retry: false, staleTime: 30_000 });
  const checkout = trpc.payments.checkout.useMutation();

  useEffect(() => { setError(null); }, [product, method]);

  const methods = config.data?.methods ?? PAYMENT_METHODS.map(value => ({ method: value, active: true }));
  const providerLabel = config.data?.providerLabel ?? "Papi";
  const phoneRequired = config.data?.phoneRequired ?? false;
  const sandbox = config.data?.environment === "SANDBOX";
  const isActive = (value: PaymentMethod) => methods.find(item => item.method === value)?.active ?? false;
  const amount = quote.data?.amount ?? paymentAmount(product) ?? 0;
  const mobileMoney = method ? isMobileMoneyMethod(method) : true;
  const normalizedPhone = normalizeMalagasyPhone(phone);
  const phoneInvalid = Boolean(mobileMoney && phone.trim() && !normalizedPhone);
  const phoneMismatch = Boolean(method && isMobileMoneyMethod(method) && normalizedPhone && operatorForPhone(phone) !== method);
  const unavailable = config.data && !config.data.enabled;
  const phoneMissing = Boolean(phoneRequired && mobileMoney && !normalizedPhone);
  const canPay = Boolean(!unavailable && quote.data && method && isActive(method) && !phoneInvalid && !phoneMismatch && !phoneMissing && !checkout.isPending && !redirecting);
  const title = request.title ?? TITLES[product.kind];

  const changePhone = (value: string) => {
    setPhone(value);
    // Le préfixe désigne l’opérateur : il est choisi automatiquement.
    const detected = operatorForPhone(value);
    if (detected) setMethod(detected);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!method) return setError("Choisissez un moyen de paiement.");
    if (phoneMissing) return setError("Saisissez votre numéro Mobile Money.");
    if (phoneInvalid) return setError("Saisissez un numéro Mobile Money valide (ex. 034 12 345 67), ou laissez le champ vide.");
    if (phoneMismatch && isMobileMoneyMethod(method)) return setError(`Ce numéro n’est pas un numéro ${PAYMENT_OPERATOR_LABELS[method]}.`);
    const payerPhone = isMobileMoneyMethod(method) && normalizedPhone ? normalizedPhone : undefined;
    storePayer({ phone: payerPhone ?? phone, method });
    // Fenêtre ouverte pendant le clic (sinon bloquée), puis dirigée vers la page du prestataire.
    const popup = openPaymentWindow();
    checkout.mutate({ product, method, ...(payerPhone ? { phone: payerPhone } : {}), display: popup ? "popup" : "page" }, {
      onSuccess: result => {
        if (popup && !popup.closed) {
          showPaymentInWindow(popup, result.reference, result.paymentUrl);
          onOpenChange(false);
          setLocation(`/paiement/retour?ref=${encodeURIComponent(result.reference)}`);
          return;
        }
        setRedirecting(true);
        window.location.assign(result.paymentUrl);
      },
      onError: failure => {
        closePaymentWindow(undefined, popup);
        setError(failure.message);
      },
    });
  };

  const sponsorship = product.kind === "job_sponsorship" || product.kind === "announcement_sponsorship" || product.kind === "marketplace_sponsorship" ? product : null;
  const homePlacement = product.kind === "job_sponsorship" && product.placement === "home";

  return <Dialog open={open} onOpenChange={value => { if (!checkout.isPending && !redirecting) onOpenChange(value); }}>
    <DialogContent data-testid="payment-checkout-dialog" className="dialog-close-light max-h-[min(780px,calc(100dvh-1.5rem))] grid-cols-[minmax(0,1fr)] gap-0 overflow-y-auto overscroll-contain rounded-[22px] border-border p-0 sm:max-w-[460px]">
      <HeroBand eyebrow={`Paiement sécurisé · ${providerLabel}`} className="pr-12 sm:pr-14">
        <DialogTitle className={HERO_TITLE_CLASS}><AccentTitle text={title.text} accent={title.accent} /></DialogTitle>
        <DialogDescription className={HERO_TEXT_CLASS}>{request.intro ?? (quote.data?.targetTitle ? `« ${quote.data.targetTitle} »` : paymentProductLabel(product))}</DialogDescription>
        {sandbox && <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/16 px-2.5 py-1 text-[11px] font-bold ring-1 ring-white/30"><FlaskConical className="size-3.5" />Mode test ({providerLabel})</span>}
      </HeroBand>
      <HeroOverlap cardClassName="p-4 sm:p-5">
        <form onSubmit={submit} className="space-y-4">
          {product.kind === "job_sponsorship" && <fieldset>
            <legend className="text-xs font-extrabold text-foreground">Formule</legend>
            <div role="radiogroup" aria-label="Formule de mise en avant" className="mt-2 grid grid-cols-2 gap-2">
              {([["offers", "Rubrique Offres", <><Ariary amount={SPONSORSHIP_DAY_PRICE} /> / jour</>], ["home", "Page d’accueil", <><Ariary amount={HOME_SPONSORSHIP_PRICE} /> · {HOME_SPONSORSHIP_DAYS} j</>]] as const).map(([placement, label, price]) => {
                const selected = product.placement === placement;
                return <button key={placement} type="button" role="radio" aria-checked={selected} onClick={() => setProduct({ ...product, placement, days: placement === "home" ? HOME_SPONSORSHIP_DAYS : 7 })} className={cn("relative rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "border-primary bg-primary/[.06]" : "border-border hover:border-primary/40")}>
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">{placement === "home" && <Home className="size-3.5 text-primary" />}{label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{price}</span>
                  {selected && <Check className="absolute right-2.5 top-2.5 size-4 text-primary" strokeWidth={3} />}
                </button>;
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">{homePlacement ? "Épinglée en tête du fil d’accueil pour tous les visiteurs, et en tête des offres." : "En tête de la rubrique Offres, avec le ruban « Sponsorisé »."}</p>
          </fieldset>}

          {product.kind === "event_ticket" && <fieldset>
            <legend className="text-xs font-extrabold text-foreground">Nombre de places</legend>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
              <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-muted-foreground"><Ticket className="size-4 shrink-0 text-primary" />Un code d’entrée pour toute la commande</span>
              <div className="flex shrink-0 items-center gap-1.5">
                <button type="button" aria-label="Une place de moins" disabled={product.quantity <= 1} onClick={() => setProduct({ ...product, quantity: product.quantity - 1 })} className="grid size-9 place-items-center rounded-lg border border-border transition-colors hover:border-primary/40 disabled:opacity-40"><Minus className="size-4" /></button>
                <span aria-live="polite" className="font-numeric w-8 text-center text-xl">{product.quantity}</span>
                <button type="button" aria-label="Une place de plus" disabled={product.quantity >= EVENT_TICKET_MAX_PER_ORDER} onClick={() => setProduct({ ...product, quantity: product.quantity + 1 })} className="grid size-9 place-items-center rounded-lg border border-border transition-colors hover:border-primary/40 disabled:opacity-40"><Plus className="size-4" /></button>
              </div>
            </div>
          </fieldset>}

          {sponsorship && !homePlacement && <fieldset>
            <legend className="text-xs font-extrabold text-foreground">Durée</legend>
            <div role="radiogroup" aria-label="Durée de la mise en avant" className="mt-2 grid grid-cols-5 gap-1.5">
              {SPONSORSHIP_DAY_OPTIONS.map(days => {
                const selected = sponsorship.days === days;
                return <button key={days} type="button" role="radio" aria-checked={selected} onClick={() => setProduct({ ...sponsorship, days })} className={cn("rounded-xl border py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "border-primary bg-primary text-primary-foreground [--title-accent:currentColor]" : "border-border hover:border-primary/40")}>
                  <span className="font-numeric block text-lg leading-none">{days}</span>
                  <span className={cn("mt-0.5 block text-[10px] font-bold", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>jour{days > 1 ? "s" : ""}</span>
                </button>;
              })}
            </div>
          </fieldset>}

          <div className="flex items-end justify-between gap-3 rounded-xl bg-secondary/60 px-3.5 py-3">
            <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-[.08em] text-muted-foreground">Total à payer</p><p className="mt-0.5 line-clamp-2 text-xs font-semibold text-foreground">{paymentProductLabel(product)}</p></div>
            <p className="shrink-0 text-xl font-extrabold text-foreground" aria-live="polite">{quote.isFetching && !quote.data ? <Loader2 className="size-5 animate-spin text-muted-foreground" /> : <Ariary amount={amount} className="text-[22px]" />}</p>
          </div>

          <fieldset>
            <legend className="text-xs font-extrabold text-foreground">Moyen de paiement</legend>
            <div role="radiogroup" aria-label="Moyen de paiement" className={cn("mt-2 grid gap-1.5", methods.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
              {methods.map(({ method: value, active }) => {
                const selected = method === value;
                return <button key={value} type="button" role="radio" aria-checked={selected} disabled={!active} onClick={() => setMethod(value)} className={cn("flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45", selected ? "border-primary bg-primary/[.06] text-foreground" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground")}>
                  {value === "BRED" ? <CreditCard aria-hidden="true" className="size-4 shrink-0 text-[#1a1f71] dark:text-sky-300" /> : <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full ring-2 ring-white/70 dark:ring-black/20", METHOD_TONES[value])} />}
                  <span className="min-w-0 flex-1"><span className="block truncate">{PAYMENT_METHOD_LABELS[value]}</span>{!active && <span className="block text-[10px] font-semibold">Indisponible</span>}</span>
                  {selected && <Check className="size-3.5 shrink-0 text-primary" strokeWidth={3} />}
                </button>;
              })}
            </div>
          </fieldset>

          {mobileMoney && <div>
            <label htmlFor="payment-phone" className="text-xs font-extrabold text-foreground">Numéro Mobile Money {!phoneRequired && <span className="font-medium text-muted-foreground">(facultatif)</span>}</label>
            <div className="relative mt-2">
              <Smartphone aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input id="payment-phone" value={phone} onChange={event => changePhone(event.target.value)} inputMode="tel" autoComplete="tel" maxLength={20} placeholder={method && isMobileMoneyMethod(method) ? `${PAYMENT_OPERATOR_PREFIXES[method][0]} 12 345 67` : "034 12 345 67"} aria-invalid={phoneMismatch || phoneInvalid || undefined} className={cn("chat-plain h-11 w-full rounded-xl border bg-background pl-10 pr-3 text-sm font-semibold tracking-wide outline-none transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-muted-foreground focus:ring-2", phoneMismatch || phoneInvalid ? "border-destructive/60 focus:ring-destructive/15" : "border-input focus:border-primary focus:ring-primary/15")} />
            </div>
            <p className={cn("mt-1.5 text-[11px] leading-4", phoneMismatch || phoneInvalid ? "font-semibold text-destructive" : "text-muted-foreground")}>{phoneMismatch && method && isMobileMoneyMethod(method) ? `Ce numéro n’est pas un numéro ${PAYMENT_OPERATOR_LABELS[method]}.` : phoneInvalid ? "Numéro incomplet : 10 chiffres, ex. 034 12 345 67." : phoneRequired ? "Le paiement doit être validé depuis ce numéro." : `Pré-rempli sur la page ${providerLabel} ; le paiement se valide depuis ce numéro.`}</p>
          </div>}

          {sandbox && method && config.data?.provider === "papi" && <p className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[.07] px-3 py-2 text-[11px] leading-4 text-amber-900 dark:text-amber-200"><FlaskConical className="mt-px size-3.5 shrink-0" /><span>Sandbox : {method === "BRED" ? <>carte de test <span className="chat-plain font-bold">{SANDBOX_NUMBERS.BRED}</span>, date future et CVV au choix (montant accepté : <span className="chat-plain font-bold">1 000</span> Ar).</> : <>numéro de test accepté <span className="chat-plain font-bold">{SANDBOX_NUMBERS[method]}</span>.</>}</span></p>}

          {(error || quote.error || unavailable) && <p role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/[.06] px-3 py-2.5 text-sm font-semibold text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{error ?? quote.error?.message ?? "Le paiement en ligne n’est pas encore disponible."}</p>}

          <Button type="submit" disabled={!canPay} className="h-11 w-full rounded-xl font-bold">
            {redirecting ? <><Loader2 className="size-4 animate-spin" />Ouverture de {providerLabel}…</> : checkout.isPending ? <><Loader2 className="size-4 animate-spin" />Préparation du paiement…</> : <><LockKeyhole className="size-4" />Payer <Ariary amount={amount} className="[--title-accent:currentColor]" /></>}
          </Button>
          <p className="text-center text-[11px] leading-4 text-muted-foreground">La page sécurisée de {providerLabel} s’ouvre dans une nouvelle fenêtre ; cette page se met à jour dès la confirmation.</p>
        </form>
      </HeroOverlap>
    </DialogContent>
  </Dialog>;
}
