// Résolution du couple (modèle, couleur) d'une carte-affiche à partir du secteur,
// et dérivation d'une palette cohérente depuis une seule couleur de base.

import { PublicationCardTemplate, normalizeCardTemplate } from "./post-card-template";

export type SectorCardPreset = {
  style: PublicationCardTemplate;
  accent: string; // #RRGGBB
  icon: SectorIconKey;
};

export type SectorIconKey =
  | "truck" | "shield" | "shopping" | "health" | "digital" | "finance"
  | "education" | "hospitality" | "industry" | "agriculture" | "energy"
  | "media" | "public" | "hr" | "research" | "telecom" | "arts" | "briefcase";

export const DEFAULT_CARD_PRESET: SectorCardPreset = { style: "editorial", accent: "#1E3A5F", icon: "briefcase" };

// Correspondance mot-clé (dans le libellé du secteur) → préréglage. Premier match
// retenu : les mots-clés les plus spécifiques (« cybersécurité », « informatique »)
// passent avant les plus génériques (« sécurité »).
const SECTOR_PRESETS: Array<[string, SectorCardPreset]> = [
  ["cybersécurité", { style: "spotlight", accent: "#3A1C71", icon: "digital" }],
  ["informatique", { style: "spotlight", accent: "#3A1C71", icon: "digital" }],
  ["numérique", { style: "spotlight", accent: "#3A1C71", icon: "digital" }],
  ["digital", { style: "spotlight", accent: "#3A1C71", icon: "digital" }],
  ["data", { style: "spotlight", accent: "#3A1C71", icon: "digital" }],
  ["transport", { style: "editorial", accent: "#123A63", icon: "truck" }],
  ["mobilité", { style: "editorial", accent: "#123A63", icon: "truck" }],
  ["maritime", { style: "editorial", accent: "#123A63", icon: "truck" }],
  ["logistique", { style: "cards", accent: "#1F5F4B", icon: "industry" }],
  ["sécurité", { style: "solid", accent: "#16243F", icon: "shield" }],
  ["secteur public", { style: "solid", accent: "#8A1B1B", icon: "public" }],
  ["public", { style: "solid", accent: "#8A1B1B", icon: "public" }],
  ["collectivité", { style: "solid", accent: "#8A1B1B", icon: "public" }],
  ["ong", { style: "spotlight", accent: "#1B2C55", icon: "public" }],
  ["développement", { style: "spotlight", accent: "#1B2C55", icon: "public" }],
  ["administration", { style: "editorial", accent: "#2E2A66", icon: "briefcase" }],
  ["management", { style: "editorial", accent: "#2E2A66", icon: "briefcase" }],
  ["commerce", { style: "editorial", accent: "#14508C", icon: "shopping" }],
  ["vente", { style: "editorial", accent: "#14508C", icon: "shopping" }],
  ["banque", { style: "cards", accent: "#134E32", icon: "finance" }],
  ["finance", { style: "cards", accent: "#134E32", icon: "finance" }],
  ["assurance", { style: "cards", accent: "#134E32", icon: "finance" }],
  ["santé", { style: "minimal", accent: "#0E6E63", icon: "health" }],
  ["social", { style: "minimal", accent: "#0E6E63", icon: "health" }],
  ["pharmacie", { style: "minimal", accent: "#6D3B8E", icon: "research" }],
  ["biotechnolog", { style: "minimal", accent: "#6D3B8E", icon: "research" }],
  ["recherche", { style: "spotlight", accent: "#1B2C55", icon: "research" }],
  ["innovation", { style: "spotlight", accent: "#1B2C55", icon: "research" }],
  ["télécommunication", { style: "spotlight", accent: "#154273", icon: "telecom" }],
  ["réseau", { style: "spotlight", accent: "#154273", icon: "telecom" }],
  // « agriculture » avant « culture » (agri-CULTURE), et « agroalimentaire » avant « aliment ».
  ["agriculture", { style: "minimal", accent: "#2C6E1F", icon: "agriculture" }],
  ["agroalimentaire", { style: "minimal", accent: "#2C6E1F", icon: "agriculture" }],
  ["communication", { style: "ribbon", accent: "#B01E28", icon: "media" }],
  ["média", { style: "ribbon", accent: "#B01E28", icon: "media" }],
  ["marketing", { style: "ribbon", accent: "#B01E28", icon: "media" }],
  ["création", { style: "ribbon", accent: "#B01E28", icon: "arts" }],
  ["événementiel", { style: "ribbon", accent: "#B01E28", icon: "arts" }],
  ["culture", { style: "ribbon", accent: "#B01E28", icon: "arts" }],
  ["éducation", { style: "editorial", accent: "#15487E", icon: "education" }],
  ["formation", { style: "editorial", accent: "#15487E", icon: "education" }],
  ["hôtellerie", { style: "editorial", accent: "#9A5B14", icon: "hospitality" }],
  ["restauration", { style: "editorial", accent: "#9A5B14", icon: "hospitality" }],
  ["tourisme", { style: "editorial", accent: "#9A5B14", icon: "hospitality" }],
  ["loisirs", { style: "editorial", accent: "#9A5B14", icon: "hospitality" }],
  ["industrie", { style: "cards", accent: "#1C3D5A", icon: "industry" }],
  ["mine", { style: "cards", accent: "#1C3D5A", icon: "industry" }],
  ["ressources naturelles", { style: "cards", accent: "#1C3D5A", icon: "industry" }],
  ["bâtiment", { style: "cards", accent: "#8A4B10", icon: "industry" }],
  ["immobilier", { style: "cards", accent: "#8A4B10", icon: "industry" }],
  ["artisanat", { style: "cards", accent: "#8A4B10", icon: "industry" }],
  ["énergie", { style: "minimal", accent: "#1F6B3A", icon: "energy" }],
  ["environnement", { style: "minimal", accent: "#1F6B3A", icon: "agriculture" }],
  [" eau", { style: "minimal", accent: "#1F6B3A", icon: "energy" }], // espace : évite « beauté »
  ["juridique", { style: "editorial", accent: "#3A2E1E", icon: "hr" }],
  ["ressources humaines", { style: "editorial", accent: "#3A2E1E", icon: "hr" }],
  ["textile", { style: "ribbon", accent: "#9A1E52", icon: "shopping" }],
  ["mode", { style: "ribbon", accent: "#9A1E52", icon: "shopping" }],
  ["beauté", { style: "ribbon", accent: "#9A1E52", icon: "shopping" }],
  ["services à la personne", { style: "minimal", accent: "#0E6E63", icon: "health" }],
];

