/** Données de test de la page d'accueil. Tout est fictif. */
import type { NetworkPost } from "@/components/serasera";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);
const daysAhead = (days: number) => new Date(Date.now() + days * DAY);

function post(values: Partial<NetworkPost> & Pick<NetworkPost, "id" | "kind" | "title" | "body" | "postType" | "ownerName">): NetworkPost {
  return {
    feedId: `${values.kind}-${values.id}`,
    sector: null,
    location: "Antananarivo",
    workMode: null,
    contractType: null,
    desiredContract: null,
    salaryMin: null,
    salaryMax: null,
    salaryCurrency: "MGA",
    contactEmail: "contact@example.com",
    imageUrl: null,
    isSponsored: false,
    createdAt: daysAgo(1),
    ownerSubtitle: null,
    ownerRole: values.kind === "job" ? "company" : "candidate",
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    viewsCount: 0,
    ...values,
  };
}

export const networkPosts: NetworkPost[] = [
  post({
    id: 1, kind: "job", postType: "job", title: "Développeur web React / TypeScript",
    body: "Nous renforçons notre équipe produit. Vous participerez à la conception d’interfaces claires et rapides pour nos clients à Madagascar et à l’international.",
    sector: "Informatique et numérique", skills: ["React", "TypeScript", "Tailwind CSS"], workMode: "hybrid", contractType: "cdi",
    salaryMin: 1_800_000, salaryMax: 2_600_000, applicationDeadline: daysAhead(18), isSponsored: true, createdAt: daysAgo(1),
    requiredExperience: "2 ans minimum", requiredDegree: "Licence en informatique",
    ownerName: "Vanilla Digital", ownerSubtitle: "Studio numérique", ownerProfileId: 11, ownerUserId: 101, ownerVerificationStatus: "verified",
    likesCount: 34, commentsCount: 2, sharesCount: 5, viewsCount: 412, followersCount: 128,
  }),
  post({
    id: 2, kind: "job", postType: "internship", title: "Stage en communication digitale",
    body: "Stage de 6 mois : animation des réseaux sociaux, création de contenus et suivi des campagnes.",
    sector: "Communication et marketing", location: "Toamasina", workMode: "onsite", contractType: "stage",
    durationLabel: "6 mois", applicationDeadline: daysAhead(5), createdAt: daysAgo(2),
    ownerName: "Ravinala Médias", ownerSubtitle: "Agence de communication", ownerProfileId: 12, ownerUserId: 102,
    likesCount: 12, viewsCount: 150,
  }),
  post({
    id: 3, kind: "job", postType: "training", title: "Formation comptabilité et gestion",
    body: "Un parcours pratique en soirée pour maîtriser les bases de la comptabilité d’entreprise.",
    sector: "Éducation et formation", location: "Fianarantsoa", trainingStartAt: daysAhead(12), durationLabel: "8 semaines",
    priceMin: 250_000, priceCurrency: "MGA", priceUnit: "from", createdAt: daysAgo(3),
    ownerName: "Institut Tsara Fampianarana", ownerSubtitle: "Centre de formation", ownerProfileId: 13, ownerUserId: 103, ownerVerificationStatus: "verified",
    likesCount: 21, viewsCount: 230,
  }),
  post({
    id: 4, kind: "job", postType: "event", title: "Forum de l’emploi des jeunes diplômés",
    body: "Rencontrez des recruteurs, participez à des ateliers CV et à des entretiens express.",
    sector: "Ressources humaines", eventStartAt: daysAhead(21), eventEndAt: daysAhead(21), capacity: 300, createdAt: daysAgo(4),
    ownerName: "Réseau Tanora", ownerSubtitle: "Association", ownerProfileId: 14, ownerUserId: 104,
    eventGoingCount: 87, eventInterestedCount: 145, likesCount: 56, viewsCount: 640,
  }),
  post({
    id: 5, kind: "job", postType: "service", title: "Maintenance informatique pour PME",
    body: "Installation, dépannage et sauvegarde de vos postes et de votre réseau, avec intervention sous 24 h.",
    sector: "Informatique et numérique", priceMin: 80_000, priceCurrency: "MGA", priceUnit: "day", serviceAvailability: "Du lundi au samedi",
    createdAt: daysAgo(5), ownerName: "Fanampiana IT", ownerSubtitle: "Prestataire informatique", ownerProfileId: 15, ownerUserId: 105,
    likesCount: 8, viewsCount: 96,
  }),
  post({
    id: 6, kind: "job", postType: "job", title: "Responsable logistique",
    body: "Vous organisez les flux d’approvisionnement et encadrez une équipe de six personnes.",
    sector: "Transport et logistique", location: "Mahajanga", workMode: "onsite", contractType: "cdd",
    applicationDeadline: daysAhead(30), createdAt: daysAgo(6),
    ownerName: "Baobab Logistics", ownerSubtitle: "Transport de marchandises", ownerProfileId: 16, ownerUserId: 106,
    likesCount: 15, viewsCount: 188,
  }),
  post({
    id: 7, kind: "announcement", postType: "job", title: "Comptable disponible immédiatement",
    body: "5 ans d’expérience en cabinet, maîtrise de la fiscalité locale. Je recherche un poste à Antananarivo.",
    sector: "Banque, finance et assurance", desiredContract: "CDI", skills: ["Comptabilité", "Fiscalité", "Excel"], isSponsored: true,
    createdAt: daysAgo(2), ownerName: "Miora Andrianina", ownerSubtitle: "Comptable", ownerProfileId: 21, ownerUserId: 201,
    likesCount: 19, viewsCount: 174,
  }),
  post({
    id: 8, kind: "announcement", postType: "service", title: "Graphiste freelance : logos et affiches",
    body: "Identité visuelle, affiches et supports pour les réseaux sociaux. Livraison rapide.",
    sector: "Communication et marketing", location: "Antsirabe", priceMin: 60_000, priceCurrency: "MGA", priceUnit: "from", isSponsored: true,
    createdAt: daysAgo(3), ownerName: "Tojo Rabe", ownerSubtitle: "Designer graphique", ownerProfileId: 22, ownerUserId: 202,
    likesCount: 27, viewsCount: 301,
  }),
];

