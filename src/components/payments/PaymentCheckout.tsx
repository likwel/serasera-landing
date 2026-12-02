import type { PaymentProduct } from "@shared/payments";
import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";

const PaymentCheckoutDialog = React.lazy(() => import("@/components/payments/PaymentCheckoutDialog"));

export type CheckoutRequest = {
  product: PaymentProduct;
  /** Phrase d’accompagnement sous le titre (ex. « Votre offre est enregistrée en brouillon »). */
  intro?: string;
  /** Titre du bandeau quand celui du produit ne convient pas (ex. réservation Marketplace). */
  title?: { text: string; accent?: string };
};

type PaymentCheckoutContextValue = { openCheckout: (request: CheckoutRequest) => void };

const PaymentCheckoutContext = createContext<PaymentCheckoutContextValue>({
  openCheckout: () => toast.info("Le paiement en ligne n’est pas disponible ici."),
});

/** Ouvre la fenêtre de paiement (badge, publication anonyme, mise en avant) depuis n’importe quel écran. */
export function usePaymentCheckout() {
  return useContext(PaymentCheckoutContext);
}

export function PaymentCheckoutProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<CheckoutRequest | null>(null);
  const [open, setOpen] = useState(false);
  const openCheckout = useCallback((next: CheckoutRequest) => { setRequest(next); setOpen(true); }, []);
  const value = useMemo(() => ({ openCheckout }), [openCheckout]);
  return <PaymentCheckoutContext.Provider value={value}>
    {children}
    {request && <React.Suspense fallback={null}><PaymentCheckoutDialog key={JSON.stringify(request.product)} request={request} open={open} onOpenChange={setOpen} /></React.Suspense>}
  </PaymentCheckoutContext.Provider>;
}
