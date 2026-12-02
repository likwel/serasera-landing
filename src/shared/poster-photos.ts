import type { SectorIconKey } from "./publication-card";

/**
 * Photothèque des cartes-affiches : photos de personnes extraites des affiches de référence
 * (`/poster-people/<clé>.webp`) et, quand le détourage est propre, la personne détourée
 * (`/poster-people/<clé>-cutout.webp`). Les photos de secteur ont aussi leur détourage.
 */
export const LIBRARY_PHOTOS = [
  "import-transit", "entretien", "vente-comptoir", "assistante", "logistique", "agronomes", "manutention",
  "nutrition", "recensement", "community", "sensibilisation", "stagiaire", "rh",
] as const;
export type LibraryPhotoKey = typeof LIBRARY_PHOTOS[number];
export type PosterVisual = SectorIconKey | LibraryPhotoKey;

/** Libellé, point focal (visage, en % de la photo) et disponibilité d’un détourage. */
export const LIBRARY_PHOTO_INFO: Record<LibraryPhotoKey, { label: string; focal: [number, number]; cutout: boolean }> = {
  "import-transit": { label: "Import et transit", focal: [44, 43], cutout: true },
  entretien: { label: "Entretien", focal: [55, 22], cutout: false },
  "vente-comptoir": { label: "Vente au comptoir", focal: [34, 33], cutout: true },
  assistante: { label: "Assistanat", focal: [33, 28], cutout: true },
  logistique: { label: "Logistique", focal: [51, 27], cutout: true },
  agronomes: { label: "Agronomie", focal: [48, 14], cutout: true },
  manutention: { label: "Manutention", focal: [55, 24], cutout: true },
  nutrition: { label: "Animation", focal: [25, 22], cutout: false },
  recensement: { label: "Enquête terrain", focal: [45, 25], cutout: true },
  community: { label: "Community manager", focal: [37, 32], cutout: true },
  sensibilisation: { label: "Sensibilisation", focal: [49, 18], cutout: false },
  stagiaire: { label: "Stage de direction", focal: [29, 30], cutout: true },
  rh: { label: "Ressources humaines", focal: [37, 28], cutout: true },
};

/** Photos de secteur dont le détourage est exploitable (le chariot élévateur ne l’est pas). */
const SECTOR_CUTOUTS: ReadonlySet<string> = new Set([
  "agriculture", "arts", "briefcase", "digital", "education", "energy", "finance", "health", "hospitality",
  "hr", "industry", "media", "public", "research", "shield", "shopping", "telecom",
]);

export function isLibraryPhoto(visual: string): visual is LibraryPhotoKey {
  return (LIBRARY_PHOTOS as readonly string[]).includes(visual);
}

export function posterPhotoSrc(visual: PosterVisual) {
  return isLibraryPhoto(visual) ? `/poster-people/${visual}.webp` : `/sector-people/${visual}.webp`;
}

/** Personne détourée (fond transparent), ou `null` si le détourage n’est pas disponible. */
export function posterCutoutSrc(visual: PosterVisual) {
  if (isLibraryPhoto(visual)) return LIBRARY_PHOTO_INFO[visual].cutout ? `/poster-people/${visual}-cutout.webp` : null;
  return SECTOR_CUTOUTS.has(visual) ? `/sector-people/${visual}-cutout.webp` : null;
}

/** Point focal (visage) d’une photo de la photothèque, en % ; `null` pour une photo de secteur. */
export function posterPhotoFocal(visual: PosterVisual): [number, number] | null {
  return isLibraryPhoto(visual) ? LIBRARY_PHOTO_INFO[visual].focal : null;
}
