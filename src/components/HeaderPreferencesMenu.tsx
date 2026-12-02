import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { THEME_ACCENTS, useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { CircleHelp, Languages, LifeBuoy, Menu, Moon, Palette, Sun } from "lucide-react";
import React from "react";

/** Langues de l’interface : seul le français est disponible pour le moment. */
const LANGUAGES = [
  { value: "fr", label: "Français", short: "FR", available: true },
  { value: "mg", label: "Malagasy", short: "MG", available: false },
  { value: "en", label: "English", short: "EN", available: false },
] as const;

const segment = "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45";

/**
 * Menu des préférences de l’en-tête (remplace l’ancien bouton clair/sombre) : apparence, couleur
 * du thème, langue, puis accès à l’aide et à la FAQ. Disponible pour les visiteurs comme pour les membres.
 */
export function HeaderPreferencesMenu({ onNavigate, triggerClassName }: { onNavigate: (href: string) => void; triggerClassName?: string }) {
  const { theme, toggleTheme, accent, setAccent } = useTheme();
  const setTheme = (next: "light" | "dark") => { if (theme !== next) toggleTheme?.(); };
  return <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label="Ouvrir le menu des préférences" className={triggerClassName}><Menu className="size-[18px]" /></button>
    </DropdownMenuTrigger>
    <DropdownMenuContent onCloseAutoFocus={event => event.preventDefault()} align="end" sideOffset={8} className="w-[17rem] rounded-xl border-border bg-popover p-2 text-popover-foreground shadow-[0_20px_45px_-24px_rgb(15_23_42_/_0.52)]">
      <DropdownMenuLabel className="px-2.5 pb-1 pt-1.5 text-xs font-extrabold uppercase tracking-[.13em] text-primary">Préférences</DropdownMenuLabel>

      <div className="px-2.5 py-2">
        <p className="flex items-center gap-2 text-sm font-semibold">{theme === "dark" ? <Moon className="size-4" /> : <Sun className="size-4" />}Apparence</p>
        <div role="radiogroup" aria-label="Apparence" className="mt-2 flex gap-1 rounded-xl bg-secondary/80 p-1">
          <button type="button" role="radio" aria-checked={theme === "light"} onClick={() => setTheme("light")} className={cn(segment, theme === "light" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}><Sun className="size-3.5" />Clair</button>
          <button type="button" role="radio" aria-checked={theme === "dark"} onClick={() => setTheme("dark")} className={cn(segment, theme === "dark" ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}><Moon className="size-3.5" />Sombre</button>
        </div>
      </div>

      <div className="flex items-center justify-between px-2.5 py-2">
        <span className="flex items-center gap-2 text-sm font-semibold"><Palette className="size-4" />Couleur</span>
        <span className="flex gap-1.5">{THEME_ACCENTS.map(option => <button key={option.value} type="button" onClick={() => setAccent(option.value)} aria-label={`Couleur du thème : ${option.label}`} aria-pressed={accent === option.value} className={cn("size-6 rounded-full ring-offset-2 ring-offset-popover transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", accent === option.value ? "ring-2 ring-foreground" : "ring-1 ring-border")} style={{ backgroundColor: option.swatch }} />)}</span>
      </div>

      <div className="px-2.5 py-2">
        <p className="flex items-center gap-2 text-sm font-semibold"><Languages className="size-4" />Langue</p>
        <div role="radiogroup" aria-label="Langue de l’interface" className="mt-2 flex gap-1 rounded-xl bg-secondary/80 p-1">
          {LANGUAGES.map(language => <button key={language.value} type="button" role="radio" aria-checked={language.value === "fr"} disabled={!language.available} title={language.available ? language.label : `${language.label} : bientôt disponible`} className={cn(segment, language.value === "fr" ? "bg-card text-primary shadow-sm" : "text-muted-foreground")}>{language.short}</button>)}
        </div>
        <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">Malagasy et anglais bientôt disponibles.</p>
      </div>

      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => onNavigate("/aide")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary"><LifeBuoy className="mr-2 size-4" />Aide</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => onNavigate("/faq")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary"><CircleHelp className="mr-2 size-4" />FAQ</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}
