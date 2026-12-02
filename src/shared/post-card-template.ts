import { LIBRARY_PHOTO_INFO, LIBRARY_PHOTOS } from "./poster-photos";
// Modèles d'affichage des cartes-affiches de publication.
// Chaque valeur est une mise en page cohérente : famille de composition (panneau photo,
// plein cadre ou format « Signature »), forme de la découpe, traitement des lignes, forme
// des pastilles d'icône. La couleur et les options (animation, motif, typographie,
// visuel) sont indépendantes et paramétrables (voir publication-card.ts).

export const PUBLICATION_CARD_TEMPLATES = [
  "editorial", "cards", "minimal", "solid", "ribbon", "spotlight",
  "wave", "chevron", "steps", "blade", "crest", "facet",
  "prism", "dome", "slant", "notch", "sail", "beam",
  "shard", "fold", "tide", "ridge", "halo", "onyx",
  "immersive", "overlay", "frame", "duotone",
  "magazine", "corporate", "poster", "glass", "aurora", "polaroid", "mosaic", "neon",
  // Affiches carrées (format des affiches de recrutement partagées sur les réseaux sociaux).
  "horizon", "diagonale", "arc", "circuit", "terracotta", "geometrique", "sauge", "jardin", "signal", "terrain", "pinceau",
  "arche", "orbite", "ruban", "hexagone", "duo", "vitrine",
  "soleil", "bloc", "cercles", "zigzag", "ligne", "banniere", "ocean", "eclat",
  // Plein cadre supplémentaires.
  "cinema", "degrade",
  // Panneau photo « pro » (reproductions des affiches de recrutement de référence).
  "cargo", "contraste", "annonce", "courbe", "relance", "feuillage", "atelier", "marche", "bordeaux", "lagon", "avis", "clarte", "lime",
  // Signature avec personne détourée.
  "silhouette", "relief", "eclosion",
  // Services professionnels (tarif, prestations, disponibilité).
  "devis", "visite", "menu", "expert", "promo", "plan", "etapes", "prestige",
] as const;

export type PublicationCardTemplate = typeof PUBLICATION_CARD_TEMPLATES[number];

/** Modèles « Panneau photo » pro, reproduits d’après les affiches de recrutement de référence. */
export const PRO_PANEL_KEYS = ["cargo", "contraste", "annonce", "courbe", "relance", "feuillage", "atelier", "marche", "bordeaux", "lagon", "avis", "clarte", "lime"] as const satisfies readonly PublicationCardTemplate[];
export type ProPanelTemplate = typeof PRO_PANEL_KEYS[number];
export function isProPanelTemplate(template: string): template is ProPanelTemplate {
  return (PRO_PANEL_KEYS as readonly string[]).includes(template);
}

/** Modèles conçus pour les services professionnels : tarif, prestations, disponibilité, demande de devis. */
export const SERVICE_TEMPLATE_KEYS = ["devis", "visite", "menu", "expert", "promo", "plan", "etapes", "prestige"] as const satisfies readonly PublicationCardTemplate[];
export type ServiceTemplate = typeof SERVICE_TEMPLATE_KEYS[number];
export function isServiceTemplate(template: string): template is ServiceTemplate {
  return (SERVICE_TEMPLATE_KEYS as readonly string[]).includes(template);
}

/** Modèle Services proposé par défaut pour un secteur (stable : un même secteur garde le même modèle). */
export function defaultServiceTemplate(sector: string | null | undefined): ServiceTemplate {
  const key = (sector || "").trim().toLowerCase();
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return SERVICE_TEMPLATE_KEYS[hash % SERVICE_TEMPLATE_KEYS.length];
}

type CardRowStyle = "divided" | "cards" | "airy";

/**
 * Famille de composition : « panel » (photo découpée à droite), « cover » (photo plein cadre)
 * ou l'un des formats Signature, chacun avec sa propre mise en page.
 */
export type CardFamily = "panel" | "cover" | "magazine" | "corporate" | "poster" | "glass" | "aurora" | "polaroid" | "mosaic" | "neon" | "affiche" | "detoure" | "service";

export type CardLayout = {
  family: CardFamily;
  /** clip-path du panneau photo (droite), dans son propre repère 0–100 %. */
  clip: string;
  rows: CardRowStyle;
  /** classe utilitaire de forme pour les pastilles d'icône des lignes. */
  iconShape: string;
  /** aplat de couleur plein (texte clair) plutôt qu'un fond clair. */
  solid: boolean;
  /** "panel" : photo dans le panneau droit ; "cover" : photo plein cadre + voile ; "inset" : photo cadrée dans la composition ; "none" : sans photo. */
  photo: "panel" | "cover" | "inset" | "none";
  /** Motif décoratif appliqué quand l'option « motif » vaut « auto ». */
  pattern: Exclude<CardPattern, "auto">;
};

