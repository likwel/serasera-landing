import { useAuth } from "@/_core/hooks/useAuth";
import { HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand, HeroOverlap } from "@/components/HeroBand";
import { ApplicationSheet } from "@/components/ApplicationSheet";
import { CollabFeedCard, interleaveFeed, type CollabFeedItem } from "@/components/groups/CollabFeedCards";
import { AuthDialog, type AuthDialogMode } from "@/components/visitor-access";
import { Button } from "@/components/ui/button";
import { Carousel, type CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLiveNetwork } from "@/hooks/useLiveNetwork";
import { trpc } from "@/lib/trpc";
import { AccentTitle, AnnouncementGigCard, EmptyState, FollowProfileButton, NetworkPostCard, OFFER_CATEGORY_ICONS, ProfileAvatar, useHeaderActivity, ProfileBadge, VerifiedProfileMark, type NetworkPost } from "@/components/serasera";
import { cn } from "@/lib/utils";
import { OFFER_CATEGORIES } from "@/lib/offers";
import { InstitutionalLinks } from "@/pages/InstitutionalPage";
import { ArrowDownUp, UserPlus, ArrowUpRight, BookOpen, BriefcaseBusiness, Building2, CalendarClock, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, Flame, GraduationCap, Layers, MapPin, Megaphone, Menu, Plus, Search, Sparkles, TrendingUp, UsersRound, Wrench } from "lucide-react";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const NETWORK_PAGE_SIZE = 25;

type FeedFilterId = "all" | "jobs" | "internships" | "trainings" | "events" | "services" | "talents" | "mine";
/**
 * Onglets du fil : filtrage local des publications déjà chargées. « Mes posts » (membre connecté)
 * regroupe toutes ses publications en ligne, quel que soit leur type, anonymes comprises.
 */
const FEED_FILTERS: { id: FeedFilterId; label: string; match: (post: NetworkPost) => boolean; membersOnly?: boolean }[] = [
  { id: "all", label: "Pour vous", match: () => true },
  { id: "jobs", label: "Emplois", match: post => post.kind === "job" && post.postType === "job" },
  { id: "internships", label: "Stages", match: post => post.kind === "job" && post.postType === "internship" },
  { id: "trainings", label: "Formations", match: post => post.kind === "job" && post.postType === "training" },
  { id: "events", label: "Événements", match: post => post.kind === "job" && post.postType === "event" },
  { id: "services", label: "Services", match: post => post.postType === "service" },
  { id: "talents", label: "Annonces", match: post => post.kind === "announcement" },
  { id: "mine", label: "Mes posts", match: post => Boolean(post.isOwnedByMe), membersOnly: true },
];

/** Teintes des pastilles (icône + fond) : mêmes familles en mode « Rechercher » et « Publier ». */
/* Fond très clair (4 % de teinte) ; la couleur du type reste portée par l’icône, le texte et la bordure. */
const CHIP_TONES = {
  sky: { color: "text-sky-600 dark:text-sky-400", chip: "border-sky-500/15 hover:border-sky-500/30 bg-[color-mix(in_oklab,var(--color-sky-500)_4%,var(--card))] text-sky-900 hover:bg-[color-mix(in_oklab,var(--color-sky-500)_8%,var(--card))] dark:text-sky-100" },
  violet: { color: "text-violet-600 dark:text-violet-400", chip: "border-violet-500/15 hover:border-violet-500/30 bg-[color-mix(in_oklab,var(--color-violet-500)_4%,var(--card))] text-violet-900 hover:bg-[color-mix(in_oklab,var(--color-violet-500)_8%,var(--card))] dark:text-violet-100" },
  emerald: { color: "text-emerald-600 dark:text-emerald-400", chip: "border-emerald-500/15 hover:border-emerald-500/30 bg-[color-mix(in_oklab,var(--color-emerald-500)_4%,var(--card))] text-emerald-900 hover:bg-[color-mix(in_oklab,var(--color-emerald-500)_8%,var(--card))] dark:text-emerald-100" },
  amber: { color: "text-amber-600 dark:text-amber-400", chip: "border-amber-500/15 hover:border-amber-500/30 bg-[color-mix(in_oklab,var(--color-amber-500)_4%,var(--card))] text-amber-900 hover:bg-[color-mix(in_oklab,var(--color-amber-500)_8%,var(--card))] dark:text-amber-100" },
  rose: { color: "text-rose-600 dark:text-rose-400", chip: "border-rose-500/15 hover:border-rose-500/30 bg-[color-mix(in_oklab,var(--color-rose-500)_4%,var(--card))] text-rose-900 hover:bg-[color-mix(in_oklab,var(--color-rose-500)_8%,var(--card))] dark:text-rose-100" },
};

/** Raccourcis colorés du compositeur : ouvrent le formulaire avec le type déjà choisi. */
const RECRUITER_SHORTCUTS = [
  { type: "job", label: "Emploi", icon: BriefcaseBusiness, ...CHIP_TONES.sky },
  { type: "internship", label: "Stage", icon: GraduationCap, ...CHIP_TONES.violet },
  { type: "training", label: "Formation", icon: BookOpen, ...CHIP_TONES.emerald },
  { type: "event", label: "Événement", icon: CalendarDays, ...CHIP_TONES.amber },
];
const CANDIDATE_SHORTCUTS = [
  { type: "job", label: "Recherche d’emploi", icon: BriefcaseBusiness, ...CHIP_TONES.sky },
  { type: "other", label: "Disponibilité", icon: Sparkles, ...CHIP_TONES.violet },
  { type: "service", label: "Service", icon: Wrench, ...CHIP_TONES.emerald },
];

