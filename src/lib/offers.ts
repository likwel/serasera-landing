import type { PostType } from "@shared/post-types";

export type OfferCategory = {
  slug: string;
  postType: PostType;
  label: string;
  navigationLabel: string;
  heading: string;
  description: string;
  searchPlaceholder: string;
};

export const OFFER_CATEGORIES: OfferCategory[] = [
  { slug: "emplois", postType: "job", label: "Emplois", navigationLabel: "Emplois", heading: "Trouvez votre prochain emploi", description: "Explorez les postes publiés par les entreprises et postulez directement depuis Serasera.", searchPlaceholder: "Métier, entreprise, compétence…" },
  { slug: "stages", postType: "internship", label: "Stages", navigationLabel: "Stages", heading: "Trouvez votre prochain stage", description: "Découvrez les stages et premières expériences proposés par les entreprises.", searchPlaceholder: "Domaine, entreprise, compétence…" },
  { slug: "formations", postType: "training", label: "Formations", navigationLabel: "Formations", heading: "Développez vos compétences", description: "Parcourez les formations professionnelles et choisissez votre prochaine étape d’apprentissage.", searchPlaceholder: "Formation, organisme, compétence…" },
  { slug: "evenements", postType: "event", label: "Événements", navigationLabel: "Événements", heading: "Découvrez les événements à venir", description: "Retrouvez les événements professionnels, rencontres et rendez-vous utiles à votre parcours.", searchPlaceholder: "Événement, organisateur, lieu…" },
  { slug: "services", postType: "service", label: "Services", navigationLabel: "Services", heading: "Découvrez les services professionnels", description: "Trouvez des prestations proposées par des professionnels et entreprises de confiance.", searchPlaceholder: "Service, prestataire, besoin…" },
  { slug: "autres", postType: "other", label: "Autres", navigationLabel: "Autres opportunités", heading: "Explorez les autres opportunités", description: "Découvrez les opportunités qui ne relèvent pas d’une catégorie spécifique.", searchPlaceholder: "Opportunité, organisation, mot-clé…" },
];

export function getOfferCategoryByPathname(pathname: string) {
  return OFFER_CATEGORIES.find(category => pathname === `/offres/${category.slug}`);
}

export function getOfferCategoryByPostType(postType: string) {
  return OFFER_CATEGORIES.find(category => category.postType === postType);
}

export function offerPathForPostType(postType: string) {
  return getOfferCategoryByPostType(postType) ? `/offres/${getOfferCategoryByPostType(postType)?.slug}` : "/offres";
}