export const CARD_LAYOUTS: Record<PublicationCardTemplate, CardLayout> = {
  editorial: { family: "panel", clip: "ellipse(130% 92% at 100% 50%)", rows: "divided", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "dots" },
  cards: { family: "panel", clip: "polygon(18% 0, 100% 0, 100% 100%, 3% 100%)", rows: "cards", iconShape: "rounded-xl", solid: false, photo: "panel", pattern: "dots" },
  minimal: { family: "panel", clip: "polygon(28% 0, 100% 0, 100% 100%, 12% 100%)", rows: "airy", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "none" },
  solid: { family: "panel", clip: "polygon(16% 0, 100% 0, 100% 100%, 0 100%)", rows: "divided", iconShape: "rounded-lg", solid: true, photo: "panel", pattern: "lines" },
  ribbon: { family: "panel", clip: "polygon(14% 0, 100% 0, 100% 100%, 0 100%)", rows: "divided", iconShape: "rounded-md", solid: false, photo: "panel", pattern: "dots" },
  spotlight: { family: "panel", clip: "polygon(24% 0, 100% 0, 100% 100%, 6% 100%)", rows: "divided", iconShape: "rounded-full", solid: true, photo: "panel", pattern: "dots" },
  wave: { family: "panel", clip: "polygon(22% 0, 100% 0, 100% 100%, 14% 100%, 26% 75%, 8% 50%, 26% 25%)", rows: "divided", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "topo" },
  chevron: { family: "panel", clip: "polygon(8% 50%, 26% 0, 100% 0, 100% 100%, 26% 100%)", rows: "divided", iconShape: "rounded-md", solid: false, photo: "panel", pattern: "dots" },
  steps: { family: "panel", clip: "polygon(26% 0, 100% 0, 100% 100%, 8% 100%, 8% 66%, 0 66%, 0 33%, 14% 33%)", rows: "divided", iconShape: "rounded-[6px]", solid: false, photo: "panel", pattern: "dots" },
  blade: { family: "panel", clip: "polygon(42% 0, 100% 0, 100% 100%, 0 100%)", rows: "divided", iconShape: "rounded-[6px]", solid: false, photo: "panel", pattern: "dots" },
  crest: { family: "panel", clip: "ellipse(118% 62% at 100% 50%)", rows: "airy", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "topo" },
  facet: { family: "panel", clip: "polygon(20% 0, 100% 0, 100% 100%, 10% 100%, 0 60%, 12% 30%)", rows: "cards", iconShape: "rounded-md", solid: false, photo: "panel", pattern: "dots" },
  prism: { family: "panel", clip: "polygon(18% 0, 100% 0, 100% 100%, 18% 100%, 6% 80%, 18% 60%, 6% 40%, 18% 20%, 6% 0)", rows: "divided", iconShape: "rounded-[6px]", solid: false, photo: "panel", pattern: "dots" },
  dome: { family: "panel", clip: "ellipse(155% 105% at 100% 50%)", rows: "airy", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "topo" },
  slant: { family: "panel", clip: "polygon(10% 0, 100% 0, 100% 100%, 2% 100%)", rows: "divided", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "dots" },
  notch: { family: "panel", clip: "polygon(8% 0, 100% 0, 100% 100%, 8% 100%, 8% 62%, 0 55%, 8% 48%)", rows: "cards", iconShape: "rounded-[6px]", solid: false, photo: "panel", pattern: "dots" },
  sail: { family: "panel", clip: "polygon(36% 0, 100% 0, 100% 100%, 0 100%)", rows: "airy", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "dots" },
  beam: { family: "panel", clip: "polygon(5% 0, 100% 0, 100% 100%, 5% 100%)", rows: "divided", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "dots" },
  shard: { family: "panel", clip: "polygon(30% 0, 100% 0, 100% 70%, 70% 100%, 8% 100%)", rows: "divided", iconShape: "rounded-md", solid: true, photo: "panel", pattern: "grain" },
  fold: { family: "panel", clip: "polygon(14% 0, 100% 0, 100% 86%, 86% 100%, 4% 100%)", rows: "divided", iconShape: "rounded-xl", solid: false, photo: "panel", pattern: "dots" },
  tide: { family: "panel", clip: "polygon(6% 0, 24% 25%, 6% 50%, 24% 75%, 12% 100%, 100% 100%, 100% 0)", rows: "divided", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "topo" },
  ridge: { family: "panel", clip: "polygon(0 0, 14% 12%, 0 25%, 14% 37%, 0 50%, 14% 62%, 0 75%, 14% 87%, 0 100%, 100% 100%, 100% 0)", rows: "divided", iconShape: "rounded-[6px]", solid: false, photo: "panel", pattern: "dots" },
  halo: { family: "panel", clip: "ellipse(140% 125% at 100% 45%)", rows: "airy", iconShape: "rounded-full", solid: false, photo: "panel", pattern: "topo" },
  onyx: { family: "panel", clip: "polygon(12% 0, 100% 0, 100% 100%, 0 100%)", rows: "divided", iconShape: "rounded-lg", solid: true, photo: "panel", pattern: "grain" },
  immersive: { family: "cover", clip: "none", rows: "divided", iconShape: "rounded-full", solid: true, photo: "cover", pattern: "grain" },
  overlay: { family: "cover", clip: "none", rows: "airy", iconShape: "rounded-lg", solid: true, photo: "cover", pattern: "grain" },
  frame: { family: "cover", clip: "none", rows: "divided", iconShape: "rounded-md", solid: true, photo: "cover", pattern: "none" },
  duotone: { family: "cover", clip: "none", rows: "divided", iconShape: "rounded-full", solid: true, photo: "cover", pattern: "grain" },
  magazine: { family: "magazine", clip: "none", rows: "cards", iconShape: "rounded-lg", solid: false, photo: "cover", pattern: "none" },
  corporate: { family: "corporate", clip: "none", rows: "divided", iconShape: "rounded-md", solid: false, photo: "inset", pattern: "lines" },
  poster: { family: "poster", clip: "none", rows: "cards", iconShape: "rounded-full", solid: true, photo: "inset", pattern: "dots" },
  glass: { family: "glass", clip: "none", rows: "divided", iconShape: "rounded-full", solid: true, photo: "cover", pattern: "none" },
  aurora: { family: "aurora", clip: "none", rows: "cards", iconShape: "rounded-xl", solid: true, photo: "none", pattern: "grain" },
  polaroid: { family: "polaroid", clip: "none", rows: "airy", iconShape: "rounded-full", solid: false, photo: "inset", pattern: "grid" },
  mosaic: { family: "mosaic", clip: "none", rows: "cards", iconShape: "rounded-lg", solid: false, photo: "inset", pattern: "none" },
  neon: { family: "neon", clip: "polygon(18% 0, 100% 0, 100% 100%, 4% 100%)", rows: "divided", iconShape: "rounded-md", solid: true, photo: "panel", pattern: "grid" },
  cinema: { family: "cover", clip: "none", rows: "divided", iconShape: "rounded-full", solid: true, photo: "cover", pattern: "grain" },
  degrade: { family: "cover", clip: "none", rows: "cards", iconShape: "rounded-full", solid: true, photo: "cover", pattern: "none" },
  ...Object.fromEntries(PRO_PANEL_KEYS.map(key => [key, {
    family: "panel", clip: "none", rows: "divided", iconShape: "rounded-full", solid: key === "lime" || key === "marche", photo: "panel", pattern: "none",
  } satisfies CardLayout])) as Record<ProPanelTemplate, CardLayout>,
  silhouette: { family: "detoure", clip: "none", rows: "divided", iconShape: "rounded-full", solid: true, photo: "inset", pattern: "none" },
  relief: { family: "detoure", clip: "none", rows: "cards", iconShape: "rounded-full", solid: false, photo: "inset", pattern: "none" },
  eclosion: { family: "detoure", clip: "none", rows: "cards", iconShape: "rounded-full", solid: false, photo: "inset", pattern: "dots" },
  ...Object.fromEntries(SERVICE_TEMPLATE_KEYS.map(key => [key, {
    family: "service", clip: "none", rows: "divided", iconShape: "rounded-full", solid: key === "visite" || key === "promo" || key === "plan" || key === "prestige", photo: "inset", pattern: "none",
  } satisfies CardLayout])) as Record<ServiceTemplate, CardLayout>,
  ...Object.fromEntries((["horizon", "diagonale", "arc", "circuit", "terracotta", "geometrique", "sauge", "jardin", "signal", "terrain", "pinceau", "arche", "orbite", "ruban", "hexagone", "duo", "vitrine", "soleil", "bloc", "cercles", "zigzag", "ligne", "banniere", "ocean", "eclat"] as const).map(key => [key, {
    family: "affiche", clip: "none", rows: "divided", iconShape: "rounded-full", solid: ["diagonale", "circuit", "terrain", "orbite", "bloc", "ocean"].includes(key), photo: "cover", pattern: "none",
  } satisfies CardLayout])) as Record<"horizon" | "diagonale" | "arc" | "circuit" | "terracotta" | "geometrique" | "sauge" | "jardin" | "signal" | "terrain" | "pinceau" | "arche" | "orbite" | "ruban" | "hexagone" | "duo" | "vitrine" | "soleil" | "bloc" | "cercles" | "zigzag" | "ligne" | "banniere" | "ocean" | "eclat", CardLayout>,
};

