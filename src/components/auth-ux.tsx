import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import React, { useEffect, useState } from "react";

/**
 * Pièces d’expérience des fenêtres d’accès : chiffres de la plateforme qui défilent jusqu’à leur
 * valeur (style des nombres italiques de l’application), robustesse du mot de passe et villes
 * proposées pour la localisation.
 */

/** Valeur qui monte de 0 à `target` (≈ 0,9 s, décélération) ; immédiate si les animations sont réduites. */
export function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!target) { setValue(0); return; }
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setValue(target); return; }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function Stat({ value, label, light }: { value: number; label: string; light: boolean }) {
  const shown = useCountUp(value);
  return <span className="min-w-0">
    <span className={cn("font-numeric block text-[26px] leading-none", light && "[--title-accent:#fff]")}>{shown.toLocaleString("fr-FR")}</span>
    <span className={cn("mt-1 block truncate text-[11px] font-bold", light ? "text-white/80" : "text-muted-foreground")}>{label}</span>
  </span>;
}

/** Chiffres de la plateforme (offres actives, recruteurs, candidats), en italique comme sur l’accueil. */
export function PlatformStats({ language = "fr", light = false, className }: { language?: "fr" | "mg"; light?: boolean; className?: string }) {
  const stats = trpc.network.stats.useQuery(undefined, { staleTime: 5 * 60_000 });
  const data = stats.data;
  if (!data) return <div aria-hidden="true" className={cn("grid h-[52px] grid-cols-3 gap-3", className)} />;
  const labels = language === "mg" ? ["Tolotr’asa", "Mpampiasa", "Kandida"] : ["Offres actives", "Recruteurs", "Candidats"];
  return <div aria-label={language === "mg" ? "Serasera amin’ny isa" : "Serasera en chiffres"} className={cn("grid grid-cols-3 gap-3", className)}>
    <Stat value={data.jobs} label={labels[0]} light={light} />
    <Stat value={data.companies} label={labels[1]} light={light} />
    <Stat value={data.candidates} label={labels[2]} light={light} />
  </div>;
}

/** Robustesse d’un mot de passe : 0 (vide) à 4 (excellent). */
export function passwordScore(password: string) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  else if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 0.5;
  return Math.max(1, Math.min(4, Math.floor(score)));
}

const LEVELS = [
  { label: "", tone: "bg-border" },
  { label: "Faible", tone: "bg-red-500" },
  { label: "Moyen", tone: "bg-amber-500" },
  { label: "Bon", tone: "bg-emerald-500" },
  { label: "Excellent", tone: "bg-emerald-600" },
];

/** Jauge animée + critères (longueur, casse, chiffre ou symbole) sous un champ de nouveau mot de passe. */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password);
  const rules = [
    { ok: password.length >= 8, label: <><span className="font-numeric [--title-accent:currentColor]">8</span> caractères minimum</> },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), label: "Majuscules et minuscules" },
    { ok: /\d/.test(password) || /[^A-Za-z0-9]/.test(password), label: "Un chiffre ou un symbole" },
  ];
  return <div aria-live="polite" className="space-y-2">
    <div className="flex items-center gap-2">
      <div className="grid flex-1 grid-cols-4 gap-1">{[1, 2, 3, 4].map(step => <span key={step} className={cn("h-1.5 rounded-full transition-colors duration-300", step <= score ? LEVELS[score].tone : "bg-border")} />)}</div>
      <span className={cn("w-16 text-right text-[11px] font-extrabold transition-colors", score <= 1 ? "text-red-600 dark:text-red-400" : score === 2 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400")}>{password ? LEVELS[score].label : ""}</span>
    </div>
    <ul className="grid gap-1 sm:grid-cols-3">{rules.map((rule, index) => <li key={index} className={cn("flex items-center gap-1.5 text-[11px] font-semibold transition-colors", rule.ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
      <span className={cn("grid size-3.5 shrink-0 place-items-center rounded-full border transition-colors", rule.ok ? "border-emerald-500 bg-emerald-500 text-white" : "border-border")}>{rule.ok && <Check className="check-pop size-2.5" strokeWidth={3.5} />}</span>{rule.label}
    </li>)}</ul>
  </div>;
}

/** Principales villes de Madagascar, proposées pendant la saisie de la localisation. */
export const MADAGASCAR_CITIES = ["Antananarivo", "Toamasina", "Antsirabe", "Fianarantsoa", "Mahajanga", "Toliara", "Antsiranana", "Ambatondrazaka", "Morondava", "Nosy Be", "Manakara", "Sambava", "Antalaha", "Fort-Dauphin (Taolagnaro)", "Moramanga", "Ambositra", "Farafangana", "Maintirano", "Ihosy", "Mananjary"];

export function CityOptions({ id }: { id: string }) {
  return <datalist id={id}>{MADAGASCAR_CITIES.map(city => <option key={city} value={city} />)}</datalist>;
}
