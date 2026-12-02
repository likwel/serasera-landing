/**
 * Groupes Serasera : un espace partagé entre membres (famille, équipe, association, promo…).
 * Les sondages de dates, les études Delphi et les comptes de dépenses appartiennent à un groupe :
 * ses membres en sont les participants.
 */

export const GROUP_ROLES = ["owner", "admin", "member"] as const;
export type GroupRole = (typeof GROUP_ROLES)[number];

export const GROUP_ROLE_LABELS: Record<GroupRole, string> = { owner: "Propriétaire", admin: "Administrateur", member: "Membre" };

export const GROUP_NAME_MIN = 2;
export const GROUP_NAME_MAX = 80;
export const GROUP_DESCRIPTION_MAX = 500;
export const GROUP_MAX_MEMBERS = 200;
/** Membres ajoutés en une seule fois. */
export const GROUP_ADD_BATCH_MAX = 30;
export const GROUPS_PER_USER_MAX = 100;

/** Couleurs proposées pour l’avatar d’un groupe. */
export const GROUP_COLORS = ["#2563EB", "#7C3AED", "#DB2777", "#DC2626", "#EA580C", "#CA8A04", "#16A34A", "#0D9488", "#0891B2", "#475569"] as const;

/**
 * Visibilité d’un sondage, d’une étude Delphi ou d’un compte de dépenses, choisie par son auteur :
 * `group` (privé) le montre aux seuls membres du groupe, dans leur Réseau ; `public` le montre à
 * tout le Réseau, en lecture. Dans les deux cas, seuls les membres du groupe participent.
 */
export const COLLAB_VISIBILITIES = ["group", "public"] as const;
export type CollabVisibility = (typeof COLLAB_VISIBILITIES)[number];
export const COLLAB_VISIBILITY_LABELS: Record<CollabVisibility, string> = { group: "Privé", public: "Public" };
export const COLLAB_VISIBILITY_HINTS: Record<CollabVisibility, string> = {
  group: "Visible seulement par les membres du groupe, dans leur Réseau.",
  public: "Visible par tout le Réseau, en lecture ; seuls les membres du groupe participent.",
};

/** Lecture d’un contenu de groupe : un membre voit tout, un non-membre seulement ce qui est public. */
export function canViewCollab(visibility: CollabVisibility, isMember: boolean) {
  return isMember || visibility === "public";
}

/** Renommer le groupe, ajouter ou retirer des membres. */
export function canManageGroup(role: GroupRole | null | undefined) {
  return role === "owner" || role === "admin";
}

/**
 * Retrait d’un membre : le propriétaire retire n’importe qui (sauf lui-même) ; un administrateur
 * retire seulement les simples membres. Pour partir, un membre « quitte » le groupe.
 */
export function canRemoveGroupMember(actorRole: GroupRole | null | undefined, targetRole: GroupRole) {
  if (actorRole === "owner") return targetRole !== "owner";
  if (actorRole === "admin") return targetRole === "member";
  return false;
}

/** Seul le propriétaire change les rôles (et peut transmettre la propriété). */
export function canChangeGroupRole(actorRole: GroupRole | null | undefined) {
  return actorRole === "owner";
}

/** Initiales d’un groupe pour son avatar : « Promo Info 2026 » → « PI ». */
export function groupInitials(name: string) {
  const letters = name.trim().split(/\s+/).map(word => word.match(/[A-Za-z0-9À-ɏ]/)?.[0] ?? "").filter(Boolean);
  return (letters.slice(0, 2).join("") || "G").toUpperCase();
}
