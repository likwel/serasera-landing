/**
 * Publications ajoutées pour la démonstration, en tête du fil.
 * Entreprises inventées : ne pas les remplacer par de vraies sans leur accord.
 * Les dates sont relatives à aujourd’hui : le fil reste récent et les candidatures ouvertes.
 */
import type { NetworkPost } from "@/components/serasera";
import { posterStyle } from "./poster-style";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);
const daysAhead = (days: number) => new Date(Date.now() + days * DAY);

type Values = Partial<NetworkPost> & Pick<NetworkPost, "id" | "title" | "body" | "postType" | "ownerName" | "ownerSubtitle" | "sector">;

const demoPost = (values: Values): NetworkPost => ({
  feedId: `job-${values.id}`,
  kind: "job",
  location: "Antananarivo",
  workMode: null,
  contractType: null,
  desiredContract: null,
  salaryMin: null,
  salaryMax: null,
  salaryCurrency: "MGA",
  contactEmail: "recrutement@entreprise.example",
  imageUrl: null,
  isSponsored: false,
  createdAt: daysAgo(1),
  ownerRole: "company",
  ownerProfileId: values.id,
  ownerUserId: values.id,
  likesCount: 0,
  commentsCount: 0,
  sharesCount: 0,
  viewsCount: 0,
  ...values,
});

export const demoPosts: NetworkPost[] = [
  demoPost({
    id: 900001, postType: "job", title: "Développeur web full stack",
    body: "Rejoignez notre équipe pour concevoir des applications web utilisées à Madagascar.",
    sector: "Informatique & Digital", workMode: "hybrid", contractType: "cdi", requiredExperience: "2 ans minimum",
    applicationDeadline: daysAhead(30), createdAt: daysAgo(1), ownerName: "Vohitra Digital", ownerSubtitle: "Informatique & Digital", ownerPhotoUrl: "/logos/vohitra-digital.svg",
    contactEmail: "rh@vohitra.example", ...posterStyle("circuit", "digital"),
    likesCount: 12, viewsCount: 140,
  }),
  demoPost({
    id: 900002, postType: "internship", title: "Stage assistant marketing",
    body: "Stage de 3 mois : réseaux sociaux, contenus et suivi des campagnes.",
    sector: "Communication & Marketing", location: "Toamasina", workMode: "onsite", contractType: "stage", durationLabel: "3 mois",
    emailOnlyApplications: true, applicationDeadline: daysAhead(15), createdAt: daysAgo(2), ownerName: "Hazavana Communication", ownerSubtitle: "Communication & Marketing", ownerPhotoUrl: "/logos/hazavana-communication.svg",
    contactEmail: "rh@hazavana.example",
    likesCount: 5, viewsCount: 66,
  }),
  demoPost({
    id: 900003, postType: "training", title: "Formation bureautique en soirée",
    body: "Traitement de texte, tableur et présentation, en petits groupes.",
    sector: "Éducation & Formation", location: "Fianarantsoa", trainingStartAt: daysAhead(20), durationLabel: "6 semaines",
    priceMin: 180_000, priceCurrency: "MGA", priceUnit: "from", createdAt: daysAgo(3), ownerName: "Institut Fahaizana", ownerSubtitle: "Éducation & Formation", ownerPhotoUrl: "/logos/institut-fahaizana.svg",
    contactEmail: "inscription@fahaizana.example", ...posterStyle("soleil", "stagiaire"),
    likesCount: 8, viewsCount: 90,
  }),
  demoPost({
    id: 900004, postType: "event", title: "Journée portes ouvertes des métiers",
    body: "Rencontres, ateliers CV et échanges avec des professionnels.",
    sector: "Ressources humaines", eventStartAt: daysAhead(25), eventEndAt: daysAhead(25), capacity: 200,
    createdAt: daysAgo(4), ownerName: "Tafita Événements", ownerSubtitle: "Organisation d’événements", ownerPhotoUrl: "/logos/tafita-evenements.svg",
    contactEmail: "contact@tafita.example",
    eventGoingCount: 24, eventInterestedCount: 51, likesCount: 15, viewsCount: 210,
  }),
];
