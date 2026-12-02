import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Teinte stable (0–359) dérivée d'un nom : même profil, même couleur partout. */
export function nameHue(name: string) {
  let hash = 0;
  for (const char of name.trim().toLowerCase()) hash = (hash * 31 + char.codePointAt(0)!) | 0;
  return Math.abs(hash) % 360;
}

/**
 * Nom raccourci pour l’en-tête : les `max` premiers caractères (12 par défaut), puis « ... » quand
 * le nom est plus long. Les caractères sont comptés un par un (lettres accentuées, émojis).
 */
export function truncateDisplayName(name: string, max = 12) {
  const clean = name.trim().replace(/\s+/g, " ");
  const characters = Array.from(clean);
  if (characters.length <= max) return clean;
  return `${characters.slice(0, max).join("").trimEnd()}...`;
}