export const PUBLICATION_CARD_TEMPLATE_LABELS: Record<PublicationCardTemplate, string> = {
  editorial: "Éditorial", cards: "Fiches", minimal: "Épuré", solid: "Aplat", ribbon: "Bandeau", spotlight: "Projecteur",
  wave: "Vague", chevron: "Chevron", steps: "Escalier", blade: "Lame", crest: "Crête", facet: "Facettes",
  prism: "Prisme", dome: "Dôme", slant: "Oblique", notch: "Encoche", sail: "Voile", beam: "Faisceau",
  shard: "Éclat", fold: "Pli", tide: "Marée", ridge: "Arête", halo: "Halo", onyx: "Onyx",
  immersive: "Immersif", overlay: "Superposé", frame: "Cadre", duotone: "Bichromie",
  magazine: "Magazine", corporate: "Corporate", poster: "Affiche", glass: "Verre", aurora: "Aurore", polaroid: "Polaroïd", mosaic: "Mosaïque", neon: "Néon",
  horizon: "Horizon", diagonale: "Diagonale", arc: "Arc", circuit: "Circuit", terracotta: "Terracotta", geometrique: "Géométrique", sauge: "Sauge",
  jardin: "Jardin", signal: "Signal", terrain: "Terrain", pinceau: "Pinceau", arche: "Arche", orbite: "Orbite", ruban: "Ruban", hexagone: "Hexagone", duo: "Duo", vitrine: "Vitrine",
  soleil: "Soleil", bloc: "Bloc", cercles: "Cercles", zigzag: "Zigzag", ligne: "Ligne", banniere: "Bannière", ocean: "Océan", eclat: "Éclat",
  cinema: "Cinéma", degrade: "Dégradé",
  cargo: "Cargo", contraste: "Contraste", annonce: "On recrute", courbe: "Courbe", relance: "Relance", feuillage: "Feuillage", atelier: "Atelier",
  marche: "Marché", bordeaux: "Bordeaux", lagon: "Lagon", avis: "Avis", clarte: "Clarté", lime: "Lime",
  silhouette: "Silhouette", relief: "Relief", eclosion: "Éclosion",
  devis: "Devis", visite: "Carte de visite", menu: "Carte des prestations", expert: "Expert", promo: "Promo", plan: "Plan technique", etapes: "Étapes", prestige: "Prestige",
};