export const networkStats = { jobs: 128, applications: 940, companies: 46, candidates: 1275 };

export const publicationSectors = [
  "Agriculture et agroalimentaire", "Banque, finance et assurance", "Bâtiment et immobilier", "Commerce et vente",
  "Communication et marketing", "Éducation et formation", "Hôtellerie et tourisme", "Informatique et numérique",
  "Ressources humaines", "Santé et social", "Transport et logistique",
];

export const comments = [
  { id: 1, content: "Offre très intéressante, le télétravail est-il possible ?", createdAt: daysAgo(1), updatedAt: daysAgo(1), authorUserId: 201, authorName: "Miora Andrianina", authorPhotoUrl: null, authorRole: "candidate", isOwnedByMe: false },
  { id: 2, content: "Candidature envoyée, merci !", createdAt: daysAgo(0.2), updatedAt: daysAgo(0.2), authorUserId: 202, authorName: "Tojo Rabe", authorPhotoUrl: null, authorRole: "candidate", isOwnedByMe: false },
];

/** Compte renvoyé après une « connexion » (n’importe quel e-mail et mot de passe). */
export const memberUser = { id: 1, openId: "mock-user", name: "Hery Rakoto", email: "hery.rakoto@example.com", role: "user", loginMethod: "email" };

export const memberProfile = {
  role: "candidate",
  company: null,
  candidate: { id: 1, userId: 1, fullName: "Hery Rakoto", headline: "Développeur web", photoUrl: null, location: "Antananarivo", sector: "Informatique et numérique", verificationStatus: "verified", completion: 80 },
  follows: { followers: [], following: [], followersCount: 12, followingCount: 8 },
};

export const suggestedProfiles = [
  { userId: 101, profileId: 11, profileType: "company", name: "Vanilla Digital", headline: "Studio numérique", sector: "Informatique et numérique", location: "Antananarivo", photoUrl: null, isVerified: true, followedByMe: false, href: "/annuaire/company/11" },
  { userId: 106, profileId: 16, profileType: "company", name: "Baobab Logistics", headline: "Transport de marchandises", sector: "Transport et logistique", location: "Mahajanga", photoUrl: null, isVerified: false, followedByMe: false, href: "/annuaire/company/16" },
  { userId: 102, profileId: 12, profileType: "company", name: "Ravinala Médias", headline: "Agence de communication", sector: "Communication et marketing", location: "Toamasina", photoUrl: null, isVerified: false, followedByMe: false, href: "/annuaire/company/12" },
];

/** Sondage et étude Delphi d’un groupe public, intercalés dans le fil. */
export const collabFeed = [
  {
    key: "poll-1", id: 1, kind: "poll", title: "Quand organiser le prochain atelier CV ?", href: "/sondages/1",
    group: { id: 1, name: "Jeunes diplômés", color: "#0A66C2" }, visibility: "public", isMember: true, updatedAt: daysAgo(1), createdAt: daysAgo(2),
    pollKind: "options", acceptsVotes: true, answered: false, respondentCount: 14, deadlineAt: daysAhead(7), location: "Antananarivo",
    excerpt: "Choisissez le créneau qui vous convient le mieux.", author: "Réseau Tanora", finalOptionId: null, allowMaybe: true,
    options: [
      { id: 1, label: "Samedi matin", startsAt: null, yes: 9, maybe: 2, best: true },
      { id: 2, label: "Mercredi après-midi", startsAt: null, yes: 5, maybe: 4, best: false },
      { id: 3, label: "Vendredi soir", startsAt: null, yes: 3, maybe: 1, best: false },
    ],
    myAnswers: {} as Record<number, string>, needsAction: true,
  },
  {
    key: "delphi-1", id: 1, kind: "delphi", title: "Les compétences recherchées d’ici 3 ans", href: "/delphi/1",
    group: { id: 2, name: "Recruteurs Tech", color: "#7C3AED" }, visibility: "public", isMember: true, updatedAt: daysAgo(3), createdAt: daysAgo(6),
    status: "collecting", currentRound: 2, questionCount: 1, excerpt: "Deuxième tour : donnez votre avis au vu de la synthèse anonyme.",
    author: "Vanilla Digital", respondents: 8, memberCount: 12, publishedRound: 1, consensusCount: 0, needsAction: true,
    questions: [
      { id: 1, prompt: "Quelle sera l’importance de l’anglais dans les recrutements ?", kind: "scale", minValue: 1, maxValue: 7, unit: null, minLabel: "Faible", maxLabel: "Décisive", stats: { count: 10, median: 5, q1: 4, q3: 6, consensus: false }, myAnswer: null as null | { value: number; comment: string | null }, myPrevious: 5 },
    ],
  },
];

export const notifications = [
  { id: 1, type: "post_liked", title: "Vanilla Digital a aimé votre annonce", body: null, href: null, createdAt: daysAgo(0.1), readAt: null, seenAt: null },
  { id: 2, type: "profile_followed", title: "Miora Andrianina vous suit", body: null, href: null, createdAt: daysAgo(2), readAt: daysAgo(1), seenAt: daysAgo(1) },
];
