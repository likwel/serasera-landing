export type RegistrationTerm = {
  title: string;
  body: string;
};

export const REGISTRATION_TERMS_ACCEPTED_KEY = "serasera_registration_terms_accepted";

export const registrationTerms: RegistrationTerm[] = [
  {
    title: "Un espace professionnel et respectueux",
    body: "Chaque membre s’engage à respecter les candidats, recruteurs, partenaires et organisations. Les propos discriminatoires, violents, harcelants, injurieux ou portant atteinte à la dignité d’une personne sont interdits.",
  },
  {
    title: "Des opportunités exactes et utiles",
    body: "Les offres, stages, formations, événements et services doivent décrire une opportunité réelle, avec des informations claires et vérifiables. Les annonces trompeuses, les fausses promesses et les demandes de paiement pour accéder à une candidature sont interdites.",
  },
  {
    title: "Des candidatures traitées avec confidentialité",
    body: "Les CV, lettres et documents transmis dans le cadre d’une candidature doivent être utilisés uniquement pour le recrutement concerné. Il est interdit de les diffuser, de les revendre ou de les exploiter à une autre fin sans l’accord de la personne concernée.",
  },
  {
    title: "Un compte personnel et des informations sincères",
    body: "Vous êtes responsable des informations de votre profil, de vos publications et de la sécurité de vos identifiants. L’usurpation d’identité, les comptes créés pour contourner une restriction et la diffusion automatisée ou massive de contenus sont interdits.",
  },
  {
    title: "Une publication adaptée à Serasera",
    body: "Les contenus publiés doivent rester liés à l’emploi, aux stages, à la formation, aux événements professionnels, aux services ou à la recherche d’opportunités. Les contenus illégaux, frauduleux, hors sujet ou contenant des données personnelles non autorisées peuvent être retirés.",
  },
  {
    title: "Des e-mails acheminés par Serasera",
    body: "Les candidatures, copies et réponses envoyées depuis la plateforme partent de la messagerie de Serasera (adresse d’expédition Serasera), au nom du candidat ou du recruteur concerné, avec son adresse en réponse. Les recruteurs acceptent de recevoir les candidatures de cette manière.",
  },
  {
    title: "Signalement et modération",
    body: "Tout membre peut signaler un contenu ou un comportement problématique. Serasera peut retirer une publication non conforme, limiter certaines fonctionnalités, suspendre ou bannir un compte lorsque les règles ne sont pas respectées, conformément aux procédures de la plateforme.",
  },
  {
    title: "Données et vie privée",
    body: "Les données de compte, de profil, de publication et de candidature servent au fonctionnement des fonctionnalités demandées. Vous pouvez consulter la page de confidentialité pour comprendre les principes appliqués et signaler toute difficulté liée à vos informations.",
  },
];

export function hasAcceptedRegistrationTerms() {
  try {
    return window.sessionStorage.getItem(REGISTRATION_TERMS_ACCEPTED_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function acceptRegistrationTerms() {
  try {
    window.sessionStorage.setItem(REGISTRATION_TERMS_ACCEPTED_KEY, "accepted");
  } catch {
    // L’état local de la page conserve l’acceptation si le navigateur bloque le stockage de session.
  }
}
