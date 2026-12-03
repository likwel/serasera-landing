/**
 * Faux backend en mémoire. Chaque clé correspond à une procédure tRPC de l’application.
 * Les actions (J’aime, suivre, voter…) modifient les données jusqu’au rechargement de la page ;
 * seule la connexion simulée est mémorisée (localStorage).
 */
import { badgeTiers, collabFeed, comments, memberProfile, memberUser, networkPosts, networkStats, notifications, publicationSectors, suggestedProfiles, talents } from "./data";

const SESSION_KEY = "serasera-landing-session";
const commentsKey = (input: any) => `${input?.postKind}-${input?.postId}`;

const session = () => {
  const name = localStorage.getItem(SESSION_KEY);
  return name === null ? null : { ...memberUser, name };
};
const signIn = (name?: string) => {
  localStorage.setItem(SESSION_KEY, name?.trim() || memberUser.name);
  return { user: session()! };
};

const findPost = (input: any) => networkPosts.find(post => post.kind === input?.postKind && post.id === input?.postId);
const patchPost = (input: any, patch: (post: (typeof networkPosts)[number]) => object) => {
  const index = networkPosts.findIndex(post => post.kind === input?.postKind && post.id === input?.postId);
  // Nouvel objet : les cartes du fil sont mémoïsées.
  if (index >= 0) networkPosts[index] = { ...networkPosts[index], ...patch(networkPosts[index]) };
};

const copyProfiles = () => {
  const user = session();
  return user ? { ...memberProfile, candidate: { ...memberProfile.candidate, fullName: user.name } } : null;
};

const handlers: Record<string, (input: any) => unknown> = {
  "auth.me": () => session(),
  "auth.emailLogin": () => signIn(),
  "auth.emailRegister": input => signIn(input?.name),
  "auth.resetPassword": () => signIn(),
  "auth.requestPasswordReset": () => ({ success: true }),
  "auth.logout": () => { localStorage.removeItem(SESSION_KEY); return { success: true }; },

  "network.posts": () => networkPosts,
  "network.jobs": () => [],
  "network.stats": () => networkStats,
  "network.suggestedProfiles": () => suggestedProfiles,
  "network.comments": input => comments[commentsKey(input)] ?? [],
  "network.toggleLike": input => {
    const liked = !findPost(input)?.likedByMe;
    patchPost(input, post => ({ likedByMe: liked, likesCount: (post.likesCount ?? 0) + (liked ? 1 : -1) }));
    return { liked };
  },
  "network.toggleSaved": input => {
    const saved = !findPost(input)?.savedByMe;
    patchPost(input, () => ({ savedByMe: saved }));
    return { saved };
  },
  "network.recordShare": input => { patchPost(input, post => ({ sharesCount: (post.sharesCount ?? 0) + 1 })); return { counted: true }; },
  "network.addComment": input => {
    const user = session();
    comments[commentsKey(input)] = [...(comments[commentsKey(input)] ?? []), { id: Date.now(), content: input.content, createdAt: new Date(), updatedAt: new Date(), authorUserId: memberUser.id, authorName: user?.name ?? memberUser.name, authorPhotoUrl: null, authorRole: "candidate", isOwnedByMe: true }];
    patchPost(input, post => ({ commentsCount: (post.commentsCount ?? 0) + 1 }));
    return { success: true };
  },
  "network.toggleEventResponse": input => {
    const index = networkPosts.findIndex(post => post.kind === "job" && post.id === input.jobId);
    const post = networkPosts[index];
    const response = post?.eventResponseByMe === input.response ? null : input.response;
    if (post) networkPosts[index] = { ...post, eventResponseByMe: response };
    return { response };
  },
  "network.hidePost": input => {
    const index = networkPosts.findIndex(post => post.kind === input.postKind && post.id === input.postId);
    if (index >= 0) networkPosts.splice(index, 1);
    return { success: true };
  },

  "profile.mine": copyProfiles,
  "profile.publicProfile": () => null,
  "profile.toggleFollow": input => {
    const followed = !networkPosts.find(post => post.ownerUserId === input.targetUserId)?.followedByMe;
    networkPosts.forEach((post, index) => { if (post.ownerUserId === input.targetUserId) networkPosts[index] = { ...post, followedByMe: followed }; });
    suggestedProfiles.forEach((profile, index) => { if (profile.userId === input.targetUserId) suggestedProfiles[index] = { ...profile, followedByMe: !profile.followedByMe }; });
    return { followed };
  },

  "directory.forRole": () => ({ mode: "companies", items: [] }),
  "directory.list": input => ({ mode: input?.mode ?? "talents", items: input?.mode === "companies" ? [] : talents }),
  "groups.feed": () => collabFeed,
  "polls.vote": input => {
    const poll: any = collabFeed.find(item => item.kind === "poll" && item.id === input.pollId);
    if (poll) {
      const myAnswers = Object.fromEntries(input.answers.map((entry: any) => [entry.optionId, entry.answer]));
      // Mon ancien vote est retiré, le nouveau ajouté ; points comme `tallyPoll` (Oui 2, Si nécessaire 1).
      const count = (option: any, answer: string) => option[answer] - (poll.myAnswers[option.id] === answer ? 1 : 0) + (myAnswers[option.id] === answer ? 1 : 0);
      const options = poll.options.map((option: any) => ({ ...option, yes: count(option, "yes"), maybe: count(option, "maybe") }));
      const score = (option: any) => option.yes * 2 + option.maybe;
      const top = Math.max(0, ...options.map(score));
      collabFeed[collabFeed.indexOf(poll)] = { ...poll, options: options.map((option: any) => ({ ...option, best: top > 0 && score(option) === top })), myAnswers, answered: true, needsAction: false, respondentCount: poll.respondentCount + (poll.answered ? 0 : 1) };
    }
    return { success: true };
  },
  "delphi.respond": input => {
    const study: any = collabFeed.find(item => item.kind === "delphi" && item.id === input.studyId);
    if (study) {
      const questions = study.questions.map((question: any) => {
        const answer = input.answers.find((entry: any) => entry.questionId === question.id);
        return answer ? { ...question, myAnswer: { value: answer.value, comment: answer.comment } } : question;
      });
      collabFeed[collabFeed.indexOf(study)] = { ...study, questions, needsAction: false };
    }
    return { saved: input.answers.length };
  },

  "reviews.badgeTiers": () => badgeTiers,
  "jobs.sectors": () => publicationSectors,

  "notifications.list": () => notifications,
  "notifications.markSeen": () => { notifications.forEach(item => { item.seenAt ??= new Date(); }); return { success: true }; },
  "notifications.markAllRead": () => { notifications.forEach(item => { item.readAt ??= new Date(); item.seenAt ??= new Date(); }); return { success: true }; },
  "notifications.markRead": input => { const item = notifications.find(entry => entry.id === input.notificationId); if (item) item.readAt = new Date(); return { success: true }; },

  "messages.summary": () => ({ unread: 0 }),
  "messages.conversations": () => [],
  "messages.people": () => [],
};

/** Mesures d’audience : sans effet ici. */
const SILENT = new Set(["analytics.recordPageVisit", "network.recordView", "network.recordClick"]);

export function resolveMock(path: string, input: unknown) {
  if (SILENT.has(path)) return { counted: false };
  const handler = handlers[path];
  if (!handler) throw new Error("Action non disponible dans la version de démonstration.");
  // Copie : React Query doit voir de nouveaux objets quand les données changent.
  const result = handler(input);
  return result === undefined ? null : structuredClone(result);
}
