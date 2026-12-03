import { AccentTitle, HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand, HeroOverlap } from "@/components/HeroBand";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

/** Même clé que la fenêtre de bienvenue : la langue choisie vaut pour les deux. */
const LANGUAGE_KEY = "serasera_welcome_language";
const OPEN_EVENT = "serasera-demo-apply";

const COPY = {
  fr: {
    eyebrow: "Version de démonstration",
    title: "Cette page est une démo",
    accent: "une démo",
    description: "La candidature n’est pas encore disponible ici. On se voit plus tard !",
    close: "J’ai compris",
  },
  mg: {
    eyebrow: "Pejy andrana",
    title: "Andrana ihany ity pejy ity",
    accent: "Andrana ihany",
    description: "Mbola tsy azo atao eto ny mandefa tinady. Mihaona any aoriana !",
    close: "Azoko",
  },
} as const;

type Language = keyof typeof COPY;

const readLanguage = (): Language => {
  try { return localStorage.getItem(LANGUAGE_KEY) === "mg" ? "mg" : "fr"; } catch { return "fr"; }
};

/** Appelé par tous les boutons « Postuler ». */
export function openDemoApplyDialog() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function DemoApplyDialog() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<Language>(readLanguage);

  useEffect(() => {
    const show = () => { setLanguage(readLanguage()); setOpen(true); };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  const chooseLanguage = (next: Language) => {
    setLanguage(next);
    try { localStorage.setItem(LANGUAGE_KEY, next); } catch { /* stockage indisponible */ }
  };

  const copy = COPY[language];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* Premier plan : au-dessus du volet de détail et du bandeau cookies (z-80). */}
      <DialogContent data-testid="demo-apply-dialog" lang={language} overlayClassName="z-[200]" className="dialog-close-light z-[200] max-h-[calc(100dvh-1.5rem)] gap-0 overflow-y-auto rounded-[22px] border-border p-0 sm:max-w-[440px]">
        <HeroBand className="pb-12 pr-12 sm:pb-12 sm:pr-14" eyebrow={<span className="flex items-center justify-between gap-2">
          <span>{copy.eyebrow}</span>
          <span role="group" aria-label="Langue · Fiteny" className="inline-flex shrink-0 rounded-full bg-white/15 p-0.5">
            {(["fr", "mg"] as const).map(option => <button key={option} type="button" aria-pressed={language === option} aria-label={option === "fr" ? "Français" : "Malagasy"} onClick={() => chooseLanguage(option)} className={cn("rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white", language === option ? "bg-white text-[var(--hero-from)]" : "text-white/80 hover:text-white")}>{option}</button>)}
          </span>
        </span>}>
          <DialogTitle className={HERO_TITLE_CLASS}><AccentTitle text={copy.title} accent={copy.accent} /></DialogTitle>
          <DialogDescription className={HERO_TEXT_CLASS}>{copy.description}</DialogDescription>
        </HeroBand>
        <HeroOverlap cardClassName="p-4">
          <Button type="button" onClick={() => setOpen(false)} className="h-11 w-full rounded-xl font-extrabold">{copy.close}</Button>
        </HeroOverlap>
      </DialogContent>
    </Dialog>
  );
}