export const PUBLICATION_CARD_TEMPLATE_DESCRIPTIONS: Record<PublicationCardTemplate, string> = {
  editorial: "Découpe en arc, lignes séparées par un filet, badge pilule.",
  cards: "Chaque information dans sa propre fiche surélevée.",
  minimal: "Lignes aérées, sans trait, filet d'accent sous le titre.",
  solid: "Aplat de couleur plein, texte blanc, découpe diagonale nette.",
  ribbon: "Bandeau d'angle, titre condensé, découpe presque verticale.",
  spotlight: "Fond sombre, accents lumineux, ornements pointillés.",
  wave: "Bord ondulé côté photo, lignes séparées.",
  chevron: "Découpe en flèche pointant vers le contenu.",
  steps: "Bord en escalier, allure structurée.",
  blade: "Diagonale très marquée, grande photo.",
  crest: "Double courbe basse, lignes aérées.",
  facet: "Bord à facettes angulaires, fiches surélevées.",
  prism: "Bord en zigzag régulier.",
  dome: "Grande voûte, photo panoramique.",
  slant: "Légère oblique, sobre.",
  notch: "Rectangle avec encoche, fiches surélevées.",
  sail: "Triangle courbe façon voile.",
  beam: "Photo presque pleine largeur, fin liseré.",
  shard: "Éclat sombre asymétrique, texte clair.",
  fold: "Coin replié en bas, allure papier.",
  tide: "Vague inversée côté contenu.",
  ridge: "Bord en dents de scie fines.",
  halo: "Grand cercle en fond, lignes aérées.",
  onyx: "Aplat sombre, découpe droite, premium.",
  immersive: "Photo plein cadre, voile sombre, texte blanc superposé.",
  overlay: "Photo plein cadre, dégradé bas, informations en pied de carte.",
  frame: "Photo plein cadre encadrée d'un filet, bloc titre sur voile.",
  duotone: "Photo plein cadre teintée à la couleur du secteur, texte blanc.",
  magazine: "Couverture photo en bandeau, titre en surimpression, informations en fiches sous la photo.",
  corporate: "Colonne de marque verticale, mise en page sobre en deux colonnes, portrait cerclé.",
  poster: "Affiche typographique : très grand titre, aplat de couleur, portrait dans un cercle.",
  glass: "Photo plein cadre et panneau en verre dépoli qui porte le titre et les informations.",
  aurora: "Dégradé lumineux animé à la couleur choisie, sans photo, informations en verre.",
  polaroid: "Photo dans un cadre instantané incliné, fond quadrillé clair, ton chaleureux.",
  mosaic: "Composition en tuiles façon bento : titre, photo et chaque information dans sa case.",
  neon: "Fond nuit, titre et filets lumineux, photo teintée : allure tech et premium.",
  horizon: "Affiche carrée claire, vagues bleues en angle, pastilles d’icône teintées, étiquette « Offre de stage ».",
  diagonale: "Fond nuit coupé en diagonale, liseré vert vif, titre bicolore, pastilles rondes pleines.",
  arc: "Fond blanc en arc, liseré vert, titre condensé, informations séparées par des filets.",
  circuit: "Dégradé bleu vif, lignes de circuit, informations en bulles blanches : allure tech.",
  terracotta: "Médaillon crème bordé de vert et de brun, titre en casse normale, ton chaleureux.",
  geometrique: "Triangles bleu-vert en angles, titre condensé alterné, informations en pilules.",
  sauge: "Panneau blanc à bord ondulé vert sauge, pilules grises séparées par un trait.",
  jardin: "Vagues vertes, étiquette rouge « Lieux d’affectation » et liste de villes.",
  signal: "Bandes bleues et orange en diagonale, étiquette orange, libellés condensés.",
  terrain: "Fond nuit sur toute la carte, photo fondue, triangles vert vif et liste à puces.",
  pinceau: "Fond crème, titre surligné au pinceau jaune, pastilles dorées.",
  arche: "Photo dans une arche, fond crème et filets fins : élégant et posé.",
  orbite: "Fond nuit, portrait dans un cercle entouré d’orbites, informations en verre.",
  ruban: "Ruban vertical de couleur, photo cadrée en haut à droite, informations sur deux colonnes.",
  hexagone: "Portrait dans un hexagone, nid d’abeille discret, titre condensé.",
  duo: "Bloc de couleur en haut pour le titre, photo en bas à droite, informations à gauche.",
  vitrine: "Photo en carte flottante inclinée, fond dégradé doux, informations en pilules.",
  soleil: "Rayons de soleil derrière un portrait rond, fond crème : chaleureux et optimiste.",
  bloc: "Grand bloc de couleur coupé en biais, bande hachurée, titre condensé clair.",
  cercles: "Cercles colorés superposés autour d’un portrait rond, informations en pilules.",
  zigzag: "Bord en zigzag entre texte et photo, liseré assorti, libellés séparés par un filet.",
  ligne: "Cadre de filets fins, photo encadrée en décalé : sobre et élégant.",
  banniere: "Photo en haut, titre dans une bannière inclinée, informations sur deux colonnes.",
  ocean: "Dégradé bleu profond et vagues superposées, photo arrondie, informations en bulles.",
  eclat: "Formes organiques et étincelles, portrait détouré en forme libre : moderne et créatif.",
  cinema: "Photo plein cadre entre deux bandes noires, liseré de couleur, titre en surimpression.",
  degrade: "Photo plein cadre sous un dégradé des deux couleurs, informations en verre.",
  cargo: "Titre sur un bandeau jaune arrondi, fiches crème avec filet, photo en oblique.",
  contraste: "Titre bicolore avec seconde ligne sur un bloc rouge, bord ondulé bleu, fiches claires.",
  annonce: "Grand « On recrute ! », intitulé dans un bloc avec pictogramme, bande oblique rouge.",
  courbe: "Titre en capitales rouges, lieu sous le titre, photo dans un grand arc bordé de rouge.",
  relance: "Bannière oblique en italique, titre condensé souligné, fiches à icônes carrées.",
  feuillage: "Panneau organique bordé de vert, feuilles décoratives, fiches vertes arrondies.",
  atelier: "Bloc sombre arrondi pour le titre, informations séparées par des filets, bande claire.",
  marche: "Aplat jaune à bord coup de pinceau, pastilles alternées, titre en casse normale.",
  bordeaux: "Titre condensé bleu nuit et bordeaux, filets fins, photo à bord courbe.",
  lagon: "Titre arrondi avec (H/F) en accent, vague jaune, formes organiques en pied.",
  avis: "« Avis de recrutement » en grande pilule, intitulé sur bloc jaune, fiches bleues.",
  clarte: "Photo fondue dans un fond clair, vagues bleues, pastilles teintées.",
  lime: "Fond nuit à diagonale, triangle dégradé vert, informations sans libellé.",
  silhouette: "Personne détourée devant un grand disque, fond profond : effet studio.",
  relief: "Personne détourée qui sort d’un panneau de couleur arrondi : effet 3D.",
  eclosion: "Personne détourée sur une forme organique, étincelles et points : créatif.",
  devis: "Étiquette de prix suspendue sur la photo, prestations cochées : clair et rassurant.",
  visite: "Carte de visite posée sur un fond profond : portrait, coordonnées, tarif.",
  menu: "Carte des prestations numérotées, filets fins et tarif centré : élégant.",
  expert: "Personne détourée, sceau « Expert », tarif, délai et zone en tuiles.",
  promo: "Flyer à fort impact : macaron de prix, photo en biais, bandeau défilant.",
  plan: "Fiche technique façon plan d’architecte : grille, cotes, tableau des spécifications.",
  etapes: "Parcours en trois étapes (contact, devis, réalisation), prestations et tarif.",
  prestige: "Fond nuit, filets dorés, portrait en arche et titre serif : haut de gamme.",
};

