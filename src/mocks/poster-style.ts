import { serializeCardOptions, templatePalette, type CardVisual, type PublicationCardTemplate } from "@shared/post-card-template";

/** Style d’une affiche : modèle (avec ses couleurs d’origine) et photo. */
export function posterStyle(template: PublicationCardTemplate, visual: CardVisual) {
  const palette = templatePalette(template);
  return {
    cardTemplate: template,
    cardAccentColor: palette?.primary ?? null,
    cardOptions: serializeCardOptions({ visual, secondary: palette?.secondary }),
  };
}