export function resolveSectorCardPreset(sector: string | null | undefined): SectorCardPreset {
  const normalized = (sector || "").trim().toLocaleLowerCase("fr-FR");
  if (!normalized) return DEFAULT_CARD_PRESET;
  return SECTOR_PRESETS.find(([keyword]) => normalized.includes(keyword))?.[1] ?? DEFAULT_CARD_PRESET;
}

/**
 * Chemin de la photo de personne par défaut pour un secteur. Déposez des fichiers
 * dans `client/public/sector-people/<clé>.webp` (clés = valeurs de SectorIconKey ;
 * générées depuis le JPG source par `npm run images:optimize`)
 * pour des visuels réels ; sinon une illustration vectorielle sert de repli.
 */
export function sectorPersonPhoto(icon: SectorIconKey): string {
  // WebP ≈ 15× plus léger que le JPG source (≈ 60 Ko au lieu de ≈ 900 Ko par photo).
  return `/sector-people/${icon}.webp`;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function isValidCardAccent(value: string | null | undefined): value is string {
  return typeof value === "string" && HEX_RE.test(value.trim());
}

/**
 * Palette CSS complète dérivée d'une seule couleur de base. Les valeurs sont
 * posées en variables sur la racine de la carte puis référencées via
 * `bg-[var(--sc-shell)]`, etc.
 */
export function deriveCardPalette(baseHex: string) {
  const base = isValidCardAccent(baseHex) ? baseHex.trim() : DEFAULT_CARD_PRESET.accent;
  const mix = (pct: number, other: string) => `color-mix(in oklab, ${base} ${pct}%, ${other})`;
  return {
    "--sc-base": base,
    "--sc-shell": mix(88, "#05070c"),
    "--sc-panel": mix(72, "#04060a"),
    "--sc-ink": mix(78, "#0a0c10"),
    "--sc-surface": mix(9, "#ffffff"),
    "--sc-surface-strong": mix(16, "#ffffff"),
    "--sc-surface-border": mix(26, "#ffffff"),
    "--sc-hairline": mix(18, "#d9d9d9"),
    "--sc-accent": mix(60, "#f3e4bd"),
    "--sc-accent-soft": mix(22, "#ffffff"),
    "--sc-on-solid": "#ffffff",
    "--sc-on-solid-dim": "rgb(255 255 255 / 0.72)",
    // Formats Signature : lueur (néon), papier chaud (polaroïd), nuit (néon), seconde teinte (aurore).
    "--sc-glow": mix(52, "#ffffff"),
    "--sc-paper": mix(5, "#fbfaf6"),
    "--sc-night": mix(14, "#05070b"),
    "--sc-complement": `color-mix(in oklch, ${base} 55%, #ff4f8b)`,
  } as Record<string, string>;
}

export { normalizeCardTemplate };

/** Couleurs proposées pour une carte (sélecteurs de création et Studio). */
export const CARD_ACCENT_PRESETS = [
  "#123A63", "#16243F", "#1E3A5F", "#3A1C71", "#5B2A86", "#8A1B1B",
  "#B01E28", "#9A1E52", "#9A5B14", "#C2410C", "#2C6E1F", "#0E6E63",
  "#0F766E", "#134E32", "#3A2E1E", "#1F2937",
] as const;

/**
 * Couleur secondaire assortie à une couleur principale (liserés, accents, fin du titre) quand
 * aucune n’est choisie : un accent vif et contrasté, comme sur les affiches de recrutement
 * (bleu marine → vert vif, violet → corail, vert → ambre…).
 */
export function suggestSecondaryColor(baseHex: string): string {
  const hex = isValidCardAccent(baseHex) ? baseHex.trim().slice(1) : DEFAULT_CARD_PRESET.accent.slice(1);
  const [r, g, b] = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  if (saturation < 0.12) return "#F2B52A";
  let hue = delta === 0 ? 0 : max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  hue = (hue * 60 + 360) % 360;
  if (hue >= 190 && hue < 255) return "#8BD12F";
  if (hue >= 255 && hue < 320) return "#FF8A5B";
  if (hue >= 320 || hue < 20) return "#F2B52A";
  if (hue >= 20 && hue < 50) return "#F7C948";
  if (hue >= 50 && hue < 90) return "#E9C46A";
  if (hue >= 90 && hue < 170) return "#F2B52A";
  return "#FFB347";
}