/** Modèles « affiche carrée » : format 1:1, toutes les tailles proportionnelles à la largeur. */
export const SQUARE_CARD_TEMPLATES = ["horizon", "diagonale", "arc", "circuit", "terracotta", "geometrique", "sauge", "jardin", "signal", "terrain", "pinceau", "arche", "orbite", "ruban", "hexagone", "duo", "vitrine", "soleil", "bloc", "cercles", "zigzag", "ligne", "banniere", "ocean", "eclat"] as const satisfies readonly PublicationCardTemplate[];
export type SquareCardTemplate = typeof SQUARE_CARD_TEMPLATES[number];

export function isSquareCardTemplate(template: PublicationCardTemplate): template is SquareCardTemplate {
  return (SQUARE_CARD_TEMPLATES as readonly string[]).includes(template);
}

/** Palette de référence de chaque affiche (couleur principale et secondaire), appliquée à son choix dans le Studio. */
export const SQUARE_CARD_PALETTES: Record<SquareCardTemplate, { primary: string; secondary: string }> = {
  horizon: { primary: "#1565C0", secondary: "#2E9BF0" },
  diagonale: { primary: "#0B2257", secondary: "#8BD12F" },
  arc: { primary: "#123A63", secondary: "#8CC63F" },
  circuit: { primary: "#1677E0", secondary: "#7FE3FF" },
  terracotta: { primary: "#1E3A28", secondary: "#A8662E" },
  geometrique: { primary: "#0F6E78", secondary: "#14171C" },
  sauge: { primary: "#5A6B42", secondary: "#14181A" },
  jardin: { primary: "#2E9E36", secondary: "#E2231A" },
  signal: { primary: "#0D3B8E", secondary: "#F26A1B" },
  terrain: { primary: "#0B1D4D", secondary: "#9BE22A" },
  pinceau: { primary: "#16161A", secondary: "#F2B52A" },
  arche: { primary: "#7A4E2D", secondary: "#D9A441" },
  orbite: { primary: "#2B1A66", secondary: "#FFB347" },
  ruban: { primary: "#B01E28", secondary: "#1F2937" },
  hexagone: { primary: "#0E6E63", secondary: "#F2B52A" },
  duo: { primary: "#3A1C71", secondary: "#FF7A59" },
  vitrine: { primary: "#C2410C", secondary: "#1F2937" },
  soleil: { primary: "#C2410C", secondary: "#F2B52A" },
  bloc: { primary: "#7A1F2B", secondary: "#F2B52A" },
  cercles: { primary: "#2B59C3", secondary: "#FF8A5B" },
  zigzag: { primary: "#0E7490", secondary: "#F59E0B" },
  ligne: { primary: "#1F2937", secondary: "#B08D57" },
  banniere: { primary: "#E11D48", secondary: "#FDE68A" },
  ocean: { primary: "#0369A1", secondary: "#67E8F9" },
  eclat: { primary: "#6D28D9", secondary: "#F472B6" },
};

