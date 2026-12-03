/**
 * Données de la page d’accueil : copie de ce que le serasera local montre à un visiteur
 * (`local-snapshot.json`, prise le 03/12/2026 ; images dans `public/media/`), plus un compte
 * fictif pour la connexion simulée.
 */
import type { NetworkPost } from "@/components/serasera";
import superjson from "superjson";
import { demoPosts } from "./demo-posts";
import snapshot from "./local-snapshot.json";
import { posterStyle } from "./poster-style";

/** Le format superjson de l’API conserve les dates. */
const read = <T>(value: unknown) => superjson.deserialize(value as Parameters<typeof superjson.deserialize>[0]) as T;

/** Retouches de la démo sur les publications copiées du local (la copie reste intacte). */
const LOGOS: Record<string, string> = {
  "Fanilo Tech": "/logos/fanilo-tech.svg",
  "Énergie Solaire Mada": "/logos/energie-solaire-mada.svg",
};
const POSTER_STYLES: Record<string, ReturnType<typeof posterStyle>> = {
  "job-158": posterStyle("diagonale", "shield"), // Gardien
  "job-146": posterStyle("eclat", "community"), // Formation UX design
};

export const networkPosts: NetworkPost[] = [
  ...demoPosts,
  ...read<NetworkPost[]>(snapshot.posts).map(post => ({
    ...post,
    ...POSTER_STYLES[post.feedId],
    ownerPhotoUrl: post.ownerPhotoUrl ?? LOGOS[post.ownerName] ?? null,
  })),
];
export const networkStats = read<{ jobs: number; applications: number; companies: number; candidates: number }>(snapshot.stats);
export const publicationSectors = read<string[]>(snapshot.sectors);
export const collabFeed = read<any[]>(snapshot.collab);
export const badgeTiers = read<{ gold: number[]; verified: number[]; recommended: number[] }>(snapshot.badgeTiers);
/** Commentaires par publication (`job-12`, `announcement-3`…). */
export const comments: Record<string, any[]> = Object.fromEntries(
  Object.entries(snapshot.comments).map(([feedId, value]) => [feedId, read<any[]>(value)]),
);

/** Un profil par auteur de publication, pour les suggestions et l’annuaire. */
const authors = (kind: NetworkPost["kind"]) => networkPosts
  .filter(post => post.kind === kind && !post.isAnonymous && post.ownerUserId)
  .filter((post, index, all) => all.findIndex(other => other.ownerUserId === post.ownerUserId) === index);

export const suggestedProfiles = authors("job").slice(0, 3).map(post => ({
  userId: post.ownerUserId!, profileId: post.ownerProfileId!, profileType: "company", name: post.ownerName, headline: post.ownerSubtitle,
  sector: post.sector, location: post.location, photoUrl: post.ownerPhotoUrl, isVerified: post.ownerVerificationStatus === "verified",
  followedByMe: false, href: `/annuaire/company/${post.ownerProfileId}`,
}));

export const talents = authors("announcement").slice(0, 3).map(post => ({
  id: post.ownerProfileId!, userId: post.ownerUserId!, fullName: post.ownerName, headline: post.ownerSubtitle,
  sector: post.sector, location: post.location, photoUrl: post.ownerPhotoUrl, isVerified: post.ownerVerificationStatus === "verified",
}));

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

/** Compte renvoyé après une « connexion » (n’importe quel e-mail et mot de passe). */
export const memberUser = { id: 999999, openId: "mock-user", name: "Hery Rakoto", email: "hery.rakoto@example.com", role: "user", loginMethod: "email" };

export const memberProfile = {
  role: "candidate",
  company: null,
  candidate: { id: 999999, userId: 999999, fullName: "Hery Rakoto", headline: "Développeur web", photoUrl: null, location: "Antananarivo", sector: "Informatique et numérique", verificationStatus: "verified", completion: 80 },
  follows: { followers: [], following: [], followersCount: 12, followingCount: 8 },
};

export const notifications = [
  { id: 1, type: "post_liked", title: "Serasera Digital a aimé votre annonce", body: null, href: null, createdAt: daysAgo(0.1), readAt: null, seenAt: null },
  { id: 2, type: "profile_followed", title: "Fanja Rakotomalala vous suit", body: null, href: null, createdAt: daysAgo(2), readAt: daysAgo(1), seenAt: daysAgo(1) },
];