type FeedSortId = "relevance" | "recent" | "popular" | "deadline";
/** Tris du fil, appliqués localement après le filtre (la pertinence garde l’ordre du serveur). */
const FEED_SORTS: { id: FeedSortId; label: string; shortLabel: string; icon: React.ElementType }[] = [
  { id: "relevance", label: "Pertinence", shortLabel: "Pertinence", icon: Sparkles },
  { id: "recent", label: "Plus récentes", shortLabel: "Récentes", icon: Clock },
  { id: "popular", label: "Plus populaires", shortLabel: "Populaires", icon: Flame },
  { id: "deadline", label: "Clôture la plus proche", shortLabel: "Clôture proche", icon: CalendarClock },
];
const FEED_SORT_STORAGE_KEY = "serasera_feed_sort";
const timeOf = (value?: Date | string | null) => (value ? new Date(value).getTime() : 0) || 0;
const engagementOf = (post: NetworkPost) => (post.likesCount ?? 0) + 2 * (post.commentsCount ?? 0) + 3 * (post.sharesCount ?? 0) + (post.viewsCount ?? 0) / 10;
function sortFeedPosts(posts: NetworkPost[], sort: FeedSortId) {
  if (sort === "relevance") return posts;
  const byRecent = (a: NetworkPost, b: NetworkPost) => timeOf(b.createdAt) - timeOf(a.createdAt);
  if (sort === "recent") return [...posts].sort(byRecent);
  if (sort === "popular") return [...posts].sort((a, b) => engagementOf(b) - engagementOf(a) || byRecent(a, b));
  // Clôture proche : candidatures encore ouvertes d’abord (échéance la plus proche), puis le reste par date.
  const now = Date.now();
  const dueOf = (post: NetworkPost) => { const due = timeOf(post.applicationDeadline); return due > now ? due : Number.POSITIVE_INFINITY; };
  return [...posts].sort((a, b) => (dueOf(a) - dueOf(b)) || byRecent(a, b));
}
function readStoredFeedSort(): FeedSortId {
  try {
    const stored = window.localStorage.getItem(FEED_SORT_STORAGE_KEY);
    return FEED_SORTS.some(option => option.id === stored) ? stored as FeedSortId : "relevance";
  } catch { return "relevance"; }
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const utils = trpc.useUtils();
  const postsQuery = trpc.network.posts.useQuery();
  const statsQuery = trpc.network.stats.useQuery();
  const profileQuery = trpc.profile.mine.useQuery(undefined, { enabled: isAuthenticated });
  const suggestionsQuery = trpc.network.suggestedProfiles.useQuery(undefined, { enabled: isAuthenticated });
  // Sondages et études Delphi des groupes : publiés dans le fil, on y répond sur place.
  const collabQuery = trpc.groups.feed.useQuery(undefined, { staleTime: 30_000 });
  const directoryQuery = trpc.directory.forRole.useQuery(undefined, { enabled: isAuthenticated && profileQuery.data?.role === "company" });
  const [applicationTarget, setApplicationTarget] = useState<{ id: number; title: string; requiredDocuments?: NetworkPost["requiredDocuments"]; requiresSalaryExpectation?: boolean } | null>(null);
  const [visiblePostCount, setVisiblePostCount] = useState(NETWORK_PAGE_SIZE);
  const [mobilePanelsOpen, setMobilePanelsOpen] = useState(false);
  const [loadMoreAuthGateOpen, setLoadMoreAuthGateOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogMode, setAuthDialogMode] = useState<AuthDialogMode>("login");
  const [feedFilter, setFeedFilter] = useState<FeedFilterId>("all");
  const leftColumn = useStickyColumn<HTMLElement>();
  const rightColumn = useStickyColumn<HTMLElement>();
  const [feedSort, setFeedSort] = useState<FeedSortId>(() => typeof window === "undefined" ? "relevance" : readStoredFeedSort());
  const refreshLiveData = useCallback(() => { void utils.network.jobs.invalidate(); void utils.network.posts.invalidate(); void utils.network.stats.invalidate(); void utils.network.suggestedProfiles.invalidate(); void utils.profile.jobs.invalidate(); void utils.profile.applications.invalidate(); }, [utils]);
  useLiveNetwork(refreshLiveData);
  // Anciens liens de partage (`/?publication=job-12` ou `announcement-12`) : vers la page de détail.
  useEffect(() => {
    const match = /^(job|announcement)-(\d+)$/.exec(new URLSearchParams(window.location.search).get("publication") ?? "");
    if (match) setLocation(match[1] === "job" ? `/offres/${match[2]}` : `/annonces/${match[2]}`, { replace: true });
  }, [setLocation]);

  const allPosts: NetworkPost[] = postsQuery.data ?? [];
  const feedFilters = FEED_FILTERS.filter(filter => isAuthenticated || !filter.membersOnly);
  const activeFilter = feedFilters.find(filter => filter.id === feedFilter) ?? feedFilters[0];
  const filteredPosts = allPosts.filter(activeFilter.match);
  const posts = sortFeedPosts(filteredPosts, feedSort);
  const visiblePosts = posts.slice(0, visiblePostCount);
  // Rendu progressif : les premières cartes tout de suite, les suivantes pendant les temps
  // morts du navigateur — le fil reste réactif même sur un téléphone modeste.
  const renderBudget = useProgressiveCount(visiblePosts.length, `${feedFilter}:${feedSort}`);
  const renderedPosts = visiblePosts.slice(0, renderBudget);
  const sponsoredPosts = renderedPosts.filter(post => post.isSponsored && post.kind !== "announcement");
  const standardPosts = renderedPosts.filter(post => !post.isSponsored);
  const sponsoredAnnouncements = activeFilter.id === "all" ? allPosts.filter(post => post.kind === "announcement" && post.isSponsored) : [];
  // Sondages et études de mes groupes, et ceux rendus publics : dans le fil « Pour vous » seulement.
  const feedCollabs: CollabFeedItem[] = activeFilter.id === "all" ? collabQuery.data ?? [] : [];
  const hasMorePosts = visiblePosts.length < posts.length;
  const relevantRecruiters = allPosts
    .filter(post => post.kind === "job")
    .filter(post => !post.isAnonymous)
    .filter((post, index, all) => all.findIndex(candidate => (candidate.ownerProfileId ?? candidate.ownerName) === (post.ownerProfileId ?? post.ownerName)) === index)
    .slice(0, 4);
  // Secteurs qui recrutent : nombre d'offres actives par secteur dans le fil.
  const trendingSectors = Object.entries(allPosts.filter(post => post.kind === "job" && post.sector).reduce<Record<string, number>>((acc, post) => { acc[post.sector!] = (acc[post.sector!] ?? 0) + 1; return acc; }, {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const isRecruiter = profileQuery.data?.role === "company";
  const networkComposer = {
    placeholder: "Partagez une offre ou une opportunité",
    publishLabel: isRecruiter ? "Publier une offre" : "Créer une publication",
    searchLabel: isRecruiter ? "Rechercher un talent" : "Rechercher un emploi",
    searchPath: isRecruiter ? "/profil" : "/offres",
  };
  const relevantTalents = directoryQuery.data?.mode === "talents" ? directoryQuery.data.items.slice(0, 3) : [];
  const connectedProfile = profileQuery.data?.role === "company" ? {
    name: profileQuery.data.company?.name || "Votre entreprise",
    subtitle: profileQuery.data.company?.industry || "Partenaire Serasera",
    photoUrl: profileQuery.data.company?.photoUrl,
    role: "company" as const,
    isVerified: profileQuery.data.company?.verificationStatus === "verified",
  } : {
    name: profileQuery.data?.candidate?.fullName || "Votre profil",
    subtitle: profileQuery.data?.candidate?.headline || "Complétez votre profil",
    photoUrl: profileQuery.data?.candidate?.photoUrl,
    role: "candidate" as const,
    isVerified: profileQuery.data?.candidate?.verificationStatus === "verified",
  };
  const suggestedProfilesCount = suggestionsQuery.data?.length ?? 0;
  const suggestedProfilesSection = isAuthenticated && activeFilter.id !== "mine" && (suggestionsQuery.isLoading || (suggestionsQuery.data?.length ?? 0) > 0) ? <section data-testid="network-suggested-profiles" aria-label="Profils suggérés" className="my-2 overflow-hidden rounded-[20px] border border-border/80 bg-card p-3 shadow-xs sm:my-4 sm:p-4">
    <div className="mb-3"><h2 className="text-base font-extrabold tracking-[-.025em] text-foreground"><AccentTitle text="Profils suggérés" /></h2><p className="mt-0.5 text-xs text-muted-foreground">Selon votre secteur, vos compétences et votre localisation.</p></div>
    {suggestionsQuery.isLoading ? <div className="flex gap-2 overflow-hidden"><div className="h-32 min-w-[84%] animate-pulse rounded-2xl bg-secondary/70 sm:min-w-[300px]" /><div className="h-32 min-w-[84%] animate-pulse rounded-2xl bg-secondary/70 sm:min-w-[300px]" /></div> : <Carousel data-testid="network-suggested-profiles-slider" opts={{ align: "start", dragFree: true }} className="relative lg:px-10"><CarouselContent className="-ml-2 touch-pan-x">{suggestionsQuery.data?.map(profile => <CarouselItem key={`${profile.profileType}-${profile.profileId}`} className="basis-full cursor-grab pl-2 active:cursor-grabbing lg:basis-1/2"><article className="h-full rounded-2xl border border-border/75 bg-card p-3 shadow-[0_10px_20px_-20px_rgb(15_23_42_/_0.75)]"><div className="flex min-w-0 items-start gap-2.5"><ProfileAvatar photoUrl={profile.photoUrl} name={profile.name} role={profile.profileType} className="size-11 rounded-xl" /><div className="min-w-0 flex-1"><div className="flex min-w-0 items-center gap-1"><button type="button" onClick={() => setLocation(profile.href)} className="min-w-0 truncate text-left text-sm font-extrabold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{profile.name}</button><ProfileBadge verified={profile.isVerified} userId={profile.userId} /></div><p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">{profile.headline || profile.sector || (profile.profileType === "company" ? "Recruteur Serasera" : "Talent Serasera")}</p></div></div><div className="mt-3 flex min-h-5 items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">{profile.location ? <><MapPin className="size-3.5 shrink-0 text-primary" /><span className="truncate">{profile.location}</span></> : <span className="truncate">{profile.sector || "Membre Serasera"}</span>}</div><div className="mt-3 flex items-center justify-between gap-2"><Button type="button" variant="outline" size="sm" onClick={() => setLocation(profile.href)} className="h-8 rounded-lg border-primary/20 px-2.5 text-xs font-extrabold text-primary hover:bg-primary/10">Voir le profil<ArrowUpRight className="ml-1 size-3" /></Button><FollowProfileButton targetUserId={profile.userId} followed={profile.followedByMe} compact className="h-8 rounded-full" /></div></article></CarouselItem>)}<CarouselItem className="basis-full pl-2 lg:basis-1/2"><article data-testid="network-suggested-profiles-more" className="flex h-full min-h-[164px] flex-col justify-center rounded-2xl border border-dashed border-primary/30 bg-primary/[.045] p-4"><span className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted-foreground">Encore des profils</span><h3 className="mt-2 text-base font-extrabold tracking-[-.025em] text-foreground">Découvrez davantage de profils</h3><Button type="button" variant="outline" size="sm" onClick={() => setLocation("/profil")} className="mt-3 w-fit rounded-lg border-primary/25 px-3 text-xs font-extrabold text-primary hover:bg-primary/10">Voir plus<ArrowUpRight className="ml-1 size-3" /></Button></article></CarouselItem></CarouselContent>{suggestedProfilesCount > 0 && <><CarouselPrevious aria-label="Voir les profils suggérés précédents" className="top-1/2 hidden size-8 border-primary/20 bg-card/95 shadow-sm lg:!left-1 lg:!inline-flex" /><CarouselNext aria-label="Voir les profils suggérés suivants" className="top-1/2 hidden size-8 border-primary/20 bg-card/95 shadow-sm lg:!right-1 lg:!inline-flex" /></>}</Carousel>}
  </section> : null;
  const viewerRole = profileQuery.data?.role;
  // Référence stable : les cartes du fil sont mémoïsées et ne se re-rendent pas pour rien.
  const handleApply = useCallback((post: NetworkPost) => {
    if (!isAuthenticated) return toast.info("Connectez-vous pour déposer votre candidature.");
    if (viewerRole !== "candidate") return toast.error("La candidature est disponible depuis un profil candidat.");
    setApplicationTarget({ id: post.id, title: post.title, requiredDocuments: post.requiredDocuments, requiresSalaryExpectation: post.requiresSalaryExpectation });
  }, [isAuthenticated, viewerRole]);
  // content-visibility : le navigateur ne calcule ni ne peint les publications hors écran.
  const renderFeedPost = (post: NetworkPost, index: number) => <div key={post.feedId} className="animate-rise [contain-intrinsic-size:auto_620px] [content-visibility:auto]" style={{ "--rise-index": index % NETWORK_PAGE_SIZE } as React.CSSProperties}>
    {post.kind === "announcement"
      ? <AnnouncementGigCard post={post} layout="feed" />
      : <NetworkPostCard post={post} onApply={handleApply} />}
  </div>;
  const renderFeedCollab = (item: CollabFeedItem) => <div key={item.key} data-testid={`network-feed-${item.kind}`} className="animate-rise"><CollabFeedCard item={item} /></div>;
  const handleLoadMore = () => {
    if (!isAuthenticated) {
      setLoadMoreAuthGateOpen(true);
      return;
    }
    setVisiblePostCount(count => count + NETWORK_PAGE_SIZE);
  };
  const openAuth = (mode: AuthDialogMode) => {
    setAuthDialogMode(mode);
    setAuthDialogOpen(true);
  };
  const selectFeedFilter = (id: FeedFilterId) => {
    setFeedFilter(id);
    setVisiblePostCount(NETWORK_PAGE_SIZE);
  };
  const selectFeedSort = (id: FeedSortId) => {
    setFeedSort(id);
    setVisiblePostCount(NETWORK_PAGE_SIZE);
    try { window.localStorage.setItem(FEED_SORT_STORAGE_KEY, id); } catch { /* stockage indisponible : tri non mémorisé */ }
  };
  const composerShortcuts = isAuthenticated && !isRecruiter ? CANDIDATE_SHORTCUTS : RECRUITER_SHORTCUTS;
  const cardSurface = "rounded-[22px] border border-border/70 bg-card shadow-[0_1px_2px_rgb(15_23_42_/_0.04),0_12px_32px_-24px_rgb(15_23_42_/_0.35)]";
  const openAuthFromLoadMore = (mode: AuthDialogMode) => {
    setLoadMoreAuthGateOpen(false);
    setAuthDialogMode(mode);
    setAuthDialogOpen(true);
  };

  const feedLoading = postsQuery.isLoading;
  useHeaderActivity("home-feed", feedLoading);

  return (
    <div className="container mx-2 w-auto max-w-[1180px] px-0 py-4 sm:mx-auto sm:w-full sm:px-4">
      <div className="grid min-w-0 items-start gap-2 sm:gap-3 lg:grid-cols-[210px_minmax(0,1fr)_290px]">
        <aside ref={leftColumn.ref} style={leftColumn.style} className="sticky hidden space-y-3 lg:block">
          <section aria-label={isAuthenticated ? "Votre profil" : "Bienvenue sur Serasera"} className={cn("overflow-hidden", cardSurface)}>
            <div className="relative h-16 bg-[var(--hero-from)]"><div aria-hidden="true" className="topo-lines absolute inset-0 text-white opacity-20" /></div>
            <div className="-mt-8 px-4 pb-4 text-center">
              {isAuthenticated ? <ProfileAvatar photoUrl={connectedProfile.photoUrl} name={connectedProfile.name} role={connectedProfile.role} className="relative mx-auto size-16 rounded-2xl text-lg ring-4 ring-card" /> : <span className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-card shadow-sm ring-4 ring-card"><img src="/logo-mark.png" alt="" className="size-11 object-contain" /></span>}
              <p className="mt-2 flex min-w-0 items-center justify-center gap-1 text-[15px] font-extrabold tracking-[-.02em] text-ink"><span className="truncate">{isAuthenticated ? connectedProfile.name : "Bienvenue sur Serasera"}</span>{isAuthenticated && <ProfileBadge verified={connectedProfile.isVerified} userId={user?.id} />}</p>
              <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{isAuthenticated ? connectedProfile.subtitle : "Créez votre profil et laissez les opportunités venir à vous."}</p>
              {isAuthenticated
                ? <Button type="button" variant="outline" onClick={() => setLocation("/compte")} className="mt-3 h-9 w-full rounded-xl text-xs font-bold">Voir mon espace</Button>
                : <div className="mt-3 grid gap-1.5"><Button type="button" onClick={() => openAuth("register")} className="h-9 rounded-xl text-xs font-bold">Créer un compte</Button><Button type="button" variant="outline" onClick={() => openAuth("login")} className="h-9 rounded-xl text-xs font-bold">Se connecter</Button></div>}
            </div>
          </section>
          <section data-testid="network-platform-stats-left" aria-label="Statistiques de la plateforme" className={cn("p-3", cardSurface)}>
            <div className="px-1.5 pt-1"><p className="text-xs font-semibold text-muted-foreground">La plateforme</p><h2 className="text-[15px] font-extrabold tracking-[-.02em] text-ink"><AccentTitle text="Serasera en chiffres" /></h2></div>
            <p className="relative z-10 mt-1 px-1.5 text-xs leading-5 text-muted-foreground">Les opportunités et profils qui font vivre la communauté.</p>
            <div className="relative z-0 mt-2 space-y-2.5">
              <button type="button" onClick={() => setLocation("/offres")} className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BriefcaseBusiness className="size-[18px]" /></span><span className="min-w-0 flex-1"><strong className="font-numeric block text-xl leading-none">{statsQuery.data?.jobs ?? 0}</strong><span className="mt-1 block text-[11px] font-semibold text-muted-foreground">Offres actives</span></span><ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" /></button>
              <button type="button" onClick={() => setLocation("/candidats")} className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><UsersRound className="size-[18px]" /></span><span className="min-w-0 flex-1"><strong className="font-numeric block text-xl leading-none">{statsQuery.data?.candidates ?? 0}</strong><span className="mt-1 block text-[11px] font-semibold text-muted-foreground">Candidats</span></span><ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" /></button>
              <button type="button" onClick={() => setLocation("/recruteurs")} className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400"><Building2 className="size-[18px]" /></span><span className="min-w-0 flex-1"><strong className="font-numeric block text-xl leading-none">{statsQuery.data?.companies ?? 0}</strong><span className="mt-1 block text-[11px] font-semibold text-muted-foreground">Recruteurs</span></span><ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-[opacity,transform] duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" /></button>
            </div>
          </section>
          <nav aria-label="Raccourcis du Réseau" className={cn("p-2", cardSurface)}>
            {[{ href: "/offres", label: "Toutes les offres", icon: Search }, { href: "/annonces", label: "Annonces des talents", icon: Megaphone }, { href: "/secteurs", label: "Explorer les secteurs", icon: Layers }].map(link => <button key={link.href} type="button" onClick={() => setLocation(link.href)} className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm font-semibold text-foreground/85 transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><link.icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />{link.label}</button>)}
          </nav>
        </aside>
        <section className="min-w-0 w-full">
          <div className="mb-4 flex items-center gap-2 px-1 lg:hidden">
            <Sheet open={mobilePanelsOpen} onOpenChange={setMobilePanelsOpen}>
              <SheetTrigger asChild>
                <Button type="button" variant="outline" size="icon" aria-label="Ouvrir les panneaux du Réseau" className="size-9 shrink-0 rounded-xl border-primary/20 bg-card text-primary hover:bg-primary/10"><Menu className="size-4" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[88vw] overflow-y-auto p-0 sm:max-w-md">
                <SheetHeader className="pb-2 pr-12">
                  <SheetTitle>Panneaux Réseau</SheetTitle>
                </SheetHeader>
                <SheetDescription className="border-b border-border/70 px-4 pb-3 text-xs leading-5 text-muted-foreground">Repères de la plateforme, recruteurs et espaces promotionnels.</SheetDescription>
                <div className="space-y-3 p-4 pb-8">
                  <section data-testid="network-platform-stats-mobile" aria-label="Statistiques de la plateforme" className="overflow-hidden rounded-[22px] border border-border/80 bg-card p-4 shadow-[0_12px_28px_-24px_rgb(15_23_42_/_0.7)]">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted-foreground">La plateforme</p><h2 className="mt-1 text-base font-bold tracking-[-.02em] text-ink"><AccentTitle text="Serasera en chiffres" /></h2></div><span className="grid size-9 place-items-center rounded-xl bg-secondary text-muted-foreground"><Sparkles className="size-4" /></span></div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">Les opportunités et profils qui font vivre la communauté.</p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button type="button" onClick={() => { setMobilePanelsOpen(false); setLocation("/offres"); }} className="rounded-xl border border-border/70 bg-secondary/50 p-2 text-center transition-colors hover:border-foreground/15 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><BriefcaseBusiness className="mx-auto size-4 text-primary" /><strong className="mt-1 block text-sm font-extrabold text-foreground">{statsQuery.data?.jobs ?? 0}</strong><span className="block text-[9px] font-bold text-muted-foreground">Offres</span></button>
                      <button type="button" onClick={() => { setMobilePanelsOpen(false); setLocation("/candidats"); }} className="rounded-xl border border-border/70 bg-secondary/50 p-2 text-center transition-colors hover:border-foreground/15 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><UsersRound className="mx-auto size-4 text-primary" /><strong className="mt-1 block text-sm font-extrabold text-foreground">{statsQuery.data?.candidates ?? 0}</strong><span className="block text-[9px] font-bold text-muted-foreground">Candidats</span></button>
                      <button type="button" onClick={() => { setMobilePanelsOpen(false); setLocation("/recruteurs"); }} className="rounded-xl border border-border/70 bg-secondary/50 p-2 text-center transition-colors hover:border-foreground/15 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Building2 className="mx-auto size-4 text-primary" /><strong className="mt-1 block text-sm font-extrabold text-foreground">{statsQuery.data?.companies ?? 0}</strong><span className="block text-[9px] font-bold text-muted-foreground">Recruteurs</span></button>
                    </div>
                    <button type="button" onClick={() => setLocation("/offres")} className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">Explorer les opportunités <ArrowUpRight className="size-3.5" /></button>
                  </section>
                  <section aria-label="Repères du Réseau" className="rounded-[22px] border border-border/80 bg-card p-4 shadow-[0_12px_28px_-24px_rgb(15_23_42_/_0.7)]">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted-foreground">À découvrir</p><h2 className="mt-1 text-base font-bold tracking-[-.02em] text-ink"><AccentTitle text="En un regard" /></h2></div><Sparkles className="size-4 text-primary" /></div>
                    {isAuthenticated && <button type="button" onClick={() => setLocation("/compte")} className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[.045] p-3 text-left"><ProfileAvatar photoUrl={connectedProfile.photoUrl} name={connectedProfile.name} role={connectedProfile.role} className="size-10 rounded-xl" /><span className="min-w-0 flex-1"><span className="block text-[10px] font-extrabold uppercase tracking-[.1em] text-primary">Votre profil</span><span className="mt-0.5 flex min-w-0 items-center gap-1"><span className="truncate text-sm font-extrabold text-foreground">{connectedProfile.name}</span><ProfileBadge verified={connectedProfile.isVerified} userId={user?.id} className="[&>svg]:size-3.5" /></span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{connectedProfile.subtitle}</span></span><ArrowUpRight className="size-4 shrink-0 text-primary" /></button>}
                    <div className="mt-4 border-t border-border/70 pt-4"><h3 className="text-sm font-extrabold text-foreground">{isRecruiter ? "Talents pertinents" : "Recruteurs pertinents"}</h3>{isRecruiter ? (relevantTalents.length ? <div className="mt-2 space-y-1">{relevantTalents.map(talent => <button type="button" key={talent.id} onClick={() => setLocation(`/annuaire/candidate/${talent.id}`)} className="flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left"><ProfileAvatar photoUrl={talent.photoUrl} name={talent.fullName} role="candidate" className="size-9 rounded-xl" /><span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1"><span className="truncate text-xs font-extrabold text-foreground">{talent.fullName}</span><ProfileBadge verified={talent.isVerified} userId={talent.userId} /></span><span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{talent.headline || talent.sector || talent.location || "Talent Serasera"}</span></span><ArrowUpRight className="size-3.5 shrink-0 text-primary" /></button>)}</div> : <p className="mt-2 text-xs leading-5 text-muted-foreground">Les talents correspondant à votre recherche apparaîtront ici.</p>) : (relevantRecruiters.length ? <div className="mt-2 space-y-1">{relevantRecruiters.map(recruiter => <button type="button" key={recruiter.feedId} onClick={() => setLocation(recruiter.ownerProfileId ? `/annuaire/company/${recruiter.ownerProfileId}` : "/annuaire")} className="flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left"><ProfileAvatar photoUrl={recruiter.ownerPhotoUrl} name={recruiter.ownerName} role="company" className="size-9 rounded-xl" /><span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1"><span className="truncate text-xs font-extrabold text-foreground">{recruiter.ownerName}</span><ProfileBadge verified={recruiter.ownerVerificationStatus === "verified"} userId={recruiter.ownerUserId} /></span><span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{recruiter.ownerSubtitle || recruiter.sector || "Recruteur Serasera"}</span></span><ArrowUpRight className="size-3.5 shrink-0 text-primary" /></button>)}</div> : <p className="mt-2 text-xs leading-5 text-muted-foreground">Les recruteurs ayant une offre active apparaîtront ici.</p>)}<button type="button" onClick={() => setLocation("/annuaire")} className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">{isRecruiter ? "Voir les talents" : "Voir les recruteurs"} <ArrowUpRight className="size-3.5" /></button></div>
                  </section>
                  <section aria-label="Espaces promotionnels Réseau" className="rounded-[22px] border border-primary/20 bg-primary/[.045] p-4"><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted-foreground">Visibilité</p><h2 className="mt-2 text-sm font-extrabold text-foreground"><AccentTitle text="Mettez une opportunité en avant" /></h2><p className="mt-1.5 text-xs leading-5 text-muted-foreground">Donnez plus de visibilité à votre offre auprès des talents pertinents.</p><button type="button" onClick={() => setLocation("/creer")} className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">Créer une opportunité <ArrowUpRight className="size-3.5" /></button></section>
                  <InstitutionalLinks />
                </div>
              </SheetContent>
            </Sheet>
            <h1 className="font-display text-xl font-extrabold tracking-[-.04em] text-foreground"><AccentTitle text="Votre fil d’opportunités" /></h1>
          </div>
          <OpportunityHub isAuthenticated={isAuthenticated} isRecruiter={isRecruiter} profile={connectedProfile} composer={networkComposer} shortcuts={composerShortcuts} />
          <FeedFilterTabs filters={feedFilters} active={activeFilter.id} counts={Object.fromEntries(feedFilters.map(filter => [filter.id, filter.id === "all" ? allPosts.length : allPosts.filter(filter.match).length])) as Record<FeedFilterId, number>} onSelect={selectFeedFilter} sort={feedSort} onSortChange={selectFeedSort} />
          <SponsoredAnnouncementsRail posts={sponsoredAnnouncements} />
          <div className="space-y-2 sm:space-y-4" aria-busy={feedLoading}>{feedLoading ? <FeedSkeleton /> : posts.length || feedCollabs.length ? <>{sponsoredPosts.map(renderFeedPost)}{suggestedProfilesSection}{interleaveFeed(standardPosts.map(renderFeedPost), feedCollabs.map(renderFeedCollab))}</> : activeFilter.id === "mine" ? <EmptyState icon={Layers} title="Aucune publication en ligne" description="Vos offres, événements, formations et annonces publiés apparaîtront ici. Les brouillons et publications clôturées restent dans Mon compte." action={<div className="flex flex-wrap justify-center gap-2"><Button onClick={() => setLocation("/creer")} className="rounded-xl">Créer une publication</Button><Button variant="outline" onClick={() => setLocation("/compte?tab=offers")} className="rounded-xl">Gérer mes publications</Button></div>} /> : allPosts.length ? <EmptyState icon={Layers} title="Rien dans cette catégorie pour le moment" description="Les nouvelles publications apparaîtront ici dès leur mise en ligne." action={<Button variant="outline" onClick={() => selectFeedFilter("all")} className="rounded-xl">Voir tout le fil</Button>} /> : <EmptyState icon={BriefcaseBusiness} title="Le Réseau attend sa première publication" description="Partagez une offre ou une recherche : elle apparaîtra ici instantanément avec votre profil." action={<Button onClick={() => setLocation("/creer")} className="rounded-xl">Créer une publication</Button>} />}</div>
          {posts.length > 0 && <div className="mt-6 flex flex-col items-center gap-3 border-t border-border/70 pt-5">
            {hasMorePosts ? <Button type="button" variant="outline" className="min-w-36 rounded-xl border-primary/25 bg-card font-extrabold text-primary hover:bg-primary/10" onClick={handleLoadMore}>Voir plus</Button> : <p data-testid="network-feed-end" className="text-center text-xs font-semibold text-muted-foreground">Vous avez atteint la fin de la liste.</p>}
            <p className="text-center text-[11px] font-medium text-muted-foreground">{Math.min(visiblePosts.length, posts.length)} publication{Math.min(visiblePosts.length, posts.length) > 1 ? "s" : ""} affichée{Math.min(visiblePosts.length, posts.length) > 1 ? "s" : ""} sur {posts.length}</p>
          </div>}
        </section>
        <aside ref={rightColumn.ref} style={rightColumn.style} className="sticky hidden space-y-3 lg:block">
          <section aria-label={isRecruiter ? "Talents pertinents" : "Recruteurs pertinents"} className={cn("p-4", cardSurface)}>
            <div className="flex items-center justify-between gap-2"><h2 className="text-[15px] font-extrabold tracking-[-.02em] text-ink"><AccentTitle text={isRecruiter ? "Talents pertinents" : "Recruteurs pertinents"} /></h2>{isRecruiter ? <UsersRound className="size-4 text-muted-foreground" /> : <Building2 className="size-4 text-muted-foreground" />}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">{isRecruiter ? "Des profils proches de vos offres." : "À suivre pour ne rien manquer."}</p>
            {isRecruiter ? (relevantTalents.length ? <div className="mt-3 space-y-1">{relevantTalents.map(talent => <button type="button" key={talent.id} onClick={() => setLocation(`/annuaire/candidate/${talent.id}`)} className="flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ProfileAvatar photoUrl={talent.photoUrl} name={talent.fullName} role="candidate" className="size-10 rounded-full" /><span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1"><span className="truncate text-sm font-bold text-foreground">{talent.fullName}</span><ProfileBadge verified={talent.isVerified} userId={talent.userId} /></span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{talent.headline || talent.sector || talent.location || "Talent Serasera"}</span></span><ChevronRight className="size-4 shrink-0 text-muted-foreground" /></button>)}</div> : <p className="mt-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-xs leading-5 text-muted-foreground">Les talents correspondant à votre recherche apparaîtront ici.</p>) : (relevantRecruiters.length ? <div className="mt-3 space-y-1">{relevantRecruiters.map(recruiter => <div key={recruiter.feedId} className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-secondary/70"><button type="button" onClick={() => setLocation(recruiter.ownerProfileId ? `/annuaire/company/${recruiter.ownerProfileId}` : "/annuaire")} className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ProfileAvatar photoUrl={recruiter.ownerPhotoUrl} name={recruiter.ownerName} role="company" className="size-10 rounded-xl" /><span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1"><span className="truncate text-sm font-bold text-foreground">{recruiter.ownerName}</span><ProfileBadge verified={recruiter.ownerVerificationStatus === "verified"} userId={recruiter.ownerUserId} /></span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{recruiter.ownerSubtitle || recruiter.sector || "Recruteur Serasera"}</span></span></button>{recruiter.ownerUserId && !recruiter.isOwnedByMe && <FollowProfileButton targetUserId={recruiter.ownerUserId} followed={recruiter.followedByMe ?? false} compact className="h-8 rounded-full px-2.5" />}</div>)}</div> : <p className="mt-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-xs leading-5 text-muted-foreground">Les recruteurs ayant une offre active apparaîtront ici.</p>)}
            <button type="button" onClick={() => setLocation("/annuaire")} className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/75">{isRecruiter ? "Voir les talents" : "Voir les recruteurs"} <ChevronRight className="size-3.5" /></button>
          </section>
          {trendingSectors.length > 0 && <section aria-label="Secteurs qui recrutent" className={cn("p-4", cardSurface)}>
            <div className="flex items-center justify-between gap-2"><h2 className="text-[15px] font-extrabold tracking-[-.02em] text-ink"><AccentTitle text="Secteurs qui recrutent" /></h2><TrendingUp className="size-4 text-muted-foreground" /></div>
            <ol className="mt-3 space-y-1">{trendingSectors.map(([sector, count], index) => <li key={sector}><button type="button" onClick={() => setLocation(`/offres?sector=${encodeURIComponent(sector)}`)} className="group flex w-full items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition-colors hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="grid size-6 shrink-0 place-items-center rounded-md bg-secondary text-[11px] font-bold text-muted-foreground tabular-nums">{index + 1}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground group-hover:text-primary">{sector}</span><span className="shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">{count} offre{count > 1 ? "s" : ""}</span></button></li>)}</ol>
          </section>}
          <section aria-label="Annonce sponsorisée : mise en avant d’offre" className="relative isolate overflow-hidden rounded-[22px] bg-[var(--hero-from)] p-4 text-white [--title-accent:color-mix(in_oklab,white_68%,var(--hero-from))]"><div aria-hidden="true" className="topo-lines absolute -right-10 -top-10 -z-10 h-[160%] w-[90%] text-white opacity-[.14]" /><span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em]"><Megaphone className="size-3" />Sponsorisé</span><h2 className="mt-3 text-[15px] font-extrabold tracking-[-.02em]"><AccentTitle text="Donnez plus de visibilité à votre offre" /></h2><p className="mt-1.5 text-xs leading-5 text-white/80">Mettez une opportunité en avant auprès des talents qui correspondent à vos besoins.</p><button type="button" onClick={() => setLocation("/creer")} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[color:var(--hero-to)] transition-transform duration-150 ease-[var(--ease-out)] hover:-translate-y-px">Publier une offre <ArrowUpRight className="size-3.5" /></button></section>
          <section aria-label="Emplacement publicitaire Serasera" className="rounded-[22px] border border-dashed border-border bg-card/60 p-4"><p className="text-xs font-semibold text-muted-foreground">Espace promotionnel</p><h2 className="mt-1 text-sm font-extrabold tracking-[-.02em]"><AccentTitle text="Votre entreprise ici" /></h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Présentez votre marque employeur au sein du Réseau Serasera.</p><button type="button" onClick={() => setLocation("/creer")} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/75">Créer une opportunité <ChevronRight className="size-3.5" /></button></section>
          <InstitutionalLinks />
        </aside>
      </div>
      <ApplicationSheet job={applicationTarget} onOpenChange={open => { if (!open) setApplicationTarget(null); }} />
      <Dialog open={loadMoreAuthGateOpen} onOpenChange={setLoadMoreAuthGateOpen}>
        <DialogContent data-testid="network-load-more-auth-gate" className="dialog-close-light max-h-[calc(100dvh-1.5rem)] gap-0 overflow-y-auto overscroll-contain rounded-[22px] border-border p-0 sm:max-w-[440px]">
          <HeroBand eyebrow="Réseau Serasera" className="pr-12 sm:pr-14">
            <DialogTitle className={HERO_TITLE_CLASS}><AccentTitle text="Continuez avec Serasera" accent="Serasera" /></DialogTitle>
            <DialogDescription className={HERO_TEXT_CLASS}>Connectez-vous ou inscrivez-vous gratuitement pour voir davantage de publications et profiter pleinement du Réseau.</DialogDescription>
          </HeroBand>
          <HeroOverlap cardClassName="space-y-3 p-3 sm:p-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <Button type="button" variant="outline" onClick={() => openAuthFromLoadMore("login")} className="h-11 rounded-xl font-bold">Se connecter</Button>
              <Button type="button" onClick={() => openAuthFromLoadMore("register")} className="h-11 rounded-xl font-bold"><UserPlus className="size-4" />Créer un compte</Button>
            </div>
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-muted-foreground"><UsersRound className="size-3.5 text-primary" />Gratuit · Candidats et recruteurs · Google ou e-mail</p>
          </HeroOverlap>
        </DialogContent>
      </Dialog>
      {authDialogOpen && <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode={authDialogMode} />}
    </div>
  );
}

/** Carrousel auto-défilant des annonces candidat sponsorisées : 2 colonnes sur grand écran, 1 sur mobile. */
function SponsoredAnnouncementsRail({ posts }: { posts: NetworkPost[] }) {
  const [, setLocation] = useLocation();
  const [api, setApi] = useState<CarouselApi>();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!api || paused || posts.length < 2) return;
    const timer = setInterval(() => { if (api.canScrollNext()) api.scrollNext(); else api.scrollTo(0); }, 4500);
    return () => clearInterval(timer);
  }, [api, paused, posts.length]);
  if (!posts.length) return null;
  return <section data-testid="network-sponsored-announcements" aria-label="Prestations et annonces sponsorisées" className="mb-2 overflow-hidden rounded-[20px] border border-border/80 bg-card p-3 shadow-xs sm:mb-4 sm:p-4">
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-muted-foreground">Talents disponibles</p>
        <h2 className="mt-0.5 text-base font-extrabold tracking-[-.025em] text-foreground"><AccentTitle text="Prestations &amp; annonces des candidats" /></h2>
      </div>
      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[.08em] text-primary">Sponsorisé</span>
    </div>
    <Carousel setApi={setApi} opts={{ align: "start", loop: true }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="relative">
      <CarouselContent className="-ml-3">
        {posts.map(post => <CarouselItem key={post.feedId} className="basis-full pl-3 sm:basis-1/2"><AnnouncementGigCard post={post} showStats={false} /></CarouselItem>)}
        <CarouselItem className="basis-full pl-3 sm:basis-1/2">
          <button type="button" onClick={() => setLocation("/creer")} className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/35 bg-primary/[.05] p-5 text-center text-primary transition-colors hover:bg-primary/[.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="grid size-11 place-items-center rounded-2xl bg-primary/12"><Megaphone className="size-5" /></span>
            <span className="text-sm font-extrabold">Mettez votre annonce en avant</span>
            <span className="max-w-[220px] text-[11px] font-medium leading-4 text-muted-foreground">Sponsorisez votre annonce 7 jours et apparaissez dans cet espace « Talents disponibles ».</span>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold">Publier une annonce <ArrowUpRight className="size-3.5" /></span>
          </button>
        </CarouselItem>
      </CarouselContent>
      <CarouselPrevious aria-label="Annonces sponsorisées précédentes" className="left-0 z-10 mx-0 size-8 border-primary/20 bg-card/95 text-primary shadow-md" />
      <CarouselNext aria-label="Annonces sponsorisées suivantes" className="right-0 z-10 mx-0 size-8 border-primary/20 bg-card/95 text-primary shadow-md" />
    </Carousel>
  </section>;
}

const HERO_CATEGORY_SLUGS = ["emplois", "stages", "formations", "evenements", "services"];
const HERO_CATEGORY_TONES: Record<string, { color: string; chip: string }> = {
  emplois: CHIP_TONES.sky,
  stages: CHIP_TONES.violet,
  formations: CHIP_TONES.emerald,
  evenements: CHIP_TONES.amber,
  services: CHIP_TONES.rose,
};
type HubMode = "search" | "publish";

/**
 * Bloc d’accueil unique du fil : bandeau de marque + formulaire qui le chevauche,
 * avec un sélecteur « Rechercher / Publier ». Une seule rangée de champ et une seule
 * rangée de raccourcis, adaptées au mode choisi.
 */
function OpportunityHub({ isAuthenticated, isRecruiter, profile, composer: networkComposer, shortcuts }: {
  isAuthenticated: boolean;
  isRecruiter: boolean;
  profile: { name: string; photoUrl?: string | null; role: "company" | "candidate" };
  composer: { placeholder: string; publishLabel: string; searchLabel: string; searchPath: string };
  shortcuts: { type: string; label: string; icon: React.ElementType; color: string; chip: string }[];
}) {
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<HubMode>(isRecruiter ? "publish" : "search");
  const [term, setTerm] = useState("");
  const firstName = isAuthenticated && !profile.name.startsWith("Votre ") ? profile.name.trim().split(/\s+/)[0] : null;
  const eyebrow = isAuthenticated ? (firstName ? `Bonjour ${firstName}` : "Bon retour sur Serasera") : "Le réseau des opportunités à Madagascar";
  const title = isRecruiter ? "Trouvez les talents qu’il vous faut" : isAuthenticated ? "Vos opportunités du moment" : "Votre prochaine opportunité ici";
  const categories = OFFER_CATEGORIES.filter(category => HERO_CATEGORY_SLUGS.includes(category.slug));
  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    if (!query) return setLocation(networkComposer.searchPath);
    setLocation(`${isRecruiter ? "/candidats" : "/offres"}?q=${encodeURIComponent(query)}`);
  };
  const modes: { id: HubMode; label: string; shortLabel: string; icon: React.ElementType }[] = [
    { id: "search", label: networkComposer.searchLabel, shortLabel: "Rechercher", icon: Search },
    { id: "publish", label: networkComposer.publishLabel, shortLabel: "Publier", icon: Plus },
  ];
  const chip = "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <section data-testid="network-composer" aria-label="Partager ou rechercher une opportunité" className="animate-rise relative isolate mb-2 overflow-hidden rounded-[20px] border border-border bg-card sm:mb-4">
    <HeroBand data-testid="network-welcome-hero" eyebrow={eyebrow}>
      <h2 className="mt-1 max-w-[24ch] font-display text-[22px] font-extrabold leading-tight tracking-[-.035em] sm:text-[28px]"><AccentTitle text={title} /></h2>
    </HeroBand>
    <HeroOverlap>
        <div role="tablist" aria-label="Que souhaitez-vous faire ?" className="relative mb-2 grid grid-cols-2 rounded-full bg-secondary p-1 sm:inline-grid sm:min-w-[22rem]">
          <span aria-hidden="true" className={cn("absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card shadow-sm ring-1 ring-border transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none", mode === "publish" && "translate-x-full")} />
          {modes.map(option => <button key={option.id} type="button" role="tab" aria-selected={mode === option.id} onClick={() => setMode(option.id)} className={cn("relative inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm", mode === option.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}><option.icon className="size-4 shrink-0" /><span className="truncate sm:hidden">{option.shortLabel}</span><span className="hidden truncate sm:inline">{option.label}</span></button>)}
        </div>
        {mode === "search" ? <form onSubmit={submitSearch} role="search" className="flex items-center gap-1.5 rounded-full border border-input bg-background p-1 pl-3.5 transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          <input value={term} onChange={event => setTerm(event.target.value)} aria-label={networkComposer.searchLabel} placeholder={isRecruiter ? "Métier, compétence, ville…" : "Métier, entreprise, ville…"} className="h-9 min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground" />
          <Button type="submit" className="h-9 shrink-0 rounded-full px-4 text-sm font-bold">Rechercher</Button>
        </form> : <div className="flex items-center gap-2">
          {isAuthenticated ? <ProfileAvatar photoUrl={profile.photoUrl} name={profile.name} role={profile.role} className="size-11 rounded-full" /> : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary"><img src="/logo-mark.png" alt="" className="size-7 object-contain" /></span>}
          <button type="button" onClick={() => setLocation("/creer")} aria-label={networkComposer.publishLabel} className="group relative flex w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <span className="flex min-h-11 w-full items-center gap-2.5 rounded-full border border-input bg-background px-2 pr-11 text-sm font-medium text-muted-foreground transition-colors duration-200 group-hover:border-primary/40 group-hover:text-foreground"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105"><Plus className="size-4" /></span><span className="truncate">{networkComposer.placeholder}</span></span>
            <ArrowUpRight className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-all duration-200 group-hover:-translate-y-[calc(50%+2px)] group-hover:translate-x-0.5 group-hover:text-primary" />
          </button>
        </div>}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto px-0.5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {mode === "search"
            ? categories.map(category => { const Icon = OFFER_CATEGORY_ICONS[category.slug] ?? BriefcaseBusiness; const tone = HERO_CATEGORY_TONES[category.slug] ?? CHIP_TONES.sky; return <button key={category.slug} type="button" onClick={() => setLocation(`/offres/${category.slug}`)} className={cn(chip, tone.chip)}><Icon aria-hidden="true" className={cn("size-4", tone.color)} />{category.label}</button>; })
            : shortcuts.map(shortcut => <button key={shortcut.type} type="button" onClick={() => setLocation(`/creer?type=${shortcut.type}`)} className={cn(chip, shortcut.chip)}><shortcut.icon className={cn("size-4", shortcut.color)} />{shortcut.label}</button>)}
        </div>
    </HeroOverlap>
  </section>;
}

/** Squelette du fil pendant le premier chargement : la mise en page apparaît tout de suite. */
function FeedSkeleton() {
  return <div role="status" aria-label="Actualisation du Réseau Serasera…" className="space-y-2 sm:space-y-4">
    {[0, 1, 2].map(index => <div key={index} className="overflow-hidden rounded-[22px] border border-border/70 bg-card p-4 sm:p-5">
      <div className="flex items-center gap-3"><div className="size-12 animate-pulse rounded-xl bg-secondary" /><div className="flex-1 space-y-2"><div className="h-3.5 w-40 animate-pulse rounded-full bg-secondary" /><div className="h-3 w-28 animate-pulse rounded-full bg-secondary/80" /></div></div>
      <div className="mt-4 h-52 animate-pulse rounded-2xl bg-secondary/70" />
      <div className="mt-4 flex gap-3"><div className="h-8 w-20 animate-pulse rounded-lg bg-secondary" /><div className="h-8 w-24 animate-pulse rounded-lg bg-secondary" /><div className="ml-auto h-8 w-24 animate-pulse rounded-lg bg-secondary" /></div>
    </div>)}
  </div>;
}

/**
 * Barre du fil : onglets de filtre (indicateur unique qui glisse sous l’onglet actif,
 * flèches pour faire défiler les filtres masqués) et menu de tri à droite.
 */
function FeedFilterTabs({ filters, active, counts, onSelect, sort, onSortChange }: { filters: typeof FEED_FILTERS; active: FeedFilterId; counts: Record<FeedFilterId, number>; onSelect: (id: FeedFilterId) => void; sort: FeedSortId; onSortChange: (id: FeedSortId) => void }) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<FeedFilterId, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });
  const countsKey = filters.map(filter => `${filter.id}:${counts[filter.id]}`).join(",");
  const updateOverflow = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const left = list.scrollLeft > 2;
    const right = list.scrollLeft + list.clientWidth < list.scrollWidth - 2;
    setOverflow(current => current.left === left && current.right === right ? current : { left, right });
  }, []);
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabRefs.current[active];
      if (tab) setIndicator(current => current && current.left === tab.offsetLeft && current.width === tab.offsetWidth ? current : { left: tab.offsetLeft, width: tab.offsetWidth });
      updateOverflow();
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // Les compteurs changent la largeur des onglets : on remesure quand leurs valeurs changent.
  }, [active, countsKey, updateOverflow]);
  useEffect(() => {
    // L’onglet choisi reste entièrement visible (ex. sélection au clavier ou depuis un autre bouton).
    const list = listRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab) return;
    const margin = 40;
    if (tab.offsetLeft < list.scrollLeft + margin) list.scrollTo({ left: Math.max(0, tab.offsetLeft - margin), behavior: "smooth" });
    else if (tab.offsetLeft + tab.offsetWidth > list.scrollLeft + list.clientWidth - margin) list.scrollTo({ left: tab.offsetLeft + tab.offsetWidth - list.clientWidth + margin, behavior: "smooth" });
  }, [active]);
  const scrollTabs = (direction: -1 | 1) => {
    const list = listRef.current;
    if (list) list.scrollBy({ left: direction * Math.max(160, list.clientWidth * 0.6), behavior: "smooth" });
  };
  const currentSort = FEED_SORTS.find(option => option.id === sort) ?? FEED_SORTS[0];
  const arrowButton = "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 place-items-center rounded-full border border-border bg-card text-foreground shadow-sm transition-[opacity,color,background-color] duration-200 hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <div data-testid="feed-toolbar" className="mb-2 flex items-center gap-1 rounded-2xl border border-border/70 bg-card p-1 shadow-xs sm:mb-4">
    <div className="relative min-w-0 flex-1">
      <div ref={listRef} onScroll={updateOverflow} role="tablist" aria-label="Filtrer le fil" className="relative flex gap-1 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {indicator && <span aria-hidden="true" className="absolute inset-y-0 left-0 rounded-xl bg-primary/10 transition-[transform,width] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none" style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }} />}
        {filters.map(filter => {
          const selected = filter.id === active;
          return <React.Fragment key={filter.id}>{filter.membersOnly && <span aria-hidden="true" className="my-2 w-px shrink-0 bg-border" />}<button ref={element => { tabRefs.current[filter.id] = element; }} type="button" role="tab" aria-selected={selected} onClick={() => onSelect(filter.id)} className={cn("relative shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
            <span className="relative inline-flex items-center gap-1.5">{filter.label}<span className={cn("rounded-full px-1.5 text-[10px] font-bold tabular-nums transition-colors duration-200", selected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>{counts[filter.id]}</span></span>
          </button></React.Fragment>;
        })}
      </div>
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 left-0 w-12 rounded-l-xl bg-gradient-to-r from-card via-card/80 to-transparent transition-opacity duration-200", overflow.left ? "opacity-100" : "opacity-0")} />
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 right-0 w-12 rounded-r-xl bg-gradient-to-l from-card via-card/80 to-transparent transition-opacity duration-200", overflow.right ? "opacity-100" : "opacity-0")} />
      <button type="button" data-testid="feed-filters-prev" aria-label="Filtres précédents" tabIndex={overflow.left ? 0 : -1} onClick={() => scrollTabs(-1)} className={cn(arrowButton, "left-0.5", overflow.left ? "opacity-100" : "pointer-events-none opacity-0")}><ChevronLeft className="size-4" /></button>
      <button type="button" data-testid="feed-filters-next" aria-label="Filtres suivants" tabIndex={overflow.right ? 0 : -1} onClick={() => scrollTabs(1)} className={cn(arrowButton, "right-0.5", overflow.right ? "opacity-100" : "pointer-events-none opacity-0")}><ChevronRight className="size-4" /></button>
    </div>
    <span aria-hidden="true" className="mx-0.5 h-6 w-px shrink-0 bg-border" />
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button type="button" data-testid="feed-sort-trigger" aria-label={`Trier le fil : ${currentSort.label}`} className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-secondary", sort === "relevance" ? "text-muted-foreground hover:text-foreground" : "text-primary")}>
          <ArrowDownUp aria-hidden="true" className="size-4" /><span className="hidden md:inline">{currentSort.shortLabel}</span><ChevronDown aria-hidden="true" className="size-3.5 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">Trier le fil</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={value => onSortChange(value as FeedSortId)}>
          {FEED_SORTS.map(option => <DropdownMenuRadioItem key={option.id} value={option.id} className="gap-2 font-semibold"><option.icon aria-hidden="true" className="size-4 text-muted-foreground" />{option.label}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>;
}

/** Sous l’en-tête fixe (64 px) avec 16 px d’air ; même marge en bas de l’écran. */
const STICKY_COLUMN_TOP = 80;
const STICKY_COLUMN_BOTTOM_GAP = 16;

/**
 * Colonne latérale collante : elle reste sous l’en-tête si elle tient à l’écran ; sinon elle
 * défile jusqu’à montrer son bas puis s’arrête, pour garder visibles ses derniers panneaux
 * (chiffres et raccourcis à gauche, liens institutionnels à droite).
 */
function useStickyColumn<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [top, setTop] = useState(STICKY_COLUMN_TOP);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setTop(Math.min(STICKY_COLUMN_TOP, window.innerHeight - element.offsetHeight - STICKY_COLUMN_BOTTOM_GAP));
    update();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(element);
    window.addEventListener("resize", update);
    return () => { observer?.disconnect(); window.removeEventListener("resize", update); };
  }, []);
  return { ref, style: { top } as React.CSSProperties };
}

const PROGRESSIVE_FIRST_BATCH = 6;
const PROGRESSIVE_NEXT_BATCH = 4;

/**
 * Nombre d’éléments à rendre, augmenté par lots pendant les temps morts du navigateur
 * (`requestIdleCallback`, repli `setTimeout`). `resetKey` repart du premier lot (changement de filtre).
 */
function useProgressiveCount(total: number, resetKey: string) {
  const [count, setCount] = useState(PROGRESSIVE_FIRST_BATCH);
  useEffect(() => { setCount(PROGRESSIVE_FIRST_BATCH); }, [resetKey]);
  useEffect(() => {
    if (count >= total) return;
    const win = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (handle: number) => void };
    const grow = () => setCount(current => current + PROGRESSIVE_NEXT_BATCH);
    if (win.requestIdleCallback) {
      const handle = win.requestIdleCallback(grow, { timeout: 300 });
      return () => win.cancelIdleCallback?.(handle);
    }
    const handle = window.setTimeout(grow, 32);
    return () => window.clearTimeout(handle);
  }, [count, total]);
  return Math.min(count, total);
}