/** Palettes de référence des modèles pro (panneau et détourés). */
export const PRO_CARD_PALETTES: Partial<Record<PublicationCardTemplate, { primary: string; secondary: string }>> = {
  cargo: { primary: "#1C1C1E", secondary: "#F7C514" },
  contraste: { primary: "#0F2A5C", secondary: "#E01E2B" },
  annonce: { primary: "#B5121B", secondary: "#B5121B" },
  courbe: { primary: "#E3141B", secondary: "#E3141B" },
  relance: { primary: "#2F4FA8", secondary: "#9EC1F2" },
  feuillage: { primary: "#1E5631", secondary: "#F5C842" },
  atelier: { primary: "#0D2B6B", secondary: "#7DD3F7" },
  marche: { primary: "#F2B51E", secondary: "#E2402A" },
  bordeaux: { primary: "#14213D", secondary: "#8C1028" },
  lagon: { primary: "#0D6B66", secondary: "#F5B81C" },
  avis: { primary: "#14318F", secondary: "#FBD12E" },
  clarte: { primary: "#0B2A6F", secondary: "#2B7BEA" },
  lime: { primary: "#0A2353", secondary: "#A3E635" },
  silhouette: { primary: "#1D2B64", secondary: "#FFB547" },
  relief: { primary: "#0F766E", secondary: "#FDE047" },
  eclosion: { primary: "#7C3AED", secondary: "#FB7185" },
  devis: { primary: "#1E3A8A", secondary: "#F59E0B" },
  visite: { primary: "#111827", secondary: "#E8B04B" },
  menu: { primary: "#7C2D12", secondary: "#C2410C" },
  expert: { primary: "#0F766E", secondary: "#F97316" },
  promo: { primary: "#DC2626", secondary: "#FACC15" },
  plan: { primary: "#0B3D91", secondary: "#38BDF8" },
  etapes: { primary: "#4338CA", secondary: "#22C55E" },
  prestige: { primary: "#14110F", secondary: "#C9A45C" },
};

/** Palette de référence d’un modèle (affiche ou pro), appliquée quand on le choisit. */
export function templatePalette(template: PublicationCardTemplate) {
  return isSquareCardTemplate(template) ? SQUARE_CARD_PALETTES[template] : PRO_CARD_PALETTES[template] ?? null;
}

/** Groupes de modèles affichés dans les sélecteurs (Studio et création). */
export const CARD_TEMPLATE_GROUPS: { id: "affiche" | "signature" | "panel" | "cover" | "service"; label: string; description: string; templates: PublicationCardTemplate[] }[] = [
  { id: "affiche", label: "Affiches", description: "Format carré des affiches de recrutement : titre fort, informations à gauche, photo à droite.", templates: [...SQUARE_CARD_TEMPLATES] },
  { id: "signature", label: "Signature", description: "Compositions complètes, chacune avec sa mise en page (dont trois avec personne détourée).", templates: ["silhouette", "relief", "eclosion", "magazine", "corporate", "poster", "glass", "aurora", "polaroid", "mosaic", "neon"] },
  { id: "panel", label: "Panneau photo", description: "Informations à gauche, photo découpée à droite : modèles pro d’après de vraies affiches, puis découpes classiques.", templates: [...PRO_PANEL_KEYS, ...PUBLICATION_CARD_TEMPLATES.filter(template => CARD_LAYOUTS[template].family === "panel" && !isProPanelTemplate(template))] },
  { id: "cover", label: "Plein cadre", description: "Photo sur toute la carte, texte en surimpression.", templates: ["immersive", "overlay", "frame", "duotone", "cinema", "degrade"] },
  { id: "service", label: "Services", description: "Pour les services professionnels : tarif, prestations, disponibilité et demande de devis mis en avant.", templates: [...SERVICE_TEMPLATE_KEYS] },
];

const searchable = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Recherche de modèles dans tous les onglets (nom, description, onglet, clé), sans tenir compte
 * des accents ni de la casse ; chaque mot saisi doit apparaître.
 */
export function searchCardTemplates(query: string): PublicationCardTemplate[] {
  const terms = searchable(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return CARD_TEMPLATE_GROUPS.flatMap(group => group.templates.filter(template => {
    const haystack = searchable(`${template} ${PUBLICATION_CARD_TEMPLATE_LABELS[template]} ${PUBLICATION_CARD_TEMPLATE_DESCRIPTIONS[template]} ${group.label}`);
    return terms.every(term => haystack.includes(term));
  }));
}

/** Onglet (Affiches, Signature, Panneau photo, Plein cadre) d’un modèle. */
export function cardTemplateGroup(template: PublicationCardTemplate) {
  return CARD_TEMPLATE_GROUPS.find(group => group.templates.includes(template)) ?? CARD_TEMPLATE_GROUPS[0];
}

// ---------------------------------------------------------------------------
// Options de design (Studio) : animation, motif, typographie du titre, visuel
// ---------------------------------------------------------------------------

export const CARD_MOTIONS = ["none", "subtle", "dynamic"] as const;
export type CardMotion = typeof CARD_MOTIONS[number];
export const CARD_MOTION_LABELS: Record<CardMotion, string> = { none: "Aucune", subtle: "Subtile", dynamic: "Dynamique" };
export const CARD_MOTION_DESCRIPTIONS: Record<CardMotion, string> = {
  none: "Carte fixe, sans animation.",
  subtle: "Apparition en cascade au défilement, filet qui se trace, photo qui se pose.",
  dynamic: "Titre révélé par masque, reflet sur l’accroche, photo et fonds en mouvement lent.",
};

export const CARD_PATTERNS = ["auto", "none", "dots", "grid", "lines", "topo", "grain"] as const;
export type CardPattern = typeof CARD_PATTERNS[number];
export const CARD_PATTERN_LABELS: Record<CardPattern, string> = { auto: "Selon le modèle", none: "Aucun", dots: "Points", grid: "Grille", lines: "Rayures", topo: "Courbes", grain: "Grain" };

export const CARD_TYPOGRAPHIES = ["impact", "condensed", "editorial", "modern"] as const;
export type CardTypography = typeof CARD_TYPOGRAPHIES[number];
export const CARD_TYPOGRAPHY_LABELS: Record<CardTypography, string> = { impact: "Impact", condensed: "Condensé", editorial: "Éditorial", modern: "Moderne" };
export const CARD_TYPOGRAPHY_DESCRIPTIONS: Record<CardTypography, string> = {
  impact: "Capitales très grasses, lisibles de loin (Montserrat Black).",
  condensed: "Capitales étroites et hautes, façon affiche (Oswald).",
  editorial: "Serif italique élégante pour la fin du titre.",
  modern: "Sans-serif nette en casse normale, ton corporate.",
};

/** Visuel de la carte : photo du secteur (« auto »), sans photo, ou la photo d'un autre univers métier. */
export const CARD_VISUALS = ["auto", "none", "truck", "shield", "shopping", "health", "digital", "finance", "education", "hospitality", "industry", "agriculture", "energy", "media", "public", "hr", "research", "telecom", "arts", "briefcase", ...LIBRARY_PHOTOS] as const;
export type CardVisual = typeof CARD_VISUALS[number];
export const CARD_VISUAL_LABELS: Record<CardVisual, string> = {
  auto: "Selon le secteur", none: "Sans photo", truck: "Transport", shield: "Sécurité", shopping: "Commerce", health: "Santé",
  digital: "Numérique", finance: "Finance", education: "Éducation", hospitality: "Hôtellerie", industry: "Industrie", agriculture: "Agriculture",
  energy: "Énergie", media: "Médias", public: "Secteur public", hr: "Ressources humaines", research: "Recherche", telecom: "Télécoms", arts: "Culture", briefcase: "Bureau",
  ...Object.fromEntries(LIBRARY_PHOTOS.map(key => [key, LIBRARY_PHOTO_INFO[key].label])) as Record<(typeof LIBRARY_PHOTOS)[number], string>,
};

/** Forme du bord entre les informations et la photo (modèles Panneau photo). */
export const CARD_EDGES = ["auto", "droit", "oblique", "courbe", "ovale", "arc", "vague", "chevron", "zigzag", "escalier", "organique", "pinceau", "fondu"] as const;
export type CardEdge = typeof CARD_EDGES[number];
export const CARD_EDGE_LABELS: Record<CardEdge, string> = {
  auto: "Selon le modèle", droit: "Droit", oblique: "Oblique", courbe: "Courbe", ovale: "Ovale", arc: "Arc", vague: "Vague",
  chevron: "Chevron", zigzag: "Zigzag", escalier: "Escalier", organique: "Organique", pinceau: "Pinceau", fondu: "Fondu",
};

/** Style de la bordure (liseré du bord, anneau des cadres photo, cadre des pleins cadres). */
export const CARD_BORDERS = ["auto", "simple", "double", "degrade", "pointille", "lueur", "aucune"] as const;
export type CardBorder = typeof CARD_BORDERS[number];
export const CARD_BORDER_LABELS: Record<CardBorder, string> = {
  auto: "Selon le modèle", simple: "Simple", double: "Double", degrade: "Dégradé", pointille: "Pointillé", lueur: "Lueur", aucune: "Aucune",
};

/** Forme du cadre des portraits (modèles Signature et détourés). */
export const CARD_FRAMES = ["auto", "rond", "ovale", "arche", "goutte", "organique", "hexagone", "arrondi"] as const;
export type CardFrame = typeof CARD_FRAMES[number];
export const CARD_FRAME_LABELS: Record<CardFrame, string> = {
  auto: "Selon le modèle", rond: "Rond", ovale: "Ovale", arche: "Arche", goutte: "Goutte", organique: "Organique", hexagone: "Hexagone", arrondi: "Carré arrondi",
};

/** Réglages de forme proposés pour un modèle : bord (panneau photo), cadre du portrait et bordure. */
export function cardShapeControls(template: PublicationCardTemplate): { edge: boolean; frame: boolean; border: boolean } {
  const family = CARD_LAYOUTS[template].family;
  if (family === "panel" || family === "neon") return { edge: true, frame: false, border: true };
  if (family === "cover" || family === "detoure" || family === "service" || family === "corporate" || family === "poster" || family === "aurora" || family === "polaroid" || family === "mosaic") return { edge: false, frame: true, border: true };
  return { edge: false, frame: false, border: false };
}

/** Couleur secondaire (affiches carrées) : « auto » = celle de la palette du modèle, sinon un code hexadécimal. */
export type CardSecondary = "auto" | `#${string}`;
export type CardOptions = { motion: CardMotion; pattern: CardPattern; typography: CardTypography; visual: CardVisual; secondary: CardSecondary; edge: CardEdge; border: CardBorder; frame: CardFrame };
export const DEFAULT_CARD_OPTIONS: CardOptions = { motion: "subtle", pattern: "auto", typography: "impact", visual: "auto", secondary: "auto", edge: "auto", border: "auto", frame: "auto" };

const pick = <T extends string>(allowed: readonly T[], value: unknown, fallback: T): T => typeof value === "string" && (allowed as readonly string[]).includes(value) ? value as T : fallback;

/** Lit des options stockées (JSON ou objet), en ignorant toute valeur inconnue. */
export function normalizeCardOptions(value: unknown): CardOptions {
  let raw: unknown = value;
  if (typeof value === "string") {
    try { raw = JSON.parse(value); } catch { raw = null; }
  }
  const record = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  return {
    motion: pick(CARD_MOTIONS, record.motion, DEFAULT_CARD_OPTIONS.motion),
    pattern: pick(CARD_PATTERNS, record.pattern, DEFAULT_CARD_OPTIONS.pattern),
    typography: pick(CARD_TYPOGRAPHIES, record.typography, DEFAULT_CARD_OPTIONS.typography),
    visual: pick(CARD_VISUALS, record.visual, DEFAULT_CARD_OPTIONS.visual),
    secondary: typeof record.secondary === "string" && /^#[0-9a-fA-F]{6}$/.test(record.secondary) ? record.secondary as CardSecondary : "auto",
    edge: pick(CARD_EDGES, record.edge, DEFAULT_CARD_OPTIONS.edge),
    border: pick(CARD_BORDERS, record.border, DEFAULT_CARD_OPTIONS.border),
    frame: pick(CARD_FRAMES, record.frame, DEFAULT_CARD_OPTIONS.frame),
  };
}

/** Options à stocker : `null` quand elles sont toutes à leur valeur par défaut. */
export function serializeCardOptions(options: Partial<Record<keyof CardOptions, unknown>> | null | undefined): string | null {
  const normalized = normalizeCardOptions(options ?? {});
  const isDefault = (Object.keys(DEFAULT_CARD_OPTIONS) as (keyof CardOptions)[]).every(key => normalized[key] === DEFAULT_CARD_OPTIONS[key]);
  return isDefault ? null : JSON.stringify(normalized);
}

const SOLID_CARD_TEMPLATES: ReadonlySet<PublicationCardTemplate> = new Set(
  (Object.keys(CARD_LAYOUTS) as PublicationCardTemplate[]).filter(key => CARD_LAYOUTS[key].solid),
);

/** Le modèle est un aplat de couleur pleine (texte clair) plutôt qu'un fond clair. */
export function isSolidCardTemplate(template: PublicationCardTemplate): boolean {
  return SOLID_CARD_TEMPLATES.has(template);
}

/** Accroche par défaut proposée à la place de « Offre d'emploi » / « Nouvelle opportunité ». */
export const CARD_HEADLINE_HIRING = "Nous recrutons";
export const CARD_HEADLINE_MAX = 120;

// Mode de publication choisi à la création.
export const PUBLICATION_MODES = ["text", "image"] as const;
export type PublicationMode = typeof PUBLICATION_MODES[number];

export const PUBLICATION_MODE_LABELS: Record<PublicationMode, string> = {
  text: "Publication par texte",
  image: "Publication image personnalisée",
};

export const PUBLICATION_MODE_DESCRIPTIONS: Record<PublicationMode, string> = {
  text: "Serasera génère la carte-affiche : modèle et couleur selon le secteur, informations clés à gauche, visuel du métier à droite.",
  image: "Votre image est publiée telle quelle, sans mise en forme de carte. Une image est obligatoire.",
};

const LEGACY_TEMPLATE_ALIASES: Record<string, PublicationCardTemplate> = {
  standard: "editorial", focus: "solid", compact: "cards", coral: "ribbon", orchid: "ribbon",
  midnight: "spotlight", ocean: "wave", sunset: "sail", olive: "minimal", plum: "spotlight",
  graphite: "onyx", rose: "crest", featured: "editorial",
};

/** Ramène toute valeur (anciens modèles inclus) vers un modèle valide. */
export function normalizeCardTemplate(value: string | null | undefined): PublicationCardTemplate {
  if (!value) return "editorial";
  if ((PUBLICATION_CARD_TEMPLATES as readonly string[]).includes(value)) return value as PublicationCardTemplate;
  return LEGACY_TEMPLATE_ALIASES[value] ?? "editorial";
}
