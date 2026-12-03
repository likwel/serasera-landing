import { Button } from "@/components/ui/button";
import { openDemoApplyDialog } from "@/components/DemoApplyDialog";
import { AccentTitle, HeroBand, HeroOverlap } from "@/components/HeroBand";
import { PaymentCheckoutProvider, usePaymentCheckout } from "@/components/payments/PaymentCheckout";
import { SPONSORSHIP_ACTION_LABELS, sponsorshipAction } from "@/lib/sponsorship";
import { CardRibbon, type RibbonTone } from "@/components/CardRibbon";
import { KeyInfoChips, type InfoChip } from "@/components/KeyInfoChips";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createPortal } from "react-dom";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { mediaUrl } from "@/lib/media";
import { downloadBlob, imageFileName, nodeToPng, shareImageBlob, urlToImageBlob } from "@/lib/post-image";
import { EventPoster } from "@/components/EventPoster";
import { HeaderProgressBar } from "@/components/HeaderProgressBar";
import { MessagingProvider, useMessaging } from "@/components/messaging/MessagingProvider";

/** Bulle de messagerie chargée à la demande (hors du paquet principal). */
const MessengerBubble = React.lazy(() => import("@/components/messaging/MessengerBubble"));
/** Partage d’une publication dans une discussion (chargé à l’ouverture). */
const ShareToChatDialog = React.lazy(() => import("@/components/messaging/ShareToChatDialog"));
import { OFFER_CATEGORIES } from "@/lib/offers";
import { cn, nameHue, truncateDisplayName } from "@/lib/utils";
import {
  Activity,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  BarChart3,
  Bell,
  Blend,
  BookOpen,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clipboard,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleUserRound,
  Download,
  ImageUp,
  BadgeDollarSign,
  Receipt,
  ListChecks,
  FileText,
  GraduationCap,
  Award,
  Eye,
  FilePenLine,
  Heart,
  Home,
  Layers,
  MapPin,
  MessageCircle,
  MousePointerClick,
  MoreHorizontal,
  Pencil,
  LogOut,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Siren,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  UserRound,
  UsersRound,
  X,
  ZoomIn,
  ZoomOut,
  Wrench,
  Truck,
  ShoppingBag,
  HeartPulse,
  MonitorSmartphone,
  Landmark,
  Wifi,
  Megaphone,
  FlaskConical,
  Sprout,
  Zap,
  Factory,
  Scale,
  Laptop,
  Wallet,
  CalendarClock,
  CalendarCheck,
  Mail,
  CheckCheck,
  BellOff,
  Star,
  Info,
  Wand2,
  Ticket,
  Store,
  Target,
  HandCoins,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const OFFER_CATEGORY_ICONS: Record<string, LucideIcon> = {
  emplois: BriefcaseBusiness,
  stages: GraduationCap,
  formations: BookOpen,
  evenements: CalendarDays,
  services: Wrench,
  autres: Sparkles,
};
import { useLocation } from "wouter";
import { navigate } from "wouter/use-browser-location";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLiveNetwork } from "@/hooks/useLiveNetwork";
import { HeaderPreferencesMenu } from "@/components/HeaderPreferencesMenu";
import { NotificationBell } from "@/components/notifications/NotificationCenter";
import { formatRelativeDate } from "@/lib/relative-date";
export { formatRelativeDate };
import { getGuestViewerId } from "@/lib/guest-viewer";
import { defaultServiceTemplate, normalizeCardOptions, normalizeCardTemplate, templatePalette } from "@shared/post-card-template";
import { posterContact } from "@shared/poster-contact";
import { PublicationPosterCard } from "@/components/PublicationPosterCard";
import { isValidCardAccent, resolveSectorCardPreset } from "@shared/publication-card";
import { ANNOUNCEMENT_TYPES, POST_TYPE_LABELS, POST_TYPES, announcementTypeLabel, type PostType } from "@shared/post-types";
import type { JobRequiredDocumentKind } from "@shared/application-files";
import type { PublicationCardTemplate, PublicationMode } from "@shared/post-card-template";
import { AuthDialog, CookieConsentBanner, GuestInviteDialog, WelcomeDialog, type AuthDialogMode } from "@/components/visitor-access";

export type JobListing = {
  id: number;
  title: string;
  summary: string;
  postType: PostType;
  sector: string;
  skills?: string[];
  location: string;
  workMode: "remote" | "hybrid" | "onsite";
  contractType: "cdi" | "cdd" | "freelance" | "stage" | "alternance" | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  eventStartAt?: Date | string | null;
  eventEndAt?: Date | string | null;
  capacity?: number | null;
  ticketPrice?: number | null;
  ticketsSold?: number;
  myTicketCount?: number;
  trainingStartAt?: Date | string | null;
  durationLabel?: string | null;
  priceMin?: number | null;
  priceMax?: number | null;
  priceCurrency?: string | null;
  priceUnit?: "fixed" | "from" | "hour" | "day" | "month" | "quote" | null;
  serviceAvailability?: string | null;
  jobFunction?: string | null;
  jobRole?: string | null;
  roleMission?: string | null;
  requiredProfile?: string | null;
  requiredDegree?: string | null;
  requiredEducation?: string | null;
  requiredExperience?: string | null;
  cardTemplate?: PublicationCardTemplate | null;
  cardAccentColor?: string | null;
  cardHeadline?: string | null;
  /** Options de design (Studio) sérialisées : animation, motif, typographie, visuel. */
  cardOptions?: string | null;
  publicationMode?: PublicationMode | null;
  contactEmail?: string;
  emailOnlyApplications?: boolean;
  applicationEmailSubject?: string | null;
  requiredDocuments?: JobRequiredDocumentKind[];
  requiresSalaryExpectation?: boolean;
  sourceUrl?: string | null;
  imageUrl?: string | null;
  imageUrls?: string[];
  applicationDeadline?: Date | string | null;
  isSponsored: boolean;
  createdAt: Date | string;
  companyName: string | null;
  companyIndustry: string | null;
  companyPhotoUrl?: string | null;
  companyVerificationStatus?: "unverified" | "verified";
  companyOwnerUserId?: number | null;
  companyFollowedByMe?: boolean;
  companyIsOwnedByMe?: boolean;
  isAnonymous?: boolean;
  savedByMe?: boolean;
};

export type NetworkPost = {
  feedId: string;
  id: number;
  kind: "job" | "announcement";
  title: string;
  body: string;
  postType: PostType;
  sector: string | null;
  profession?: string | null;
  skills?: string[];
  location: string | null;
  workMode: "remote" | "hybrid" | "onsite" | null;
  contractType: "cdi" | "cdd" | "freelance" | "stage" | "alternance" | null;
  desiredContract: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  eventStartAt?: Date | string | null;
  eventEndAt?: Date | string | null;
  capacity?: number | null;
  trainingStartAt?: Date | string | null;
  durationLabel?: string | null;
  priceMin?: number | null;
  priceMax?: number | null;
  priceCurrency?: string | null;
  priceUnit?: "fixed" | "from" | "hour" | "day" | "month" | "quote" | null;
  serviceAvailability?: string | null;
  jobFunction?: string | null;
  jobRole?: string | null;
  roleMission?: string | null;
  requiredProfile?: string | null;
  requiredDegree?: string | null;
  requiredEducation?: string | null;
  requiredExperience?: string | null;
  cardTemplate?: PublicationCardTemplate | null;
  cardAccentColor?: string | null;
  cardHeadline?: string | null;
  /** Options de design (Studio) sérialisées : animation, motif, typographie, visuel. */
  cardOptions?: string | null;
  publicationMode?: PublicationMode | null;
  contactEmail: string;
  emailOnlyApplications?: boolean;
  applicationEmailSubject?: string | null;
  requiredDocuments?: JobRequiredDocumentKind[];
  requiresSalaryExpectation?: boolean;
  sourceUrl?: string | null;
  imageUrl: string | null;
  imageUrls?: string[];
  applicationDeadline?: Date | string | null;
  isSponsored: boolean;
  sponsorshipStatus?: "active" | "expired" | "cancelled" | "none" | null;
  sponsoredUntil?: Date | string | null;
  createdAt: Date | string;
  ownerName: string;
  ownerSubtitle: string | null;
  ownerRole: string;
  ownerPhotoUrl?: string | null;
  ownerProfileId?: number;
  ownerUserId?: number;
  ownerVerificationStatus?: "unverified" | "verified" | "rejected";
  isOwnedByMe?: boolean;
  isAnonymous?: boolean;
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  savesCount?: number;
  viewsCount?: number;
  clicksCount?: number;
  clickedByMe?: boolean;
  applicationsCount?: number;
  eventGoingCount?: number;
  eventInterestedCount?: number;
  eventResponseByMe?: "going" | "interested" | null;
  /** Billetterie Serasera : prix du billet (événement payant), places vendues et places du membre. */
  ticketPrice?: number | null;
  ticketsSold?: number;
  myTicketCount?: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  followersCount?: number;
  followedByMe?: boolean;
  recommendation?: {
    score: number;
    reason: string | null;
  };
};

/**
 * Teinte de chaque type de publication, identique partout (fil, listes, création) :
 * Emploi bleu ciel, Stage violet, Formation émeraude, Événement ambre, Service rose.
 */
export const POST_TYPE_TONES: Record<PostType, { badge: string; icon: string; tile: string; selected: string; bar: string }> = {
  job: { badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300", icon: "text-sky-600 dark:text-sky-400", tile: "bg-sky-500/10 text-sky-600 dark:text-sky-400", selected: "border-sky-500/45 bg-sky-500/[.09] text-sky-900 dark:text-sky-100", bar: "bg-sky-500" },
  internship: { badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300", icon: "text-violet-600 dark:text-violet-400", tile: "bg-violet-500/10 text-violet-600 dark:text-violet-400", selected: "border-violet-500/45 bg-violet-500/[.09] text-violet-900 dark:text-violet-100", bar: "bg-violet-500" },
  training: { badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", icon: "text-emerald-600 dark:text-emerald-400", tile: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", selected: "border-emerald-500/45 bg-emerald-500/[.09] text-emerald-900 dark:text-emerald-100", bar: "bg-emerald-500" },
  event: { badge: "bg-amber-500/12 text-amber-800 dark:text-amber-300", icon: "text-amber-600 dark:text-amber-400", tile: "bg-amber-500/12 text-amber-600 dark:text-amber-400", selected: "border-amber-500/50 bg-amber-500/[.1] text-amber-900 dark:text-amber-100", bar: "bg-amber-500" },
  service: { badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300", icon: "text-rose-600 dark:text-rose-400", tile: "bg-rose-500/10 text-rose-600 dark:text-rose-400", selected: "border-rose-500/45 bg-rose-500/[.08] text-rose-900 dark:text-rose-100", bar: "bg-rose-500" },
  other: { badge: "bg-slate-500/10 text-slate-700 dark:text-slate-300", icon: "text-slate-600 dark:text-slate-400", tile: "bg-slate-500/10 text-slate-600 dark:text-slate-400", selected: "border-slate-500/45 bg-slate-500/[.08] text-slate-900 dark:text-slate-100", bar: "bg-slate-500" },
};
export const POST_TYPE_ICONS: Record<PostType, LucideIcon> = { job: BriefcaseBusiness, internship: GraduationCap, training: BookOpen, event: CalendarDays, service: Wrench, other: Sparkles };
/** Teinte des annonces candidats, alignée sur les raccourcis du compositeur (recherche bleu ciel, disponibilité violet, service émeraude). */
export const ANNOUNCEMENT_TONE: Record<PostType, PostType> = { job: "job", internship: "internship", training: "training", event: "event", service: "training", other: "internship" };
const postTypeBadgeClasses = Object.fromEntries(POST_TYPES.map(type => [type, POST_TYPE_TONES[type].badge])) as Record<PostType, string>;

/**
 * Pastilles de filtre rapide par type (listes Offres et Annonces) : icône teintée,
 * compteur, et la teinte du type quand la pastille est active.
 */
export function TypeFilterChips({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string; count: number; type?: PostType; tone?: PostType }[]; onChange: (value: string) => void }) {
  return <div role="group" aria-label={label} className="flex gap-1.5 overflow-x-auto px-0.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {options.map(option => {
      const selected = option.value === value;
      const Icon = option.type ? POST_TYPE_ICONS[option.type] : Layers;
      const toneKey = option.tone ?? option.type;
      const tone = toneKey ? POST_TYPE_TONES[toneKey] : null;
      return <button key={option.value} type="button" aria-pressed={selected} onClick={() => onChange(option.value)} className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-[background-color,border-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? (tone ? tone.selected : "border-primary/45 bg-primary/[.09] text-primary") : "border-border bg-card text-foreground/80 hover:border-foreground/20 hover:text-foreground")}>
        <Icon aria-hidden="true" className={cn("size-4", tone ? tone.icon : "text-primary")} />{option.label}
        <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[10px] font-bold tabular-nums", selected ? "bg-card/80 text-foreground" : "bg-secondary text-muted-foreground")}>{option.count}</span>
      </button>;
    })}
  </div>;
}

/** Bandeau « disponibilité » d'une publication candidat : un modèle par type d'opportunité recherchée. */
const candidateOpennessStyles: Record<PostType, { eyebrow: string; headline: string; icon: LucideIcon; cardClass: string; iconClass: string; eyebrowClass: string }> = {
  job: {
    eyebrow: "Recherche",
    headline: "Recherche un poste",
    icon: BriefcaseBusiness,
    cardClass: "border-primary/20 bg-gradient-to-br from-primary/[.08] to-primary/[.02] dark:from-primary/[.16]",
    iconClass: "bg-primary/15 text-primary",
    eyebrowClass: "text-primary",
  },
  internship: {
    eyebrow: "Recherche",
    headline: "Recherche un stage ou une alternance",
    icon: GraduationCap,
    cardClass: "border-amber-500/20 bg-gradient-to-br from-amber-500/[.09] to-amber-500/[.02] dark:from-amber-500/[.18]",
    iconClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    eyebrowClass: "text-amber-700 dark:text-amber-300",
  },
  training: {
    eyebrow: "Recherche",
    headline: "Recherche une formation",
    icon: FileText,
    cardClass: "border-sky-500/20 bg-gradient-to-br from-sky-500/[.09] to-indigo-500/[.03] dark:from-sky-500/[.18] dark:to-indigo-500/[.08]",
    iconClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    eyebrowClass: "text-sky-700 dark:text-sky-300",
  },
  service: {
    eyebrow: "Disponible",
    headline: "Propose ses services",
    icon: Wrench,
    cardClass: "border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/[.09] via-violet-500/[.04] to-transparent dark:from-fuchsia-500/[.18]",
    iconClass: "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
    eyebrowClass: "text-fuchsia-700 dark:text-fuchsia-300",
  },
  event: {
    eyebrow: "Disponible",
    headline: "Disponible pour vos événements",
    icon: CalendarDays,
    cardClass: "border-emerald-500/20 bg-gradient-to-br from-emerald-500/[.09] to-emerald-500/[.02] dark:from-emerald-500/[.18]",
    iconClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    eyebrowClass: "text-emerald-700 dark:text-emerald-300",
  },
  other: {
    eyebrow: "Ouvert·e",
    headline: "Ouvert·e à d’autres opportunités",
    icon: Sparkles,
    cardClass: "border-violet-500/20 bg-violet-500/[.07] dark:bg-violet-500/[.14]",
    iconClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    eyebrowClass: "text-violet-700 dark:text-violet-300",
  },
};

/** Aperçu fidèle (WYSIWYG) d'une publication candidat, utilisé dans le formulaire de création avant publication. Purement visuel : aucune mutation, aucun compteur réel. */
export function CandidatePublicationPreviewCard({ ownerName, ownerSubtitle, ownerPhotoUrl, postType, content, imageUrls, priceMin, priceMax, priceCurrency, priceUnit }: { ownerName: string; ownerSubtitle?: string | null; ownerPhotoUrl?: string | null; postType: PostType; content: string; imageUrls?: string[]; priceMin?: number; priceMax?: number; priceCurrency?: string; priceUnit?: "fixed" | "from" | "hour" | "day" | "month" | "quote" }) {
  const style = candidateOpennessStyles[postType];
  const Icon = style.icon;
  const price = formatSalary(priceMin ?? null, priceMax ?? null, priceCurrency || "MGA");
  return <article className="w-full min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_12px_30px_-25px_rgb(15_23_42_/_0.8)]">
    <div className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <ProfileAvatar photoUrl={ownerPhotoUrl} name={ownerName || "Vous"} role="candidate" className="size-12 rounded-full text-base ring-2 ring-card" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-foreground">{ownerName || "Votre nom"}</p>
          <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">Candidat{ownerSubtitle ? ` · ${ownerSubtitle}` : ""}</p>
          <p className="mt-1 text-[11px] font-medium text-muted-foreground">À l’instant · Visible pour tous</p>
        </div>
      </div>
      <div className={cn("mt-4 flex items-center gap-3 rounded-xl border p-3", style.cardClass)}>
        <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-full", style.iconClass)}><Icon className="size-[18px]" /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className={cn("text-[10px] font-extrabold uppercase tracking-[.1em]", style.eyebrowClass)}>{style.eyebrow}</p>
            <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[.06em]", postTypeBadgeClasses[postType])}>{POST_TYPE_LABELS[postType]}</span>
          </div>
          <h2 className="truncate text-base font-extrabold leading-snug tracking-[-.02em] text-foreground">{style.headline}</h2>
          {postType === "service" && <p className="mt-0.5 truncate text-sm font-extrabold text-foreground">{priceUnit && priceUnit !== "quote" && price ? <>{servicePriceUnitLabel(priceUnit)} <Amount>{price}</Amount></> : "Tarif sur devis"}</p>}
        </div>
      </div>
      {content.trim() ? <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-foreground/80">{content}</p> : <p className="mt-3 text-sm italic leading-6 text-muted-foreground">Votre message apparaîtra ici…</p>}
    </div>
    <PostImageGallery images={imageUrls || []} alt="Aperçu de la publication" />
    <div className="px-4 pb-4 sm:px-5 sm:pb-5">
      <div className="flex flex-wrap items-center gap-3 border-b border-border/70 py-3 text-xs font-semibold text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><AtSign className="size-3.5" />Contacter par e-mail</span>
        <span className="ml-auto inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-xs font-bold text-primary-foreground">Contacter<AtSign className="ml-1 size-3.5" /></span>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-border/70 bg-secondary/35 p-1.5 opacity-60">
        <span className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-bold text-muted-foreground"><Heart className="size-4" /><span className="hidden sm:inline">J’aime</span></span>
        <span className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-bold text-muted-foreground"><MessageCircle className="size-4" /><span className="hidden sm:inline">Commenter</span></span>
        <span className="flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-bold text-muted-foreground"><Share2 className="size-4" /><span className="hidden sm:inline">Partager</span></span>
      </div>
    </div>
  </article>;
}

export type BadgeTier = "gold" | "verified" | "recommended";
/**
 * Badges payants par compte : « verified » (badge bleu), « recommended » (étoile) ou « gold » (les
 * deux). La vérification gratuite du profil n’en donne aucun : elle s’affiche en toutes lettres
 * (« Profil vérifié ») sur la page de profil.
 */
export const BadgeTierContext = React.createContext<ReadonlyMap<number, BadgeTier>>(new Map());

/** Charge une fois les badges payants pour toute l’application. */
export function BadgeTierProvider({ children }: { children: React.ReactNode }) {
  const query = trpc.reviews.badgeTiers.useQuery(undefined, { staleTime: 5 * 60_000 });
  const tiers = React.useMemo(() => {
    const map = new Map<number, BadgeTier>();
    for (const id of query.data?.recommended ?? []) map.set(id, "recommended");
    for (const id of query.data?.verified ?? []) map.set(id, "verified");
    for (const id of query.data?.gold ?? []) map.set(id, "gold");
    return map;
  }, [query.data]);
  return <BadgeTierContext.Provider value={tiers}>{children}</BadgeTierContext.Provider>;
}

const BADGE_CHECK_PATH = "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z";
const SHIELD_PATH = "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z";
const STAR_PATH = "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";

/**
 * Badge « Profil vérifié » : bleu (standard) ; doré en forme de bouclier coché quand le profil
 * a aussi l’option payante « Recommandé » active (bleu + recommandé = Gold). `userId` = compte
 * du profil. Le contour suit la surface du thème ; la coche reste blanche.
 */
export function VerifiedProfileMark({ className, userId }: { className?: string; userId?: number | null }) {
  const tiers = React.useContext(BadgeTierContext);
  const gradientId = `gold-badge-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gold = typeof userId === "number" && tiers.get(userId) === "gold";
  if (gold) return <span className={cn("inline-flex shrink-0 drop-shadow-[0_1px_1px_rgb(180_83_9_/_0.35)]", className)} title="Profil vérifié · recommandé par plus de la moitié de ses avis" aria-label="Profil vérifié et recommandé">
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <defs><linearGradient id={gradientId} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FDE68A" /><stop offset="0.45" stopColor="#F5B301" /><stop offset="1" stopColor="#B7791F" /></linearGradient></defs>
      <path d={SHIELD_PATH} fill={`url(#${gradientId})`} className="stroke-[var(--card)] stroke-[2]" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" className="fill-none stroke-white stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>;
  return <span className={cn("inline-flex shrink-0 text-sky-600 dark:text-sky-500", className)} title="Profil vérifié" aria-label="Profil vérifié">
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path d={BADGE_CHECK_PATH} className="fill-current stroke-[var(--card)] stroke-[2.2]" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" className="fill-none stroke-white stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>;
}

/** Badge « Recommandé » (étoile or #B7791F) : profil non vérifié dont l’option payante « Recommandé » est active. */
export function RecommendedProfileMark({ className }: { className?: string }) {
  return <span className={cn("inline-flex shrink-0 text-[#B7791F] dark:text-[#E2B65C]", className)} title="Profil recommandé par plus de la moitié de ses avis" aria-label="Profil recommandé">
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path d={STAR_PATH} className="fill-current stroke-[var(--card)] stroke-[1.8]" strokeLinejoin="round" /></svg>
  </span>;
}

/**
 * Badge payant d’un profil à côté de son nom : bleu, doré (bleu + recommandé) ou étoile
 * « Recommandé » — sinon rien. `verified` (vérification gratuite) n’affiche pas de badge : il est
 * conservé pour les appels existants mais n’entre plus en compte.
 */
export function ProfileBadge({ userId, className }: { verified?: boolean | null; userId?: number | null; className?: string }) {
  const tiers = React.useContext(BadgeTierContext);
  const tier = typeof userId === "number" ? tiers.get(userId) : undefined;
  if (tier === "verified" || tier === "gold") return <VerifiedProfileMark userId={userId} className={className} />;
  if (tier === "recommended") return <RecommendedProfileMark className={className} />;
  return null;
}

/** Mention de la vérification gratuite, sur la page de profil : un simple « Vérifié » (texte, pas un badge). */
export function VerifiedProfileNotice({ className }: { className?: string }) {
  return <span data-testid="profile-verified" title="Profil vérifié par Serasera" className={cn("inline-flex items-center gap-1 text-sm font-bold text-emerald-700 dark:text-emerald-300", className)}><CheckCircle2 aria-hidden="true" className="size-4" />Vérifié<span className="sr-only"> par Serasera</span></span>;
}

function NetworkPostTypeBanner({ post, postType, price }: { post: NetworkPost; postType: PostType; price: string | null }) {
  if (post.kind !== "job" || postType === "job" || postType === "internship") return null;

  if (postType === "event") {
    return null;
  }

  if (postType === "training") {
    return <div data-testid="network-post-training-card" className="mt-4 rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/[0.10] to-indigo-500/[0.06] p-3.5 dark:from-sky-500/[0.16] dark:to-indigo-500/[0.1]">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-600 text-white shadow-sm"><FileText className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-sky-700 dark:text-sky-300">Programme de formation</p>
          <p className="mt-1 text-sm font-extrabold text-foreground">{post.durationLabel || "Parcours à découvrir"}</p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground"><span>{post.trainingStartAt ? `Début : ${formatDeadline(post.trainingStartAt)}` : "Prochaine session à confirmer"}</span>{price && <Amount className="text-sky-700 dark:text-sky-300">{price}</Amount>}</div>
        </div>
      </div>
    </div>;
  }

  if (postType === "service") {
    return <div data-testid="network-post-service-card" className="mt-4 overflow-hidden rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-500/[0.10] via-violet-500/[0.07] to-primary/[0.06] p-3.5 dark:from-fuchsia-500/[0.18] dark:via-violet-500/[0.12]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-fuchsia-700 dark:text-fuchsia-300">Service professionnel</p><p className="mt-1 text-sm font-extrabold text-foreground">{post.priceUnit === "quote" || !price ? "Tarif sur devis" : <Amount>{price}</Amount>}</p></div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fuchsia-600 text-white shadow-sm"><BriefcaseBusiness className="size-5" /></span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-lg bg-card/70 px-2.5 py-1.5 text-foreground shadow-sm">{servicePriceUnitLabel(post.priceUnit)}</span>{post.serviceAvailability && <span className="rounded-lg bg-card/70 px-2.5 py-1.5 text-muted-foreground shadow-sm">{post.serviceAvailability}</span>}</div>
    </div>;
  }

  return <div data-testid="network-post-other-card" className="mt-4 flex items-center gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/[0.07] p-3.5 dark:bg-violet-500/[0.12]"><span className="grid size-10 place-items-center rounded-xl bg-violet-600 text-white"><Sparkles className="size-5" /></span><div><p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-violet-700 dark:text-violet-300">Opportunité à découvrir</p><p className="mt-1 text-sm font-bold text-foreground">Informations et contact dans cette publication</p></div></div>;
}

function PublicationRequirementsPreview({ post }: { post: NetworkPost }) {
  const qualificationValue = formatQualification(post.requiredDegree, post.requiredEducation);
  const requirements = [
    post.jobRole && { label: "Rôle", value: post.jobRole },
    post.roleMission && { label: "Mission", value: post.roleMission },
    qualificationValue && { label: "Diplôme & études", value: qualificationValue },
    post.requiredProfile && { label: "Profil exigé", value: post.requiredProfile },
    post.requiredExperience && { label: "Expérience", value: post.requiredExperience },
  ].filter((requirement): requirement is { label: string; value: string } => Boolean(requirement));
  if (!requirements.length) return null;
  return <section data-testid="network-post-requirements" aria-label="Critères de l’offre" className="mt-3 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[.07] via-primary/[.035] to-transparent px-3.5 py-3 shadow-[0_12px_24px_-24px_color-mix(in_oklab,var(--primary)_75%,transparent)]"><p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-primary">Critères de l’offre</p><dl className="mt-2 space-y-1.5 text-xs leading-5 text-foreground/80">{requirements.map(requirement => <div key={requirement.label} className="flex min-w-0 gap-1.5"><dt className="shrink-0 font-extrabold text-foreground">{requirement.label} :</dt><dd className="min-w-0 line-clamp-1">{requirement.value}</dd></div>)}</dl></section>;
}

/** « Bac+3 en Communication » (ou l'un des deux seul). Partagé fiche ↔ détail. */
export function formatQualification(degree?: string | null, education?: string | null): string | null {
  const level = degree?.replace(/\s+/g, " ").trim();
  const field = education?.replace(/\s+/g, " ").trim();
  if (level && field) return `${level} ${/^(en |de |des |du |d['’]|au |aux |dans )/i.test(field) ? "" : "en "}${field}`;
  return level || field || null;
}

function PublicationRequirementsDetail({ post }: { post: NetworkPost }) {
  const qualificationValue = formatQualification(post.requiredDegree, post.requiredEducation);
  const requirements = [
    post.jobRole && { icon: Target, label: "Rôle", value: post.jobRole, rich: true },
    post.roleMission && { icon: BriefcaseBusiness, label: "Mission", value: post.roleMission, rich: true },
    qualificationValue && { icon: GraduationCap, label: "Diplôme requis & études", value: qualificationValue, rich: false },
    post.requiredProfile && { icon: UserCheck, label: "Profil exigé", value: post.requiredProfile, rich: true },
    post.requiredExperience && { icon: BarChart3, label: "Expérience exigée", value: post.requiredExperience, rich: false },
  ].filter((requirement): requirement is { icon: LucideIcon; label: string; value: string; rich: boolean } => Boolean(requirement));
  if (!requirements.length) return null;
  return <section data-testid="publication-requirements-detail" aria-label="Critères de l’offre">
    <h3 className="flex items-center gap-2.5 text-[15px] font-extrabold tracking-[-.02em] text-ink"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><GraduationCap className="size-3.5" aria-hidden="true" /></span><AccentTitle text="Les attentes du recruteur" /></h3>
    <p className="mt-1 text-xs leading-5 text-muted-foreground">Consultez ces critères avant de déposer votre candidature.</p>
    <dl className="mt-3 divide-y divide-dashed divide-border overflow-hidden rounded-2xl border border-border/70 bg-card">{requirements.map(({ icon: Icon, label, value, rich }) => <div key={label} className="p-3.5"><dt className="flex items-center gap-2 text-sm font-bold text-foreground"><Icon className="size-4 text-primary" aria-hidden="true" />{label}</dt><dd className="mt-1.5 pl-6 text-sm leading-6 text-foreground/80">{rich ? <FormattedText text={value} /> : <span className="whitespace-pre-line"><LinkifiedText text={value} /></span>}</dd></div>)}</dl>
  </section>;
}

/** Places encore en vente d’un événement payant à capacité limitée (sinon `null`). */
function ticketsLeft(post: NetworkPost) {
  return post.ticketPrice && typeof post.capacity === "number" && post.capacity > 0 ? Math.max(0, post.capacity - (post.ticketsSold ?? 0)) : null;
}

/** Visuel lourd mémoïsé : ne se redessine pas quand la carte change d’état (panneau, menu…). */
const EventPostHero = React.memo(EventPostHeroView);

function EventPostHeroView({ post, backgroundImage, onOpenDetails, onRespond, onTicket, responsePending }: { post: NetworkPost; backgroundImage?: string; onOpenDetails: () => void; onRespond: (response: "going" | "interested") => void; onTicket: () => void; responsePending: boolean }) {
  // Couleur choisie pour la carte, sinon une couleur festive commune aux événements.
  const accent = isValidCardAccent(post.cardAccentColor) ? post.cardAccentColor : "#0F5C4D";
  const price = formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA");
  return <EventPoster data={{
    title: post.title, headline: post.cardHeadline, location: post.location, startAt: post.eventStartAt, endAt: post.eventEndAt, capacity: post.capacity, price,
    accent, motion: normalizeCardOptions(post.cardOptions).motion, backgroundImage, goingCount: post.eventGoingCount ?? 0, interestedCount: post.eventInterestedCount ?? 0, response: post.eventResponseByMe,
    ticketPrice: post.ticketPrice, ticketsLeft: ticketsLeft(post), myTicketCount: post.myTicketCount, ticketsSold: post.ticketsSold, organizer: post.isOwnedByMe,
  }} onOpen={onOpenDetails} onRespond={onRespond} onTicket={onTicket} responsePending={responsePending} />;
}

function ProfessionalVisualFallback({ kind }: { kind: "training" | "service" }) {
  const isTraining = kind === "training";
  const Icon = isTraining ? FileText : BriefcaseBusiness;
  const label = isTraining ? "FORMATION" : "SERVICE";
  const detail = isTraining ? "Apprendre · évoluer · agir" : "Créer · conseiller · accompagner";

  return <div data-testid={`network-post-${kind}-fallback-art`} className={cn("relative size-full overflow-hidden", isTraining ? "bg-[#3b1452]" : "bg-[#553265]")}>
    <div className={cn("absolute inset-0", isTraining ? "bg-[radial-gradient(circle_at_80%_16%,rgba(251,207,232,.74),transparent_23%),linear-gradient(145deg,#30113f_0%,#632958_52%,#c67594_53%,#f2c1a5_100%)]" : "bg-[radial-gradient(circle_at_82%_18%,rgba(253,230,138,.78),transparent_23%),linear-gradient(145deg,#2d1b37_0%,#754260_48%,#cf8278_50%,#f7d6a8_100%)]")} />
    <div className="absolute -bottom-8 -right-7 size-40 rounded-full border-[18px] border-white/30" />
    <div className="absolute left-5 top-6 grid size-14 place-items-center rounded-2xl border border-white/40 bg-slate-950/70 text-white shadow-lg backdrop-blur-sm"><Icon className="size-7" /></div>
    <p className="absolute bottom-9 left-5 right-4 text-[10px] font-black tracking-[.16em] text-white/92">{label}</p>
    <p className="absolute bottom-5 left-5 right-4 text-[10px] font-semibold leading-4 text-white/78">{detail}</p>
  </div>;
}

function ProfessionalEditorialVisual({ kind, image, title }: { kind: "training" | "service"; image?: string; title: string }) {
  const isTraining = kind === "training";
  const surface = isTraining ? "bg-[#2a0d38]" : "bg-[#090d0c]";

  return <div data-testid={`network-post-${kind}-editorial-visual`} className="pointer-events-none absolute inset-y-0 right-0 w-[44%] overflow-hidden">
    {image ? <img data-testid={`network-post-${kind}-editorial-image`} src={mediaUrl(image)} alt={`Visuel de ${title}`} className="size-full object-cover" loading="lazy" /> : <ProfessionalVisualFallback kind={kind} />}
    <div className={cn("absolute -left-[38%] -top-[12%] h-[124%] w-[72%] rounded-r-[52%] border-r-[3px] border-white/85 shadow-[6px_0_0_rgba(255,255,255,.12)]", surface)} />
    <div className={cn("absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black/20", isTraining ? "mix-blend-multiply" : "")} />
  </div>;
}

/** Visuel lourd mémoïsé : ne se redessine pas quand la carte change d’état (panneau, menu…). */
const TrainingPostShowcase = React.memo(TrainingPostShowcaseView);

function TrainingPostShowcaseView({ post, price, visualImage, onOpenDetails }: { post: NetworkPost; price: string | null; visualImage?: string; onOpenDetails: () => void }) {
  const session = post.trainingStartAt ? formatDeadline(post.trainingStartAt) : "Session à confirmer";

  return <section data-testid="network-post-training-card" role="button" tabIndex={0} aria-label={`Ouvrir le détail de la formation ${post.title}`} onClick={onOpenDetails} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenDetails(); } }} className="relative isolate mt-3 min-h-[276px] -mx-4 cursor-pointer overflow-hidden bg-[#2a0d38] text-white shadow-[0_18px_34px_-26px_rgba(76,19,101,0.86)] outline-none transition-transform focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:-mx-5 sm:min-h-[290px]">
    <ProfessionalEditorialVisual kind="training" image={visualImage} title={post.title} />
    <div className="relative z-10 flex min-h-[276px] max-w-[67%] flex-col justify-between p-4 sm:min-h-[290px] sm:max-w-[64%] sm:p-5">
      <div>
        <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[.15em] text-fuchsia-100"><FileText className="size-3.5" />Formation professionnelle</p>
        <h2 className="mt-3 line-clamp-3 text-[23px] font-black uppercase leading-[.96] tracking-[-.05em] text-white sm:text-[30px]">{post.title}</h2>
        <div className="mt-3 h-0.5 w-20 rounded-full bg-fuchsia-300" />
      </div>
      <div className="pt-3">
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-[10px] font-bold leading-4 text-fuchsia-100/90"><span>{session}</span><span aria-hidden="true">·</span><span>{post.durationLabel || "Durée à définir"}</span><span aria-hidden="true">·</span><span>{price ? <Amount>{price}</Amount> : "Sur devis"}</span></div>
      </div>
    </div>
  </section>;
}

/** Visuel lourd mémoïsé : ne se redessine pas quand la carte change d’état (panneau, menu…). */
const ServicePostShowcase = React.memo(ServicePostShowcaseView);

function ServicePostShowcaseView({ post, price, visualImage, onOpenDetails }: { post: NetworkPost; price: string | null; visualImage?: string; onOpenDetails: () => void }) {
  const pricing: React.ReactNode = post.priceUnit === "quote" || !price ? "Tarif sur devis" : <Amount>{price}</Amount>;

  return <section data-testid="network-post-service-card" role="button" tabIndex={0} aria-label={`Ouvrir le détail du service ${post.title}`} onClick={onOpenDetails} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenDetails(); } }} className="relative isolate mt-3 min-h-[276px] -mx-4 cursor-pointer overflow-hidden bg-[#090d0c] text-white shadow-[0_18px_34px_-26px_rgba(16,24,21,0.88)] outline-none transition-transform focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:-mx-5 sm:min-h-[290px]">
    <ProfessionalEditorialVisual kind="service" image={visualImage} title={post.title} />
    <div className="relative z-10 flex min-h-[276px] max-w-[67%] flex-col justify-between p-4 sm:min-h-[290px] sm:max-w-[64%] sm:p-5">
      <div>
        <p className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[.15em] text-amber-100"><BriefcaseBusiness className="size-3.5" />Service professionnel</p>
        <h2 className="mt-3 line-clamp-3 text-[23px] font-black uppercase leading-[.96] tracking-[-.05em] text-white sm:text-[30px]">{post.title}</h2>
        <div className="mt-3 h-0.5 w-20 rounded-full bg-amber-300" />
      </div>
      <div className="pt-3">
        <div className="flex flex-wrap gap-x-2 gap-y-1 text-[10px] font-bold leading-4 text-amber-50/88"><span>{pricing}</span><span aria-hidden="true">·</span><span>{servicePriceUnitLabel(post.priceUnit)}</span><span aria-hidden="true">·</span><span>{post.serviceAvailability ? `Disponibilité : ${post.serviceAvailability}` : "Disponibilité à confirmer"}</span></div>
      </div>
    </div>
  </section>;
}

const navigation: { label: string; href: string; icon: LucideIcon; mobile: boolean }[] = [
  { label: "Réseau", href: "/", icon: Home, mobile: true },
  { label: "Offres", href: "/offres", icon: BriefcaseBusiness, mobile: true },
  { label: "Créer", href: "/creer", icon: Plus, mobile: true },
  { label: "Annonces", href: "/annonces", icon: Megaphone, mobile: true },
  { label: "Marketplace", href: "/marketplace", icon: Store, mobile: true },
];

// L'en-tête desktop : Réseau, Offres, Annonces, Marketplace (Créer reste dans la barre mobile, le
// compositeur du fil et le menu du compte) ; la barre mobile garde l'ordre du tableau ci-dessus.
const DESKTOP_NAV_HREFS = ["/", "/offres", "/annonces", "/marketplace"];

/**
 * Onglet d’en-tête à méga-menu (Offres, Annonces) : le clic (ou Entrée) ouvre la page, le survol
 * ouvre le menu et la flèche bas l’ouvre au clavier. Le menu Radix s’ouvre normalement au
 * `pointerdown` : on l’en empêche pour laisser le clic naviguer.
 */
function navigateOnPress(go: () => void) {
  return {
    onPointerDown: (event: React.PointerEvent) => { if (event.button === 0) event.preventDefault(); },
    onClick: go,
    onKeyDown: (event: React.KeyboardEvent) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); go(); } },
  };
}

// Types de contrat du méga-menu En-tête → /offres?contract=<value>
const HEADER_CONTRACT_LINKS: { label: string; value: string }[] = [
  { label: "CDI", value: "cdi" },
  { label: "CDD", value: "cdd" },
  { label: "Stage", value: "stage" },
  { label: "Alternance", value: "alternance" },
  { label: "Free-lance", value: "freelance" },
];

// Types d'annonce du méga-menu En-tête → /annonces?type=<value>
const HEADER_ANNONCE_TYPE_LINKS: { label: string; value: string }[] = ANNOUNCEMENT_TYPES.map(entry => ({ label: entry.label, value: entry.value }));

// Raccourcis proposés dans la modal de recherche globale de l'en-tête.
const HEADER_SEARCH_SHORTCUTS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Toutes les offres", href: "/offres", icon: BriefcaseBusiness },
  { label: "Annonces des candidats", href: "/annonces", icon: Megaphone },
  { label: "Candidats", href: "/candidats", icon: UsersRound },
  { label: "Recruteurs", href: "/recruteurs", icon: Building2 },
  { label: "Tous les secteurs", href: "/secteurs", icon: Layers },
  { label: "Créer une publication", href: "/creer", icon: Plus },
];

type HeaderSearchScope = "all" | "offres" | "annonces" | "candidats" | "recruteurs" | "secteurs";
const HEADER_SEARCH_SCOPES: { id: HeaderSearchScope; label: string; icon: LucideIcon; needsAuth?: boolean }[] = [
  { id: "all", label: "Tout", icon: Search },
  { id: "offres", label: "Offres", icon: BriefcaseBusiness },
  { id: "annonces", label: "Annonces", icon: Megaphone },
  { id: "candidats", label: "Candidats", icon: UsersRound, needsAuth: true },
  { id: "recruteurs", label: "Recruteurs", icon: Building2, needsAuth: true },
  { id: "secteurs", label: "Secteurs", icon: Layers },
];
const HEADER_SEARCH_LIMIT = 5;
/** Destination de la recherche « Entrée » selon le périmètre choisi. */
function headerSearchDestination(scope: HeaderSearchScope, term: string) {
  const query = term.trim();
  const encoded = encodeURIComponent(query);
  const withQuery: Record<HeaderSearchScope, string> = {
    all: `/offres?q=${encoded}`,
    offres: `/offres?q=${encoded}`,
    annonces: `/annonces?q=${encoded}`,
    candidats: `/candidats?q=${encoded}`,
    recruteurs: `/recruteurs?q=${encoded}`,
    secteurs: "/secteurs",
  };
  const withoutQuery: Record<HeaderSearchScope, string> = {
    all: "/offres", offres: "/offres", annonces: "/annonces", candidats: "/candidats", recruteurs: "/recruteurs", secteurs: "/secteurs",
  };
  return query ? withQuery[scope] : withoutQuery[scope];
}

type SearchGroup = "offres" | "annonces" | "candidats" | "recruteurs" | "secteurs";
const SEARCH_GROUPS: { id: SearchGroup; label: string; icon: LucideIcon; tone: string; seeAll: (encoded: string) => string }[] = [
  { id: "offres", label: "Offres", icon: BriefcaseBusiness, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300", seeAll: encoded => `/offres?q=${encoded}` },
  { id: "annonces", label: "Annonces", icon: Megaphone, tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300", seeAll: encoded => `/annonces?q=${encoded}` },
  { id: "candidats", label: "Candidats", icon: UserRound, tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", seeAll: encoded => `/candidats?q=${encoded}` },
  { id: "recruteurs", label: "Recruteurs", icon: Building2, tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", seeAll: encoded => `/recruteurs?q=${encoded}` },
  { id: "secteurs", label: "Secteurs", icon: Layers, tone: "bg-primary/10 text-primary", seeAll: () => "/secteurs" },
];
type SearchItem = { key: string; group: SearchGroup | "search"; title: string; subtitle?: string; path: string; verified?: boolean; userId?: number };

/** Texte normalisé pour la recherche : minuscules, sans accents (« Dév » = « dev »). */
function foldSearchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Surligne la première occurrence du terme recherché (accents ignorés). */
function HighlightMatch({ text, needle }: { text: string; needle: string }) {
  // NFD + suppression des diacritiques conserve la longueur pour les lettres latines accentuées usuelles.
  const index = needle ? foldSearchText(text).indexOf(needle) : -1;
  if (index < 0) return <>{text}</>;
  return <>{text.slice(0, index)}<mark className="rounded-sm bg-primary/15 px-0.5 text-foreground">{text.slice(index, index + needle.length)}</mark>{text.slice(index + needle.length)}</>;
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="inline-grid min-w-5 place-items-center rounded-md border border-border bg-card px-1 py-px font-sans text-[10px] font-semibold text-muted-foreground shadow-[0_1px_0_var(--border)]">{children}</kbd>;
}

/**
 * Recherche globale de l’en-tête, façon palette de commandes. Son état est local :
 * la saisie ne re-rend pas l’en-tête. Les données sont préchargées au survol du
 * bouton de recherche et le filtrage est différé pour une frappe fluide.
 */
function HeaderSearchDialog({ open, onOpenChange, isAuthenticated, onRequireLogin, returnFocusRef }: { open: boolean; onOpenChange: (open: boolean) => void; isAuthenticated: boolean; onRequireLogin: () => void; returnFocusRef: React.RefObject<HTMLButtonElement | null> }) {
  const [, setLocation] = useLocation();
  const [term, setTerm] = useState("");
  const [scope, setScope] = useState<HeaderSearchScope>("all");
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const deferredTerm = React.useDeferredValue(term);
  const needle = foldSearchText(deferredTerm.trim());
  const sectors = trpc.jobs.sectors.useQuery(undefined, { staleTime: 5 * 60_000 });
  const jobs = trpc.network.jobs.useQuery(undefined, { enabled: open, staleTime: 60_000 });
  const posts = trpc.network.posts.useQuery(undefined, { enabled: open, staleTime: 60_000 });
  const talents = trpc.directory.list.useQuery({ mode: "talents" }, { enabled: open && isAuthenticated, staleTime: 60_000 });
  const companies = trpc.directory.list.useQuery({ mode: "companies" }, { enabled: open && isAuthenticated, staleTime: 60_000 });
  const loading = open && (jobs.isLoading || posts.isLoading || (isAuthenticated && (talents.isLoading || companies.isLoading)));

  const reset = () => { setTerm(""); setScope("all"); setActiveIndex(-1); };
  const changeOpen = (next: boolean) => { onOpenChange(next); if (!next) reset(); };
  const go = (path: string) => { changeOpen(false); setLocation(path); };

  // Liste plate des éléments navigables au clavier (0 = « rechercher partout »).
  const items = React.useMemo<SearchItem[]>(() => {
    if (!needle) return [];
    const wants = (group: SearchGroup) => scope === "all" || scope === group;
    const hit = (...parts: (string | null | undefined)[]) => foldSearchText(parts.filter(Boolean).join(" ")).includes(needle);
    const encoded = encodeURIComponent(deferredTerm.trim());
    const list: SearchItem[] = [{ key: "search", group: "search", title: deferredTerm.trim(), path: headerSearchDestination(scope, deferredTerm) }];
    if (wants("offres")) (jobs.data ?? []).filter(job => hit(job.title, job.companyName, job.sector, job.location)).slice(0, HEADER_SEARCH_LIMIT).forEach(job => list.push({ key: `offre-${job.id}`, group: "offres", title: job.title, subtitle: [job.companyName, job.location].filter(Boolean).join(" · "), path: `/offres/${job.id}` }));
    if (wants("annonces")) (posts.data ?? []).filter(post => post.kind === "announcement" && hit(post.body, post.ownerName, post.sector, post.location)).slice(0, HEADER_SEARCH_LIMIT).forEach(post => list.push({ key: `annonce-${post.id}`, group: "annonces", title: (post.body || "Annonce").replace(/\s+/g, " ").trim().slice(0, 80), subtitle: [post.ownerName, post.location].filter(Boolean).join(" · "), path: `/annonces?q=${encoded}` }));
    if (wants("candidats") && talents.data?.mode === "talents") talents.data.items.filter(talent => hit(talent.fullName, talent.headline, talent.sector, talent.location)).slice(0, HEADER_SEARCH_LIMIT).forEach(talent => list.push({ key: `candidat-${talent.id}`, group: "candidats", title: talent.fullName, verified: Boolean(talent.isVerified), userId: talent.userId, subtitle: [talent.headline, talent.location].filter(Boolean).join(" · "), path: `/annuaire/candidate/${talent.id}` }));
    if (wants("recruteurs") && companies.data?.mode === "companies") companies.data.items.filter(company => hit(company.name, company.industry, company.location)).slice(0, HEADER_SEARCH_LIMIT).forEach(company => list.push({ key: `recruteur-${company.id}`, group: "recruteurs", title: company.name, verified: Boolean(company.isVerified), userId: company.ownerUserId, subtitle: [company.industry, company.location].filter(Boolean).join(" · "), path: `/annuaire/company/${company.id}` }));
    if (wants("secteurs")) (sectors.data ?? []).filter(sector => foldSearchText(sector).includes(needle)).slice(0, 8).forEach(sector => list.push({ key: `secteur-${sector}`, group: "secteurs", title: sector, path: `/offres?sector=${encodeURIComponent(sector)}` }));
    return list;
  }, [needle, deferredTerm, scope, jobs.data, posts.data, talents.data, companies.data, sectors.data]);

  useEffect(() => { setActiveIndex(needle ? 0 : -1); }, [needle, scope]);
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current?.querySelector(`[data-search-nav="${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const item = items[activeIndex];
    go(item ? item.path : headerSearchDestination(scope, term));
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex(current => Math.min(current + 1, items.length - 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex(current => Math.max(current - 1, 0)); }
  };
  const resultCount = items.length - 1;
  const groupMeta = (id: SearchGroup) => SEARCH_GROUPS.find(group => group.id === id)!;
  const encodedTerm = encodeURIComponent(deferredTerm.trim());
  const popularSectors = (sectors.data ?? []).slice(0, 10);

  // Fenêtre non modale + voile maison : le mode modal verrouille le défilement, bloque
  // <body> et masque toute la page aux technologies d’assistance, ce qui forçait un
  // recalcul complet des styles à chaque ouverture et fermeture (latence perceptible).
  // Le comportement reste celui d’une palette : clic à côté ou Échap pour fermer,
  // focus dans le champ, puis retour du focus sur le bouton de recherche.
  return <Dialog open={open} onOpenChange={changeOpen} modal={false}>
    {open && typeof document !== "undefined" && createPortal(<div aria-hidden="true" className="fixed inset-0 z-[85] bg-black/35 duration-150 animate-in fade-in-0" />, document.body)}
    <DialogContent
      showCloseButton={false}
      onOpenAutoFocus={event => { event.preventDefault(); requestAnimationFrame(() => setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0)); }}
      onCloseAutoFocus={event => { event.preventDefault(); requestAnimationFrame(() => returnFocusRef.current?.focus({ preventScroll: true })); }}
      className="top-3 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] translate-y-0 flex-col gap-0 overflow-hidden rounded-xl p-0 duration-150 data-[state=closed]:duration-100 sm:top-[10vh] sm:max-h-[min(80vh,640px)] sm:max-w-[640px]"
    >
      <DialogTitle className="sr-only">Recherche Serasera</DialogTitle>
      <DialogDescription className="sr-only">Recherchez dans les offres, les annonces, les candidats, les recruteurs et les secteurs.</DialogDescription>
      <form onSubmit={submit} role="search" className="flex shrink-0 items-center gap-3 border-b border-border px-4">
        <Search className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <input ref={inputRef} value={term} onChange={event => setTerm(event.target.value)} onKeyDown={onKeyDown} aria-label="Rechercher sur Serasera" aria-controls="header-search-results" aria-activedescendant={activeIndex >= 0 ? `header-search-item-${activeIndex}` : undefined} placeholder="Rechercher une offre, une annonce, un talent, un recruteur…" className="h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground" />
        {term && <button type="button" onClick={() => { setTerm(""); inputRef.current?.focus(); }} aria-label="Effacer la recherche" className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><X className="size-4" /></button>}
        <button type="button" onClick={() => changeOpen(false)} aria-label="Fermer la recherche" className="hidden shrink-0 sm:block"><Kbd>Échap</Kbd></button>
        <button type="button" onClick={() => changeOpen(false)} aria-label="Fermer la recherche" className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary sm:hidden"><X className="size-4" /></button>
      </form>
      <div role="group" aria-label="Périmètre de la recherche" className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-border px-4 py-2.5 [mask-image:linear-gradient(90deg,transparent,black_16px,black_calc(100%-16px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {HEADER_SEARCH_SCOPES.map(option => { const ScopeIcon = option.icon; const selected = scope === option.id; return <button key={option.id} type="button" onClick={() => { setScope(option.id); inputRef.current?.focus({ preventScroll: true }); }} aria-pressed={selected} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors", selected ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground/25 hover:text-foreground")}><ScopeIcon className="size-3.5" />{option.label}</button>; })}
      </div>
      <div ref={listRef} id="header-search-results" role="listbox" aria-label="Résultats de recherche" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        {!needle ? <div className="space-y-4 p-2">
          <section>
            <p className="px-1 pb-2 text-xs font-semibold text-muted-foreground">Accès rapides</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">{HEADER_SEARCH_SHORTCUTS.map(shortcut => { const ShortcutIcon = shortcut.icon; return <button key={shortcut.href} type="button" onClick={() => go(shortcut.href)} className="flex items-center gap-2.5 rounded-lg border border-border/70 p-2.5 text-left text-sm font-semibold transition-colors hover:border-primary/30 hover:bg-primary/[.05] hover:text-primary"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><ShortcutIcon className="size-4" /></span><span className="min-w-0 truncate">{shortcut.label}</span></button>; })}</div>
          </section>
          {popularSectors.length > 0 && <section>
            <div className="flex items-center justify-between px-1 pb-2"><p className="text-xs font-semibold text-muted-foreground">Secteurs populaires</p><button type="button" onClick={() => go("/secteurs")} className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline">Tous les secteurs <ChevronRight className="size-3.5" /></button></div>
            <div className="flex flex-wrap gap-1.5 px-1">{popularSectors.map(sector => <button key={sector} type="button" onClick={() => go(`/offres?sector=${encodeURIComponent(sector)}`)} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground/85 transition-colors hover:border-primary/30 hover:text-primary"><Layers className="size-3.5 text-muted-foreground" />{sector}</button>)}</div>
          </section>}
        </div> : <>
          {items.map((item, index) => {
            const active = index === activeIndex;
            if (item.group === "search") return <button key={item.key} id={`header-search-item-${index}`} role="option" aria-selected={active} data-search-nav={index} type="button" onMouseEnter={() => setActiveIndex(index)} onClick={() => go(item.path)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors", active ? "bg-primary/10 text-primary" : "text-foreground")}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Search className="size-4" /></span>
              <span className="min-w-0 flex-1 truncate">Rechercher « <strong className="font-semibold">{item.title}</strong> » {scope === "all" ? "dans les offres" : `· ${HEADER_SEARCH_SCOPES.find(option => option.id === scope)?.label}`}</span>
              {active && <Kbd>↵</Kbd>}
            </button>;
            const meta = groupMeta(item.group);
            const GroupIcon = meta.icon;
            const startsGroup = items[index - 1]?.group !== item.group;
            const groupCount = items.filter(other => other.group === item.group).length;
            return <React.Fragment key={item.key}>
              {startsGroup && <div className="mt-2 flex items-center justify-between px-3 pb-1 pt-2"><p className="text-xs font-semibold text-muted-foreground">{meta.label} <span className="font-numeric text-[11px]">{groupCount}</span></p><button type="button" onClick={() => go(meta.seeAll(encodedTerm))} className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline">Voir tout <ChevronRight className="size-3.5" /></button></div>}
              <button id={`header-search-item-${index}`} role="option" aria-selected={active} data-search-nav={index} type="button" onMouseEnter={() => setActiveIndex(index)} onClick={() => go(item.path)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors", active ? "bg-primary/10" : "hover:bg-secondary/70")}>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", meta.tone)}><GroupIcon className="size-4" /></span>
                <span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1 text-sm font-semibold text-foreground"><span className="truncate"><HighlightMatch text={item.title} needle={needle} /></span><ProfileBadge verified={item.verified} userId={item.userId} /></span>{item.subtitle ? <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span> : null}</span>
                {active ? <Kbd>↵</Kbd> : <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" />}
              </button>
            </React.Fragment>;
          })}
          {loading && resultCount === 0 && <div className="space-y-2 p-2" role="status" aria-label="Recherche en cours…">{[0, 1, 2].map(index => <div key={index} className="flex items-center gap-3 px-1"><div className="size-8 animate-pulse rounded-lg bg-secondary" /><div className="h-3.5 flex-1 animate-pulse rounded-full bg-secondary" /></div>)}</div>}
          {!loading && resultCount === 0 && <div className="flex flex-col items-center px-6 py-8 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-secondary text-muted-foreground"><Search className="size-5" /></span><p className="mt-3 text-sm font-semibold text-foreground">Aucun résultat pour « {deferredTerm.trim()} »</p><p className="mt-1 text-xs text-muted-foreground">Essayez un autre terme ou élargissez le périmètre.</p></div>}
          {!isAuthenticated && (scope === "all" || scope === "candidats" || scope === "recruteurs") && <button type="button" onClick={() => { changeOpen(false); onRequireLogin(); }} className="mt-2 flex w-full items-center gap-3 rounded-lg border border-dashed border-primary/30 bg-primary/[.04] px-3 py-2.5 text-left text-xs font-semibold text-primary transition-colors hover:bg-primary/10"><CircleUserRound className="size-4 shrink-0" />Connectez-vous pour rechercher parmi les candidats et recruteurs</button>}
        </>}
      </div>
      <div className="hidden shrink-0 items-center justify-between gap-3 border-t border-border bg-secondary/40 px-4 py-2 text-[11px] text-muted-foreground sm:flex">
        <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> naviguer <Kbd>↵</Kbd> ouvrir <Kbd>Échap</Kbd> fermer</span>
        {needle && resultCount > 0 && <span><span className="font-numeric">{resultCount}</span> résultat{resultCount > 1 ? "s" : ""}</span>}
      </div>
    </DialogContent>
  </Dialog>;
}

/**
 * Bouton de recherche de l’en-tête + palette. L’état « ouvert » est local : ouvrir ou
 * fermer la recherche ne re-rend pas l’en-tête. Ctrl/⌘ + K ouvre aussi la palette.
 */
function HeaderSearch({ isAuthenticated, onRequireLogin }: { isAuthenticated: boolean; onRequireLogin: () => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const utils = trpc.useUtils();
  // Précharge les données dès que l’intention se manifeste (survol, focus, raccourci).
  const prefetchSearch = React.useCallback(() => {
    void utils.network.jobs.prefetch(undefined, { staleTime: 60_000 });
    void utils.network.posts.prefetch(undefined, { staleTime: 60_000 });
    if (isAuthenticated) {
      void utils.directory.list.prefetch({ mode: "talents" }, { staleTime: 60_000 });
      void utils.directory.list.prefetch({ mode: "companies" }, { staleTime: 60_000 });
    }
  }, [isAuthenticated, utils]);
  const openSearch = React.useCallback(() => { prefetchSearch(); setOpen(true); }, [prefetchSearch]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openSearch]);
  return <>
    <button ref={triggerRef} type="button" onClick={openSearch} onPointerEnter={prefetchSearch} onFocus={prefetchSearch} aria-label="Rechercher sur Serasera" aria-keyshortcuts="Control+K" className="flex size-10 shrink-0 items-center justify-center gap-2 rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-auto sm:w-44 sm:justify-start sm:rounded-full sm:border sm:border-border sm:bg-secondary/60 sm:px-3 sm:py-2 sm:hover:border-foreground/20 sm:hover:bg-secondary xl:w-56">
      <Search className="size-[18px] shrink-0 sm:size-4" />
      <span className="hidden flex-1 truncate text-left text-sm sm:block">Rechercher…</span>
      <kbd className="ml-auto hidden shrink-0 rounded-md border border-border bg-background px-1.5 py-px text-[10px] font-semibold text-muted-foreground xl:block">Ctrl K</kbd>
    </button>
    <HeaderSearchDialog open={open} onOpenChange={setOpen} isAuthenticated={isAuthenticated} onRequireLogin={onRequireLogin} returnFocusRef={triggerRef} />
  </>;
}

type HeaderActivitySetter = (key: string, isLoading: boolean) => void;
const HeaderActivityContext = React.createContext<HeaderActivitySetter | null>(null);

/** Signale une attente de page à l’en-tête sans masquer l’interface entière. */
export function useHeaderActivity(key: string, isLoading: boolean) {
  const setActivity = React.useContext(HeaderActivityContext);
  React.useEffect(() => {
    setActivity?.(key, isLoading);
    return () => setActivity?.(key, false);
  }, [isLoading, key, setActivity]);
}

export function Logo({ compact = false }: { compact?: boolean }) {
  const logoSrc = "/logo-mark.png";
  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      <div
        role="img"
        aria-label="Emblème renard Serasera"
        className="grid size-11 shrink-0 place-items-center text-primary"
      >
        <img
          src={logoSrc}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="size-full object-contain"
          onError={event => {
            event.currentTarget.alt = "";
            event.currentTarget.style.visibility = "hidden";
          }}
        />
      </div>
      {!compact && (
        <div className="flex shrink-0 flex-col items-start text-left leading-none">
          <p className="font-display text-xl font-extrabold tracking-[-0.045em] text-ink">Serasera</p>
          <p className="mt-1 hidden whitespace-nowrap text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:block lg:hidden">Offres d’emploi &amp; opportunités</p>
        </div>
      )}
    </div>
  );
}

export function ProfileAvatar({ photoUrl, name, role, className, showPhoto = true }: { photoUrl?: string | null; name: string; role: "candidate" | "company"; className?: string; showPhoto?: boolean }) {
  // Sans photo : fond teinté propre au nom, sauf si l'appelant impose déjà un fond.
  const tinted = !(showPhoto && photoUrl) && !/(^|\s)bg-/.test(className ?? "");
  return <div style={tinted ? { "--avatar-hue": nameHue(name) } as React.CSSProperties : undefined} className={cn("grid shrink-0 place-items-center overflow-hidden ring-1", tinted ? "tinted-avatar" : "bg-secondary text-muted-foreground ring-border", className || "size-11 rounded-2xl")}>
    {showPhoto && photoUrl ? <img src={mediaUrl(photoUrl)} alt={`Photo de profil de ${name}`} loading="lazy" decoding="async" className="size-full object-cover" /> : role === "company" ? <Building2 role="img" aria-label="Avatar entreprise par défaut" className="size-5" /> : <CircleUserRound role="img" aria-label="Avatar candidat par défaut" className="size-5" />}
  </div>;
}

export function FollowProfileButton({ targetUserId, followed = false, followersCount, isOwnProfile = false, compact = false, hideWhenFollowed = false, className }: { targetUserId: number; followed?: boolean; followersCount?: number; isOwnProfile?: boolean; compact?: boolean; hideWhenFollowed?: boolean; className?: string }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const followMutation = trpc.profile.toggleFollow.useMutation({
    onSuccess: result => {
      void utils.network.posts.invalidate();
      void utils.profile.publicProfile.invalidate();
      void utils.directory.forRole.invalidate();
      toast.success(result.followed ? "Vous suivez désormais ce profil." : "Vous ne suivez plus ce profil.");
    },
    onError: error => toast.error(error.message),
  });
  if (isOwnProfile || (hideWhenFollowed && followed)) return null;
  const handleFollow = () => {
    if (!isAuthenticated) {
      toast.info("Connectez-vous pour suivre ce profil.");
      startLogin();
      return;
    }
    followMutation.mutate({ targetUserId });
  };
  return <Button type="button" variant={followed ? "secondary" : "outline"} size="sm" onClick={handleFollow} disabled={followMutation.isPending} className={cn("shrink-0 rounded-full font-extrabold", compact ? "h-8 gap-1.5 px-2.5 text-xs" : "h-10 gap-2 px-3.5 text-sm", followed ? "border-transparent bg-primary/10 text-primary hover:bg-primary/15" : "border-primary/30 text-primary hover:bg-primary/8", className)}>
    {followed ? <UserCheck className={compact ? "size-3.5" : "size-4"} /> : <UserPlus className={compact ? "size-3.5" : "size-4"} />}
    {followMutation.isPending ? "…" : followed ? "Abonné" : "Suivre"}
    {!compact && typeof followersCount === "number" && <span className="font-semibold text-muted-foreground">· {followersCount}</span>}
  </Button>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { isAuthenticated, user, logout, loading: authLoading } = useAuth();
  const workspace = trpc.profile.mine.useQuery(undefined, { enabled: isAuthenticated });
  const { mutate: recordPageVisit } = trpc.analytics.recordPageVisit.useMutation();
  const [pageActivity, setPageActivity] = useState<Record<string, boolean>>({});
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogMode, setAuthDialogMode] = useState<AuthDialogMode>("login");
  const [mobileOffersOpen, setMobileOffersOpen] = useState(false);
  const [mobileAnnoncesOpen, setMobileAnnoncesOpen] = useState(false);
  const [offersMenuOpen, setOffersMenuOpen] = useState(false);
  const [annoncesMenuOpen, setAnnoncesMenuOpen] = useState(false);
  const offersCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const annoncesCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openOffersMenu = React.useCallback(() => {
    if (offersCloseTimer.current) clearTimeout(offersCloseTimer.current);
    setOffersMenuOpen(true);
  }, []);
  const scheduleCloseOffersMenu = React.useCallback(() => {
    if (offersCloseTimer.current) clearTimeout(offersCloseTimer.current);
    offersCloseTimer.current = setTimeout(() => setOffersMenuOpen(false), 140);
  }, []);
  const openAnnoncesMenu = React.useCallback(() => {
    if (annoncesCloseTimer.current) clearTimeout(annoncesCloseTimer.current);
    setAnnoncesMenuOpen(true);
  }, []);
  const scheduleCloseAnnoncesMenu = React.useCallback(() => {
    if (annoncesCloseTimer.current) clearTimeout(annoncesCloseTimer.current);
    annoncesCloseTimer.current = setTimeout(() => setAnnoncesMenuOpen(false), 140);
  }, []);
  const headerSectors = trpc.jobs.sectors.useQuery(undefined, { staleTime: 5 * 60_000 });
  const openEmailAuth = React.useCallback((mode: AuthDialogMode = "login") => {
    setAuthDialogMode(mode);
    setAuthDialogOpen(true);
  }, []);
  const setHeaderActivity = React.useCallback<HeaderActivitySetter>((key, isLoading) => {
    setPageActivity(current => current[key] === isLoading ? current : { ...current, [key]: isLoading });
  }, []);
  const accountInitials = (user?.name || user?.email || "").trim().split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  // Même nom que le profil : prénom d’un candidat, nom complet d’une entreprise.
  // Nom affiché dans l’en-tête : 12 premiers caractères puis « ... » (nom complet au survol), suivi du badge.
  const accountFirstName = truncateDisplayName((workspace.data?.role === "company" ? (user?.name || "").trim() : (user?.name || "").trim().split(/\s+/)[0]) || "Mon compte");
  // Header identique pour un visiteur et un membre : mêmes boutons ronds, même pastille compte.
  const headerIconButton = "grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const accountPill = "flex h-9 shrink-0 items-center gap-2 rounded-full p-0.5 text-sm font-semibold transition-[background-color,transform] duration-150 ease-[var(--ease-out)] hover:bg-secondary active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-3";
  const profilePhotoUrl = (workspace.data?.company?.photoUrl ?? workspace.data?.candidate?.photoUrl) ?? null;
  const ownProfileVerified = (workspace.data?.company ?? workspace.data?.candidate)?.verificationStatus === "verified";
  const isBusy = workspace.isLoading || Object.values(pageActivity).some(Boolean);
  const desktopNavigation = DESKTOP_NAV_HREFS.map(href => navigation.find(item => item.href === href)).filter((item): item is (typeof navigation)[number] => Boolean(item));
  const mobileNavigation = navigation;
  const isCreateRoute = location.startsWith("/creer");
  // Messagerie : pas de pied de page ; dans une discussion (mobile), la saisie remplace la barre de navigation.
  const isMessagesRoute = location === "/message" || location.startsWith("/message/");
  const inConversation = /^\/message\/\d+/.test(location);

  useEffect(() => {
    recordPageVisit({ path: location });
  }, [location, recordPageVisit]);

  // Transition de page : fondu d'opacité seul (pas de transform, qui casserait
  // les éléments `fixed` de la page), via l'API Web Animations pour ne pas
  // remonter le contenu ni perdre son état.
  const mainRef = useRef<HTMLElement | null>(null);
  const previousPath = useRef(location);
  // Page ouverte par un lien (pushState) : on repart du haut. Retour arrière (popstate) :
  // la position restaurée par le navigateur est conservée.
  const scrollOnNextPath = useRef(false);
  useEffect(() => {
    const markPush = () => { scrollOnNextPath.current = true; };
    const markPop = () => { scrollOnNextPath.current = false; };
    window.addEventListener("pushState", markPush);
    window.addEventListener("popstate", markPop);
    return () => { window.removeEventListener("pushState", markPush); window.removeEventListener("popstate", markPop); };
  }, []);
  useEffect(() => {
    if (previousPath.current === location) return;
    previousPath.current = location;
    if (scrollOnNextPath.current) { scrollOnNextPath.current = false; window.scrollTo({ top: 0 }); }
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    mainRef.current?.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [location]);

  return (
    <HeaderActivityContext.Provider value={setHeaderActivity}>
      <MessagingProvider>
        <PaymentCheckoutProvider>
          <div className="relative isolate min-h-screen overflow-x-clip bg-background pb-[calc(4rem+env(safe-area-inset-bottom))] pt-14 text-foreground selection:bg-primary/20 selection:text-primary sm:pt-16 lg:pb-0">
            {/* Fond d'ambiance commun à toutes les pages (voir .app-ambient dans index.css). */}
            <div aria-hidden="true" className="app-ambient"><div className="app-ambient-glow" /><div className="app-ambient-dots" /><div className="app-ambient-grain" /></div>
            <header className="fixed inset-x-0 top-0 z-[60] border-b border-border/80 bg-background/90 backdrop-blur-xl">
              <HeaderProgressBar active={isBusy} />
              <div className="container flex h-14 max-w-[1180px] items-center justify-between gap-3 sm:h-16">
                <button type="button" onClick={() => setLocation("/")} aria-label="Accueil Serasera" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Logo />
                </button>
                <nav aria-label="Navigation principale" className="hidden items-center gap-1 rounded-full bg-secondary/70 p-1 lg:flex">
                  {desktopNavigation.map(item => {
                    const Icon = item.icon;
                    const active = item.href === "/" ? location === "/" : item.href === "/offres" ? location === "/emplois" || location.startsWith("/offres") : location.startsWith(item.href);
                    if (item.href === "/offres") {
                      const sectorList = headerSectors.data ?? [];
                      const go = (path: string) => { setOffersMenuOpen(false); setLocation(path); };
                      return <DropdownMenu key={item.href} modal={false} open={offersMenuOpen} onOpenChange={setOffersMenuOpen}>
                        <DropdownMenuTrigger asChild>
                          <button type="button" aria-label="Offres" title="Toutes les offres (survolez pour filtrer)" onMouseEnter={openOffersMenu} onMouseLeave={scheduleCloseOffersMenu} {...navigateOnPress(() => go("/offres"))} className={cn("flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.97] xl:px-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active || offersMenuOpen ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:bg-card/75 hover:text-foreground")}><Icon className="size-4" />Offres<ChevronDown className={cn("size-3.5 transition-transform", offersMenuOpen && "rotate-180")} /></button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent onMouseEnter={openOffersMenu} onMouseLeave={scheduleCloseOffersMenu} onCloseAutoFocus={event => event.preventDefault()} align="start" sideOffset={10} className="w-[min(94vw,880px)] rounded-xl border-border bg-popover p-0 text-popover-foreground shadow-[0_28px_60px_-28px_rgb(15_23_42_/_0.55)]">
                          <div className="grid gap-6 p-5 sm:grid-cols-[210px_1fr]">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-primary">Types de contrat</p>
                              <span aria-hidden="true" className="mt-2 block h-0.5 w-8 rounded-full bg-primary" />
                              <ul className="mt-3.5 space-y-0.5">{HEADER_CONTRACT_LINKS.map(contract => <li key={contract.value}><button type="button" onClick={() => go(`/offres?contract=${contract.value}`)} className="block w-full rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary">{contract.label}</button></li>)}</ul>
                              <button type="button" onClick={() => go("/offres")} className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:underline">Voir toutes les offres <ChevronRight className="size-3.5" /></button>
                            </div>
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-primary">Secteurs{sectorList.length ? ` (${sectorList.length})` : ""}</p>
                              <span aria-hidden="true" className="mt-2 block h-0.5 w-8 rounded-full bg-primary" />
                              <div className="mt-3.5 max-h-[min(46vh,320px)] overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
                                <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2">{sectorList.map(sector => <button key={sector} type="button" onClick={() => go(`/offres?sector=${encodeURIComponent(sector)}`)} className="truncate rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary">{sector}</button>)}{!sectorList.length && <p className="col-span-full px-2 py-1.5 text-sm text-muted-foreground">Chargement des secteurs…</p>}</div>
                              </div>
                              <button type="button" onClick={() => go("/secteurs")} className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:underline">Voir tous les secteurs <ChevronRight className="size-3.5" /></button>
                            </div>
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>;
                    }
                    if (item.href === "/annonces") {
                      const sectorList = headerSectors.data ?? [];
                      const go = (path: string) => { setAnnoncesMenuOpen(false); setLocation(path); };
                      return <DropdownMenu key={item.href} modal={false} open={annoncesMenuOpen} onOpenChange={setAnnoncesMenuOpen}>
                        <DropdownMenuTrigger asChild>
                          <button type="button" aria-label="Annonces" title="Toutes les annonces (survolez pour filtrer)" onMouseEnter={openAnnoncesMenu} onMouseLeave={scheduleCloseAnnoncesMenu} {...navigateOnPress(() => go("/annonces"))} className={cn("flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.97] xl:px-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active || annoncesMenuOpen ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:bg-card/75 hover:text-foreground")}><Icon className="size-4" />Annonces<ChevronDown className={cn("size-3.5 transition-transform", annoncesMenuOpen && "rotate-180")} /></button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent onMouseEnter={openAnnoncesMenu} onMouseLeave={scheduleCloseAnnoncesMenu} onCloseAutoFocus={event => event.preventDefault()} align="start" sideOffset={10} className="w-[min(94vw,880px)] rounded-xl border-border bg-popover p-0 text-popover-foreground shadow-[0_28px_60px_-28px_rgb(15_23_42_/_0.55)]">
                          <div className="grid gap-6 p-5 sm:grid-cols-[210px_1fr]">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-primary">Type de l’annonce</p>
                              <span aria-hidden="true" className="mt-2 block h-0.5 w-8 rounded-full bg-primary" />
                              <ul className="mt-3.5 space-y-0.5">{HEADER_ANNONCE_TYPE_LINKS.map(type => <li key={type.value}><button type="button" onClick={() => go(`/annonces?type=${type.value}`)} className="block w-full rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary">{type.label}</button></li>)}</ul>
                              <button type="button" onClick={() => go("/annonces")} className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:underline">Voir toutes les annonces <ChevronRight className="size-3.5" /></button>
                            </div>
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-primary">Secteurs{sectorList.length ? ` (${sectorList.length})` : ""}</p>
                              <span aria-hidden="true" className="mt-2 block h-0.5 w-8 rounded-full bg-primary" />
                              <div className="mt-3.5 max-h-[min(46vh,320px)] overflow-y-auto overscroll-contain pr-1 [scrollbar-gutter:stable]">
                                <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2">{sectorList.map(sector => <button key={sector} type="button" onClick={() => go(`/annonces?sector=${encodeURIComponent(sector)}`)} className="truncate rounded-lg px-2 py-1.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary">{sector}</button>)}{!sectorList.length && <p className="col-span-full px-2 py-1.5 text-sm text-muted-foreground">Chargement des secteurs…</p>}</div>
                              </div>
                              <button type="button" onClick={() => go("/secteurs")} className="mt-4 inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:underline">Voir tous les secteurs <ChevronRight className="size-3.5" /></button>
                            </div>
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>;
                    }
                    return (
                      <button
                        type="button"
                        key={item.href}
                        onClick={() => setLocation(item.href)}
                        className={cn(
                          "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.97] xl:px-3.5",
                          active ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:bg-card/75 hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <HeaderSearch isAuthenticated={isAuthenticated} onRequireLogin={() => openEmailAuth("login")} />
                  {/* Cloche, thème et compte regroupés dans une même capsule, à l’identique pour un visiteur et un membre. */}
                  <div data-testid="header-account-group" className="flex shrink-0 items-center gap-0.5 rounded-full border border-border bg-card p-0.5 shadow-xs">
                    {!isAuthenticated && <button type="button" onClick={() => { toast.info("Connectez-vous pour recevoir vos notifications."); openEmailAuth("login"); }} aria-label="Notifications" className={cn(headerIconButton, "hidden sm:grid")}><Bell className="size-[18px]" /></button>}
                    {isAuthenticated && <NotificationBell onNavigate={setLocation} buttonClassName={headerIconButton} />}
                    <HeaderPreferencesMenu onNavigate={setLocation} triggerClassName={headerIconButton} />
                    {/* Visiteur sur petit écran : ni cloche ni séparateur, pour laisser la place au mot « Connexion ». */}
                    <span aria-hidden="true" className={cn("mx-0.5 h-5 w-px shrink-0 bg-border", !isAuthenticated && "hidden sm:block")} />
                    {authLoading && !isAuthenticated ? <span aria-hidden="true" data-testid="header-account-loading" className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-secondary sm:w-28" /> : isAuthenticated ? <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <button type="button" aria-label="Ouvrir le menu Compte" className={cn(accountPill, location.startsWith("/compte") ? "bg-card text-primary shadow-sm" : "text-foreground")}>
                          <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-xs font-extrabold uppercase tracking-tight text-primary">
                            {profilePhotoUrl ? <img src={mediaUrl(profilePhotoUrl)} alt="" className="size-full object-cover" /> : accountInitials ? <span>{accountInitials}</span> : <CircleUserRound className="size-[18px]" />}
                          </span>
                          <span title={user?.name ?? undefined} className="hidden whitespace-nowrap sm:block">{accountFirstName}</span><ProfileBadge verified={ownProfileVerified} userId={user?.id} className="hidden sm:inline-flex" />
                          <ChevronDown className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent onCloseAutoFocus={event => event.preventDefault()} align="end" sideOffset={8} className="w-64 rounded-xl border-border bg-popover p-2 text-popover-foreground shadow-[0_20px_45px_-24px_rgb(15_23_42_/_0.52)]">
                        <div className="px-2.5 py-2">
                          <p className="text-xs font-extrabold uppercase tracking-[.13em] text-primary">Votre espace</p>
                          <p className="mt-1 flex min-w-0 items-center gap-1 text-sm font-bold text-foreground"><span title={user?.name || user?.email || undefined} className="truncate">{user?.name || user?.email || "Compte Serasera"}</span><ProfileBadge verified={ownProfileVerified} userId={user?.id} /></p>
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setLocation("/compte")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <CircleUserRound className="mr-2 size-4" />Tableau de bord
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/creer")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <Plus className="mr-2 size-4" />Créer une publication
                        </DropdownMenuItem>
                        {/* Concevoir et vendre tiennent dans une seule page à deux onglets (`/studio`). */}
                        <DropdownMenuItem onSelect={() => setLocation("/studio")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <Wand2 className="mr-2 size-4" />Studio
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/studio?onglet=vendre")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <Store className="mr-2 size-4" />Vendre sur la Marketplace
                        </DropdownMenuItem>
                        {/* Espace collaboratif : groupes, puis les outils rattachés à un groupe. */}
                        <DropdownMenuSeparator />
                        <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-extrabold uppercase tracking-[.13em] text-muted-foreground">Collaborer</p>
                        <DropdownMenuItem onSelect={() => setLocation("/groupes")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <UsersRound className="mr-2 size-4" />Groupes
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/delphi")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <Target className="mr-2 size-4" />Sondages Delphi
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/sondages")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <CalendarCheck className="mr-2 size-4" />Sondages de dates
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/depenses")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <HandCoins className="mr-2 size-4" />Partage des dépenses
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setLocation("/portefeuille")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <Wallet className="mr-2 size-4" />Portefeuille
                        </DropdownMenuItem>
                        {user?.role === "admin" && <DropdownMenuItem onSelect={() => setLocation("/super-admin")} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">
                          <ShieldCheck className="mr-2 size-4" />Super administration
                        </DropdownMenuItem>}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled={authLoading} onSelect={() => { void logout().then(() => { toast.success("Vous êtes déconnecté."); setLocation("/"); }).catch(() => toast.error("La déconnexion a rencontré un problème.")); }} className="cursor-pointer rounded-lg py-2.5 font-semibold text-destructive focus:bg-destructive/10 focus:text-destructive">
                          <LogOut className="mr-2 size-4" />Déconnexion
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu> : <button type="button" onClick={() => openEmailAuth("login")} aria-label="Connexion à Serasera" className={cn(accountPill, "px-3 text-primary sm:px-0.5 sm:text-foreground")}>
                      {/* Petit écran : le mot seul, pour tenir dans l’en-tête à côté du menu. */}
                      <span className="hidden size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground sm:grid"><CircleUserRound className="size-[18px]" /></span>
                      <span className="font-bold sm:font-semibold">Connexion</span>
                      <ChevronRight className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
                    </button>}
                  </div>
                </div>
              </div>
            </header>
            <main ref={mainRef}>{children}</main>
            <nav aria-label="Navigation mobile" data-hidden={inConversation ? "" : undefined} className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_32px_-24px_rgb(15_23_42_/_0.55)] backdrop-blur-xl data-[hidden]:hidden lg:hidden"><div className="mx-auto flex h-16 max-w-md items-center justify-between px-2">
              {mobileNavigation.map(item => {
                const Icon = item.icon;
                const active = item.href === "/" ? location === "/" : item.href === "/offres" ? location === "/emplois" || location.startsWith("/offres") : location.startsWith(item.href);
                const isCreate = item.href === "/creer";
                if (item.href === "/offres") return <DropdownMenu key={item.href} open={mobileOffersOpen} onOpenChange={setMobileOffersOpen}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label="Ouvrir le menu Offres" aria-expanded={mobileOffersOpen} aria-current={active ? "page" : undefined} className={cn("relative flex min-w-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition-[color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active || mobileOffersOpen ? "text-primary" : "text-muted-foreground")}><span className="grid size-5 place-items-center"><Icon className="size-[19px]" strokeWidth={2.1} /></span><span>Offres</span></button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent data-testid="mobile-offers-menu" align="center" side="top" sideOffset={18} className="z-[70] max-h-[calc(100dvh-7.5rem)] w-[min(92vw,300px)] overflow-y-auto rounded-xl border-0 bg-popover p-2 text-popover-foreground shadow-[0_20px_45px_-24px_rgb(15_23_42_/_0.52)]"><div className="px-2.5 py-2"><p className="text-xs font-extrabold uppercase tracking-[.13em] text-primary">Explorer les offres</p><p className="mt-1 text-xs text-muted-foreground">Choisissez une catégorie.</p></div><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => { setLocation("/offres"); setMobileOffersOpen(false); }} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary"><Search className="mr-2 size-4" aria-hidden="true" />Toutes les offres</DropdownMenuItem>{OFFER_CATEGORIES.map(category => { const CategoryIcon = OFFER_CATEGORY_ICONS[category.slug] ?? BriefcaseBusiness; return <DropdownMenuItem key={category.slug} onSelect={() => { setLocation(`/offres/${category.slug}`); setMobileOffersOpen(false); }} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary"><CategoryIcon className="mr-2 size-4" aria-hidden="true" />{category.navigationLabel}</DropdownMenuItem>; })}</DropdownMenuContent>
                </DropdownMenu>;
                if (item.href === "/annonces") return <DropdownMenu key={item.href} open={mobileAnnoncesOpen} onOpenChange={setMobileAnnoncesOpen}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label="Ouvrir le menu Annonces" aria-expanded={mobileAnnoncesOpen} aria-current={active ? "page" : undefined} className={cn("relative flex min-w-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition-[color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active || mobileAnnoncesOpen ? "text-primary" : "text-muted-foreground")}><span className="grid size-5 place-items-center"><Icon className="size-[19px]" strokeWidth={2.1} /></span><span>Annonces</span></button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent data-testid="mobile-annonces-menu" align="center" side="top" sideOffset={18} className="z-[70] max-h-[calc(100dvh-7.5rem)] w-[min(92vw,300px)] overflow-y-auto rounded-xl border-0 bg-popover p-2 text-popover-foreground shadow-[0_20px_45px_-24px_rgb(15_23_42_/_0.52)]"><div className="px-2.5 py-2"><p className="text-xs font-extrabold uppercase tracking-[.13em] text-primary">Explorer les annonces</p><p className="mt-1 text-xs text-muted-foreground">Choisissez un type d’annonce.</p></div><DropdownMenuSeparator /><DropdownMenuItem onSelect={() => { setLocation("/annonces"); setMobileAnnoncesOpen(false); }} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary"><Megaphone className="mr-2 size-4" aria-hidden="true" />Toutes les annonces</DropdownMenuItem>{HEADER_ANNONCE_TYPE_LINKS.map(type => <DropdownMenuItem key={type.value} onSelect={() => { setLocation(`/annonces?type=${type.value}`); setMobileAnnoncesOpen(false); }} className="cursor-pointer rounded-lg py-2.5 font-semibold focus:bg-primary/10 focus:text-primary">{type.label}</DropdownMenuItem>)}</DropdownMenuContent>
                </DropdownMenu>;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => setLocation(item.href)}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-w-12 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[10px] font-bold transition-[color,transform] duration-150 ease-[var(--ease-out)] active:scale-[.96]",
                      active ? "text-primary" : "text-muted-foreground",
                      isCreate && !isCreateRoute && "-mt-7 rounded-2xl py-1.5 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isCreate && isCreateRoute && "rounded-2xl py-1.5 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                  >
                    <span className={cn("grid place-items-center", isCreate ? "size-14 rounded-full border border-primary/15 bg-primary/10 text-primary shadow-[0_14px_26px_-16px_color-mix(in_oklab,var(--primary)_55%,transparent)] ring-4 ring-card" : "size-5")}>
                      <Icon className={cn(isCreate ? "size-6" : "size-[19px]")} strokeWidth={isCreate ? 2.7 : 2.1} />
                    </span>
                    <span className={cn(isCreate && "mt-1.5 text-[11px] font-extrabold text-primary")}>{item.label}</span>
                  </button>
                );
              })}
            </div></nav>
            <React.Suspense fallback={null}><MessengerBubble /></React.Suspense>
            {children && !isMessagesRoute && <Footer />}
            <CookieConsentBanner />
            <WelcomeDialog isAuthenticated={isAuthenticated} isAuthLoading={authLoading} onSelectMode={openEmailAuth} />
            <GuestInviteDialog isAuthenticated={isAuthenticated} onSelectMode={openEmailAuth} />
            <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode={authDialogMode} />

          </div>
        </PaymentCheckoutProvider>
      </MessagingProvider>
    </HeaderActivityContext.Provider>
  );
}

function Footer() {
  return (
    <footer className="hidden border-t border-border/80 py-6 lg:block">
      <div className="container flex max-w-[1180px] items-center justify-between text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} Serasera · Offres d’emploi et opportunités</span>
        <span className="font-medium text-foreground/70">Votre prochain chapitre commence ici.</span>
      </div>
    </footer>
  );
}

/**
 * Titre en deux styles : à partir du 2e mot (le suivant si le 2e n’est que de la
 * ponctuation) jusqu’à la fin, serif italique un peu grasse, couleur du thème (`.title-accent`). Le titre complet reste un texte
 * continu (masqué visuellement) pour les lecteurs d’écran, la recherche et les tests ;
 * la version stylée est affichée mais ignorée des technologies d’assistance.
 */
export { AccentTitle };

export function PageHeading({ eyebrow, title, description, action, titleClassName }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode; titleClassName?: string }) {
  return (
    <div className="mb-4 flex flex-col gap-5 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.17em] text-primary">{eyebrow}</p>}
        <h1 className={cn("font-display font-extrabold tracking-[-0.055em] text-foreground", titleClassName || "text-[clamp(1.9rem,4vw,3rem)]")}><AccentTitle text={title} /></h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function applicationEmailHref(email: string, subject?: string | null) {
  const normalizedSubject = subject?.trim();
  return normalizedSubject ? `mailto:${email}?subject=${encodeURIComponent(normalizedSubject)}` : `mailto:${email}`;
}

/**
 * Prépare un brouillon d'e-mail de candidature (.eml) pour une offre « e-mail uniquement » :
 * destinataire, objet et corps pré-remplis, CV du profil joint automatiquement quand il existe.
 * Le fichier est téléchargé puis ouvert par le client de messagerie du candidat.
 */
export function useApplicationEmailDraft() {
  return trpc.jobs.applicationEmailDraft.useMutation({
    onSuccess: result => {
      try {
        const binary = atob(result.contentBase64);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        const url = URL.createObjectURL(new Blob([bytes], { type: "message/rfc822" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = result.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
        toast.success(result.hasAttachment
          ? "Brouillon d’e-mail prêt, CV joint. Ouvrez le fichier téléchargé dans votre messagerie, puis envoyez-le."
          : "Brouillon d’e-mail prêt. Ouvrez le fichier téléchargé, ajoutez vos pièces (CV, lettre de motivation…), puis envoyez-le.");
      } catch {
        toast.error("Le brouillon n’a pas pu être ouvert. Réessayez ou écrivez directement au recruteur.");
      }
    },
    onError: error => toast.error(error.message || "Impossible de préparer le brouillon de candidature."),
  });
}

/** Une échéance est inclusive : dès l’instant où elle est atteinte, les candidatures sont closes. */
export function isApplicationDeadlineExpired(applicationDeadline?: Date | string | null, now = new Date()) {
  if (!applicationDeadline) return false;
  const deadline = new Date(applicationDeadline).getTime();
  return Number.isFinite(deadline) && deadline <= now.getTime();
}

/** Une offre est urgente lorsque sa candidature ferme dans les sept prochains jours. */
export function isApplicationDeadlineUrgent(applicationDeadline?: Date | string | null, now = new Date()) {
  if (!applicationDeadline) return false;
  const deadline = new Date(applicationDeadline).getTime();
  const remaining = deadline - now.getTime();
  return Number.isFinite(deadline) && remaining > 0 && remaining <= 7 * 24 * 60 * 60 * 1000;
}

function postCardTemplateClass(_template?: PublicationCardTemplate | null) {
  return "rounded-[22px]";
}

function cardPostTypeLabel(postType: PostType): string {
  if (postType === "job") return "Offre d’emploi";
  if (postType === "internship") return "Offre de stage";
  if (postType === "service") return "Service professionnel";
  return POST_TYPE_LABELS[postType];
}

/** Visuel lourd mémoïsé : ne se redessine pas quand la carte change d’état (panneau, menu…). */
const NetworkPostTemplateVisual = React.memo(NetworkPostTemplateVisualView);

/**
 * Carte-affiche d’une annonce de candidat (design du Studio ou de la Marketplace) : son titre
 * professionnel, puis tarif (service), lieu, contrat recherché et secteur.
 */
function announcementPosterData(post: NetworkPost) {
  const preset = resolveSectorCardPreset(post.sector);
  const postType = post.postType || "other";
  const price = formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA");
  const quote = post.priceUnit === "quote" || !price;
  const rows = [
    postType === "service" ? { icon: BadgeDollarSign, label: "Tarif", value: quote ? "Sur devis" : `${servicePriceUnitLabel(post.priceUnit)} ${price}` } : null,
    { icon: MapPin, label: "Lieu", value: post.location || "À préciser" },
    post.desiredContract?.trim() ? { icon: BookOpen, label: "Contrat recherché", value: post.desiredContract.trim() } : null,
    post.sector ? { icon: BriefcaseBusiness, label: "Secteur", value: post.sector } : null,
  ].filter((item): item is { icon: LucideIcon; label: string; value: string } => Boolean(item));
  return {
    title: post.ownerSubtitle?.trim() || post.ownerName || post.title,
    headline: post.cardHeadline?.trim() || announcementTypeLabel(postType),
    rows,
    template: post.cardTemplate ? normalizeCardTemplate(post.cardTemplate) : preset.style,
    accent: isValidCardAccent(post.cardAccentColor) ? post.cardAccentColor : preset.accent,
    options: normalizeCardOptions(post.cardOptions),
    sectorIcon: preset.icon,
    ownerName: post.ownerName,
  };
}

/** Affiche d’une annonce réduite pour tenir dans la couverture d’une carte compacte (sans la rogner). */
function AnnouncementPosterCover({ post }: { post: NetworkPost }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(160);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setSize(Math.max(80, Math.min(element.clientWidth, element.clientHeight) - 12));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const data = announcementPosterData(post);
  return <div ref={ref} data-testid="announcement-poster-cover" aria-hidden="true" className="absolute inset-0 grid place-items-center overflow-hidden" style={{ background: `linear-gradient(135deg, color-mix(in oklab, ${data.accent} 26%, var(--card)), color-mix(in oklab, ${data.accent} 8%, var(--card)))` }}>
    <div className="pointer-events-none overflow-hidden rounded-md shadow-[0_12px_28px_-14px_rgb(15_23_42_/_0.7)]" style={{ width: size, height: size }}>
      <div style={{ width: 600, transform: `scale(${size / 600})`, transformOrigin: "top left" }}><PublicationPosterCard data={{ ...data, options: { ...data.options, motion: "none" } }} /></div>
    </div>
  </div>;
}

function NetworkPostTemplateVisualView({ post, onOpenDetails, interactive = true }: { post: NetworkPost; onOpenDetails: () => void; interactive?: boolean }) {
  const preset = resolveSectorCardPreset(post.sector);
  const postType = post.postType || "job";
  // Le secteur fixe le modèle recommandé (un modèle Services pour un service) ; une valeur explicite le remplace.
  const serviceDefault = postType === "service" && !post.cardTemplate ? defaultServiceTemplate(post.sector) : null;
  const style = post.cardTemplate ? normalizeCardTemplate(post.cardTemplate) : serviceDefault ?? preset.style;
  const accent = isValidCardAccent(post.cardAccentColor) ? post.cardAccentColor : serviceDefault ? templatePalette(serviceDefault)?.primary ?? preset.accent : preset.accent;

  const isApplication = postType === "job" || postType === "internship";
  const isTraining = postType === "training";
  const salary = formatSalary(post.salaryMin, post.salaryMax, post.salaryCurrency || "EUR");
  const qualificationValue = formatQualification(post.requiredDegree, post.requiredEducation);
  const experienceValue = post.requiredExperience?.trim();
  const experienceLabel = experienceValue && /^\d+(?:[.,]\d+)?$/.test(experienceValue) ? `${experienceValue} an${experienceValue === "1" ? "" : "s"} d’expérience` : experienceValue;
  const deadlineValue = post.applicationDeadline && !isApplicationDeadlineExpired(post.applicationDeadline)
    ? new Date(post.applicationDeadline).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
    : null;
  const contractModeValue = [
    isApplication && post.contractType ? contractLabel(post.contractType) : null,
    isApplication && post.workMode ? workModeLabel(post.workMode) : null,
  ].filter((value): value is string => Boolean(value)).join(" - ");
  const shortDate = (value: Date | string) => new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const trainingPrice = isTraining ? formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA") : null;
  const servicePrice = postType === "service" ? formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA") : null;
  const serviceQuote = post.priceUnit === "quote" || !servicePrice;
  const serviceFeatures = post.skills?.length ? post.skills.join(", ") : post.profession?.trim() || null;
  const metadata = postType === "service" ? [
    { icon: BadgeDollarSign, label: "Tarif", value: serviceQuote ? "Sur devis" : servicePrice! },
    !serviceQuote ? { icon: Receipt, label: "Formule", value: servicePriceUnitLabel(post.priceUnit) } : null,
    post.serviceAvailability ? { icon: Clock, label: "Disponibilité", value: post.serviceAvailability } : null,
    { icon: MapPin, label: "Lieu", value: post.location || "À préciser" },
    serviceFeatures ? { icon: ListChecks, label: "Prestations", value: serviceFeatures } : null,
  ].filter((item): item is { icon: LucideIcon; label: string; value: string } => Boolean(item)) : isTraining ? [
    { icon: MapPin, label: "Lieu", value: post.location || "À préciser" },
    post.trainingStartAt ? { icon: CalendarDays, label: "Début de la formation", value: shortDate(post.trainingStartAt) } : null,
    post.durationLabel ? { icon: Clock, label: "Durée", value: post.durationLabel } : null,
    qualificationValue ? { icon: GraduationCap, label: "Niveau et formation", value: qualificationValue } : null,
    { icon: BarChart3, label: "Tarif", value: trainingPrice || "Sur demande" },
  ].filter((item): item is { icon: LucideIcon; label: string; value: string } => Boolean(item)) : [
    { icon: MapPin, label: "Lieu", value: post.location || "À préciser" },
    qualificationValue ? { icon: GraduationCap, label: "Niveau et formation", value: qualificationValue } : null,
    experienceLabel ? { icon: BriefcaseBusiness, label: "Expérience", value: experienceLabel } : null,
    contractModeValue ? { icon: BookOpen, label: postType === "internship" ? "Type de stage" : "Contrat", value: contractModeValue } : null,
    postType === "internship" && post.durationLabel ? { icon: CalendarDays, label: "Durée du stage", value: post.durationLabel } : null,
    deadlineValue ? { icon: CalendarDays, label: "Date limite", value: deadlineValue } : salary ? { icon: BarChart3, label: "Rémunération", value: salary } : null,
  ].filter((item): item is { icon: LucideIcon; label: string; value: string } => Boolean(item));

  if (post.kind === "announcement") return <PublicationPosterCard
    data={announcementPosterData(post)}
    interactive={interactive}
    onOpen={onOpenDetails}
    ariaLabel={`Afficher les détails de l’annonce de ${post.ownerName}`}
    className="mt-4 -mx-4 shadow-[0_18px_34px_-26px_rgba(15,23,42,0.78)] sm:-mx-5"
  />;

  return <PublicationPosterCard
    data={{ title: post.title, headline: post.cardHeadline?.trim() || cardPostTypeLabel(postType), rows: metadata, template: style, accent, options: normalizeCardOptions(post.cardOptions), sectorIcon: preset.icon, ownerName: post.isAnonymous ? null : post.ownerName, contact: posterContact(post) }}
    interactive={interactive}
    onOpen={onOpenDetails}
    ariaLabel={`Afficher les détails de ${post.title}`}
    className="mt-4 -mx-4 shadow-[0_18px_34px_-26px_rgba(15,23,42,0.78)] sm:-mx-5"
  />;
}

type PageSkeletonVariant = "list" | "feed" | "detail" | "default";

/** Gabarit de chargement d’après l’URL : il reprend la structure de la page attendue. */
function skeletonVariantFor(pathname: string): PageSkeletonVariant {
  if (pathname === "/") return "feed";
  if (/^\/(offres|annonces)\/\d+/.test(pathname) || pathname.startsWith("/annuaire/")) return "detail";
  if (/^\/(offres|emplois|annonces|candidats|recruteurs|profil|secteurs)(\/|$)/.test(pathname)) return "list";
  return "default";
}

const skeletonCard = "rounded-[22px] border border-border/60 bg-card/70";
const PAGE_SKELETONS: Record<PageSkeletonVariant, React.ReactNode> = {
  // Listes (Offres, Annonces, Candidats, Recruteurs) : en-tête, recherche, filtres, rangées et colonne droite.
  list: <div className="container mx-2 w-auto max-w-[1180px] py-4 sm:mx-auto sm:w-full">
    <div className="grid min-w-0 items-start gap-2 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
      <section className="min-w-0">
        <Skeleton className="h-3 w-20 rounded-full" /><Skeleton className="mt-3 h-7 w-[min(70%,18rem)] rounded-lg" /><Skeleton className="mt-2 h-4 w-[min(92%,30rem)] rounded-lg" />
        <Skeleton className="mt-5 h-12 w-full rounded-xl" />
        <div className="mt-3 flex gap-1.5 overflow-hidden">{[88, 96, 84, 110, 104, 92].map((width, index) => <Skeleton key={index} className="h-9 shrink-0 rounded-full" style={{ width }} />)}</div>
        <Skeleton className="mt-3 h-[58px] w-full rounded-2xl" />
        <div className="mt-4 space-y-2.5">{[0, 1, 2, 3, 4].map(index => <div key={index} className="flex gap-3 rounded-2xl border border-border/60 bg-card/70 p-4"><Skeleton className="size-12 shrink-0 rounded-xl" /><div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-3 w-24 rounded-full" /><Skeleton className="h-4 w-[min(80%,22rem)] rounded-md" /><Skeleton className="h-3 w-32 rounded-full" /><div className="flex gap-1.5 pt-1"><Skeleton className="h-6 w-24 rounded-md" /><Skeleton className="h-6 w-16 rounded-md" /><Skeleton className="h-6 w-20 rounded-md" /></div></div></div>)}</div>
      </section>
      <aside className="hidden space-y-3 lg:block"><div className={cn(skeletonCard, "h-[340px]")} /><div className={cn(skeletonCard, "h-[150px] border-dashed")} /></aside>
    </div>
  </div>,
  // Réseau : trois colonnes (profil et chiffres, fil, recommandations).
  feed: <div className="container mx-2 w-auto max-w-[1180px] px-0 py-4 sm:mx-auto sm:w-full sm:px-4">
    <div className="grid min-w-0 items-start gap-2 sm:gap-3 lg:grid-cols-[210px_minmax(0,1fr)_290px]">
      <aside className="hidden space-y-3 lg:block"><div className={cn(skeletonCard, "h-[270px]")} /><div className={cn(skeletonCard, "h-[300px]")} /><div className={cn(skeletonCard, "h-[130px]")} /></aside>
      <section className="min-w-0 space-y-3">
        <Skeleton className="h-7 w-[min(70%,18rem)] rounded-lg" />
        <div className="rounded-[20px] border border-border/60 bg-card/70 p-3"><Skeleton className="h-20 w-full rounded-xl" /><Skeleton className="mt-3 h-10 w-full rounded-full" /><div className="mt-3 flex gap-1.5">{[0, 1, 2, 3].map(index => <Skeleton key={index} className="h-8 w-24 rounded-full" />)}</div></div>
        <Skeleton className="h-12 w-full rounded-2xl" />
        {[0, 1].map(index => <div key={index} className={cn(skeletonCard, "overflow-hidden")}><div className="flex items-center gap-3 p-4"><Skeleton className="size-11 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-40 rounded-full" /><Skeleton className="h-3 w-28 rounded-full" /></div></div><Skeleton className="h-60 w-full rounded-none" /><div className="p-3"><Skeleton className="h-10 w-full rounded-full" /></div></div>)}
      </section>
      <aside className="hidden space-y-3 lg:block"><div className={cn(skeletonCard, "h-[330px]")} /><div className={cn(skeletonCard, "h-[260px]")} /><div className={cn(skeletonCard, "h-[200px]")} /></aside>
    </div>
  </div>,
  // Détail (offre, annonce, fiche annuaire) : couverture, identité, contenu et colonne latérale.
  detail: <div className="container mx-2 w-auto max-w-[1180px] py-4 sm:mx-auto sm:w-full">
    <Skeleton className="h-4 w-56 rounded-full" />
    <Skeleton className="mt-4 h-36 w-full rounded-[22px] sm:h-44" />
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="space-y-3"><Skeleton className="h-8 w-[min(80%,26rem)] rounded-lg" /><Skeleton className="h-4 w-48 rounded-full" /><div className="flex gap-2 pt-1">{[0, 1, 2].map(index => <Skeleton key={index} className="h-7 w-24 rounded-full" />)}</div><div className={cn(skeletonCard, "mt-3 h-72")} /></div>
      <aside className="hidden space-y-3 lg:block"><div className={cn(skeletonCard, "h-56")} /><div className={cn(skeletonCard, "h-40")} /></aside>
    </div>
  </div>,
  default: <div className="container max-w-[1180px] py-4 space-y-5"><Skeleton className="h-4 w-24 rounded-full" /><Skeleton className="h-10 w-[min(90%,32rem)] rounded-xl" /><Skeleton className="h-5 w-[min(76%,38rem)] rounded-lg" /><div className="grid gap-3 md:grid-cols-2"><Skeleton className="h-52 w-full rounded-[22px]" /><Skeleton className="h-52 w-full rounded-[22px]" /></div></div>,
};

/**
 * Chargement d’une page : squelette qui a la forme de la page attendue (le passage au contenu
 * ne change pas la mise en page) et hauteur d’écran (le pied de page ne remonte pas).
 */
export function PageLoading({ label = "Chargement de votre espace…", variant }: { label?: string; variant?: PageSkeletonVariant }) {
  useHeaderActivity(`page-loading-${label}`, true);
  const resolved = variant ?? (typeof window === "undefined" ? "default" : skeletonVariantFor(window.location.pathname));
  return <div role="status" aria-live="polite" className="min-h-[calc(100dvh-4rem)]"><span className="sr-only">{label}</span><div data-testid="page-loading-skeleton" data-variant={resolved} aria-hidden="true" className="animate-pulse">{PAGE_SKELETONS[resolved]}</div></div>;
}

/**
 * Écran d’attente avant l’affichage de l’application (session en cours de vérification) :
 * même en-tête fixe que l’application et même squelette de page, pour éviter tout saut.
 */
export function AppBootLoading({ label }: { label: string }) {
  return <div className="min-h-screen bg-background pt-14 sm:pt-16">
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="container flex h-14 max-w-[1180px] items-center justify-between gap-3 sm:h-16"><Logo /><Skeleton className="h-9 w-28 rounded-full" /></div>
    </div>
    <PageLoading label={label} />
  </div>;
}

// Sans cela, les libellés relatifs ("À l'instant", "Il y a 5 min") calculés au
// rendu restent figés tant que rien d'autre ne force un nouveau rendu.
function useRelativeTimeTick(intervalMs = 60000) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(tick => tick + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}

/** Billet d’un événement payant : achat (fenêtre de paiement), billet du membre ou billetterie de l’organisateur. */
export function useEventTicketAction(post: Pick<NetworkPost, "id" | "isOwnedByMe" | "myTicketCount">) {
  const { isAuthenticated } = useAuth();
  const { openCheckout } = usePaymentCheckout();
  const [authOpen, setAuthOpen] = useState(false);
  const buyTicket = () => {
    if (post.isOwnedByMe || (post.myTicketCount ?? 0) > 0) return navigate("/compte?tab=tickets");
    if (!isAuthenticated) {
      toast.info("Connectez-vous ou inscrivez-vous pour prendre un billet.");
      return setAuthOpen(true);
    }
    openCheckout({ product: { kind: "event_ticket", jobId: post.id, quantity: 1 } });
  };
  const authDialog = authOpen ? <AuthDialog open={authOpen} onOpenChange={setAuthOpen} initialMode="login" /> : null;
  return { buyTicket, authDialog };
}

export function JobCard({ job, onApply, onToggleSaved, applying = false, saving = false, compact = false, displayMode = "grid" }: { job: JobListing; onApply?: (job: JobListing) => void; onToggleSaved?: (job: JobListing) => void; applying?: boolean; saving?: boolean; compact?: boolean; displayMode?: "grid" | "list" }) {
  useRelativeTimeTick();
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency);
  const price = formatSalary(job.priceMin ?? null, job.priceMax ?? null, job.priceCurrency || "MGA");
  const isApplication = job.postType === "job" || job.postType === "internship";
  const isExpired = isApplication && isApplicationDeadlineExpired(job.applicationDeadline);
  const isUrgent = isApplication && !isExpired && isApplicationDeadlineUrgent(job.applicationDeadline);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const applicationDraft = useApplicationEmailDraft();
  const { isAuthenticated } = useAuth();
  const clickMutation = trpc.network.recordClick.useMutation();
  const openDetails = () => { if (isAuthenticated) clickMutation.mutate({ postKind: "job", postId: job.id }); setDetailsOpen(true); };
  const ownerName = job.isAnonymous ? "Recruteur anonyme" : job.companyName || "Entreprise partenaire";
  const companyInitial = (ownerName.trim().charAt(0) || "?").toUpperCase();
  const sourceLabel = (() => {
    if (!job.sourceUrl) return null;
    try { return new URL(job.sourceUrl).hostname.replace(/^www\./, ""); } catch { return null; }
  })();
  const detailPost: NetworkPost = { feedId: `job-${job.id}`, id: job.id, kind: "job", title: job.title, body: job.summary, postType: job.postType, sector: job.sector, skills: job.skills ?? [], location: job.location, workMode: job.workMode, contractType: job.contractType, desiredContract: null, salaryMin: job.salaryMin, salaryMax: job.salaryMax, salaryCurrency: job.salaryCurrency, eventStartAt: job.eventStartAt, eventEndAt: job.eventEndAt, capacity: job.capacity, trainingStartAt: job.trainingStartAt, durationLabel: job.durationLabel, priceMin: job.priceMin, priceMax: job.priceMax, priceCurrency: job.priceCurrency, priceUnit: job.priceUnit, serviceAvailability: job.serviceAvailability, roleMission: job.roleMission, requiredProfile: job.requiredProfile, requiredDegree: job.requiredDegree, requiredEducation: job.requiredEducation, requiredExperience: job.requiredExperience, cardTemplate: job.cardTemplate, cardAccentColor: job.cardAccentColor, cardHeadline: job.cardHeadline, publicationMode: job.publicationMode, contactEmail: job.contactEmail || "", emailOnlyApplications: job.emailOnlyApplications, applicationEmailSubject: job.applicationEmailSubject, sourceUrl: job.sourceUrl, imageUrl: job.imageUrl || null, imageUrls: job.imageUrls, applicationDeadline: job.applicationDeadline, isSponsored: job.isSponsored, createdAt: job.createdAt, ownerName, ownerSubtitle: job.companyIndustry, ownerRole: "Entreprise", ownerPhotoUrl: job.companyPhotoUrl, isAnonymous: job.isAnonymous, isOwnedByMe: job.companyIsOwnedByMe, ticketPrice: job.ticketPrice, ticketsSold: job.ticketsSold, myTicketCount: job.myTicketCount };
  const ticket = useEventTicketAction(detailPost);
  const tone = POST_TYPE_TONES[job.postType] ?? POST_TYPE_TONES.other;
  const TypeIcon = POST_TYPE_ICONS[job.postType] ?? Sparkles;
  const daysLeft = isApplication && job.applicationDeadline && !isExpired ? Math.max(0, Math.ceil((new Date(job.applicationDeadline).getTime() - Date.now()) / 86_400_000)) : null;
  const money = salary || price;
  const deadlineText = isApplication && job.applicationDeadline ? (isExpired ? "Clôturée" : daysLeft !== null && daysLeft <= 7 ? (daysLeft <= 1 ? "Aujourd’hui" : `Plus que ${daysLeft} j`) : formatShortDate(job.applicationDeadline)) : null;
  const deadlineTone = isExpired ? "text-destructive" : isUrgent ? "text-rose-600 dark:text-rose-400" : "text-foreground";
  // Ruban d’angle : un seul statut, le plus important (Urgent reste signalé à côté d’un ruban Sponsorisé).
  const isNew = !isExpired && Date.now() - new Date(job.createdAt).getTime() < 2 * 86_400_000;
  const ribbon: RibbonTone | null = isExpired ? "closed" : job.isSponsored ? "sponsored" : isUrgent ? "urgent" : isNew ? "new" : null;
  const keyInfo = [
    { key: "location", icon: MapPin, label: job.location },
    job.contractType && { key: "contract", icon: BriefcaseBusiness, label: contractLabel(job.contractType), className: "uppercase" },
    isApplication && { key: "work-mode", icon: workModeIcon(job.workMode), label: workModeLabel(job.workMode), className: "capitalize" },
    job.requiredDegree && { key: "degree", icon: GraduationCap, label: job.requiredDegree, className: "max-w-[13rem]" },
    job.requiredExperience && { key: "experience", icon: Award, label: job.requiredExperience, className: "max-w-[13rem]" },
    job.postType === "event" && job.eventStartAt && { key: "event-date", icon: CalendarDays, iconClassName: tone.icon, label: `Le ${formatShortDate(job.eventStartAt)}` },
    job.postType === "event" && job.capacity ? { key: "capacity", icon: UsersRound, label: `${job.capacity} places` } : null,
    job.postType === "training" && job.trainingStartAt && { key: "training-start", icon: CalendarDays, label: `Dès le ${formatShortDate(job.trainingStartAt)}` },
    (job.postType === "training" || job.postType === "internship") && job.durationLabel && { key: "duration", icon: Clock, label: job.durationLabel },
    job.postType === "service" && job.serviceAvailability && { key: "availability", icon: Clock, label: job.serviceAvailability },
    sourceLabel && { key: "source", label: `par ${sourceLabel}` },
  ].filter(Boolean) as InfoChip[];
  const skills = (job.skills ?? []).map(skill => ({ key: skill, label: skill }));
  return (
    <article data-view={displayMode} data-card-template={job.cardTemplate || "standard"} role="button" tabIndex={0} aria-label={`Voir le détail de ${job.title}`} onClick={event => { if (isDirectCardClick(event)) openDetails(); }} onKeyDown={event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); openDetails(); } }} className={cn("@container group relative cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-card p-3 text-left outline-none shadow-xs transition-[box-shadow,border-color,transform] duration-200 ease-[var(--ease-out)] hover:-translate-y-px hover:border-foreground/15 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary @lg:p-4", job.isSponsored && "border-primary/25 hover:border-primary/40", isExpired && "opacity-75", compact && "p-3")}>
      {/* Liseré de la couleur du type, révélé au survol. */}
      <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-[3px] origin-center scale-y-50 opacity-0 transition-[opacity,transform] duration-200 group-hover:scale-y-100 group-hover:opacity-100", tone.bar)} />
      {ribbon && <CardRibbon tone={ribbon} />}
      {/* Carte étroite (mobile, grille) : heure sur la ligne du type, date limite au bout des infos clés,
          sans colonne de droite. Carte large (@lg) : colonne de droite comme la vue Liste. */}
      <div data-testid="job-list-card-content" className="flex items-stretch gap-3 @lg:gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex min-w-0 items-center gap-1.5 @lg:mb-1.5">
            <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[.06em]", tone.badge)}><TypeIcon aria-hidden="true" className="size-3" />{POST_TYPE_LABELS[job.postType]}</span>
            {job.sector && <span className="min-w-0 truncate text-[11px] font-semibold text-muted-foreground">{job.sector}</span>}
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap pl-1 text-[11px] font-semibold text-muted-foreground @lg:hidden"><Clock className="size-3" />{formatRelativeDate(job.createdAt)}</span>
          </div>
          <h2 className="min-w-0 line-clamp-2 text-[15px] font-bold leading-[1.25] tracking-[-0.015em] text-ink transition-colors group-hover:text-primary sm:text-base">{job.title}</h2>
          <p data-testid="job-recruiter-identity" className="mt-0.5 flex min-w-0 items-center gap-x-1.5 py-0.5 text-xs font-semibold text-muted-foreground [&>*:not(:first-child)]:shrink-0">
            <span className="min-w-0 truncate text-foreground">{ownerName}</span>
            {!job.isAnonymous && <ProfileBadge verified={job.companyVerificationStatus === "verified"} userId={job.companyOwnerUserId} />}
            {!job.isAnonymous && job.companyOwnerUserId && !job.companyIsOwnedByMe && !job.companyFollowedByMe && <><span aria-hidden="true" className="text-border">·</span><FollowProfileButton targetUserId={job.companyOwnerUserId} compact className="h-6 shrink-0 border-0 bg-transparent px-0 hover:bg-transparent hover:underline" /></>}
          </p>
          {/* Infos clés sur une seule ligne ; « ⋯ » ouvre les autres. */}
          <div className="mt-2 flex min-w-0 items-center gap-2">
            <KeyInfoChips items={keyInfo} className="flex-1" />
            {deadlineText && <span className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-bold @lg:hidden", deadlineTone)}><CalendarClock aria-hidden="true" className="size-3.5" />{deadlineText}</span>}
          </div>
        </div>
        <div aria-hidden={job.companyPhotoUrl ? undefined : "true"} style={job.companyPhotoUrl ? undefined : { "--avatar-hue": nameHue(ownerName) } as React.CSSProperties} className={cn("order-first ml-1 mt-6 grid size-12 shrink-0 place-items-center self-center overflow-hidden rounded-xl ring-1 @lg:mt-4 @lg:size-14", job.companyPhotoUrl ? "bg-secondary ring-border" : "tinted-avatar")}>
          {job.companyPhotoUrl ? <img src={mediaUrl(job.companyPhotoUrl)} alt={`Photo de profil de ${ownerName}`} loading="lazy" decoding="async" className="size-full object-cover" /> : <span className="font-display text-lg font-extrabold">{companyInitial}</span>}
        </div>
        <div data-testid="job-list-top-actions" className="hidden shrink-0 flex-col items-end justify-between gap-1.5 @lg:flex">
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-muted-foreground"><Clock className="size-3.5" />{formatRelativeDate(job.createdAt)}</span>
          {ribbon === "sponsored" && isUrgent && <span data-testid="job-urgent-badge" className="inline-flex items-center gap-1 rounded-md bg-rose-600/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.07em] text-rose-700 dark:text-rose-300"><Siren aria-hidden="true" className="size-3.5" />Urgent</span>}
          {isApplication && job.applicationDeadline
            ? <span data-testid="job-deadline" className="text-right">
              <span className="block text-[10px] font-bold uppercase tracking-[.08em] text-muted-foreground">Date limite</span>
              <span className={cn("mt-0.5 block whitespace-nowrap text-xs font-bold", deadlineTone)}>{deadlineText}</span>
            </span>
            : <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border border-border text-muted-foreground transition-[color,border-color,transform] duration-200 group-hover:translate-x-0.5 group-hover:border-primary/40 group-hover:text-primary"><ArrowUpRight className="size-4" /></span>}
        </div>
      </div>
      {/* Pied de carte : rémunération et compétences, sur toute la largeur (aligné sur le texte dès sm). */}
      {(money || skills.length > 0) && <div className="mt-2.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-dashed border-border/80 pt-2.5 @lg:ml-[76px]">
        {money && <span className="inline-flex min-w-0 items-baseline gap-1.5 text-sm"><span className="shrink-0 text-[10px] font-bold uppercase tracking-[.08em] text-muted-foreground">{salary ? "Salaire" : "Tarif"}</span><Amount>{money}</Amount></span>}
        {skills.length > 0 && <KeyInfoChips items={skills} variant="tag" title="Compétences" className="min-w-[7rem] flex-1" />}
      </div>}
      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}><NetworkPostDetailsPanel post={detailPost} ownerName={ownerName} salary={salary} isJob onTicket={ticket.buyTicket} onApply={onApply ? () => onApply(job) : undefined} onContact={job.emailOnlyApplications && job.contactEmail ? () => applicationDraft.mutate({ jobId: job.id }) : undefined} applying={applying} savedByMe={job.savedByMe} onToggleSave={onToggleSaved ? () => onToggleSaved(job) : undefined} saving={saving} /></Sheet>
      {ticket.authDialog}
    </article>
  );
}

export function JobCardSkeleton() {
  return <div className="rounded-[22px] border border-border/80 bg-card p-5"><div className="flex gap-3"><Skeleton className="size-11 rounded-2xl" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-28" /><Skeleton className="h-5 w-3/4" /></div></div><Skeleton className="mt-4 h-9 w-full" /><div className="mt-4 flex gap-2"><Skeleton className="h-7 w-20 rounded-lg" /><Skeleton className="h-7 w-16 rounded-lg" /></div></div>;
}

/**
 * Bascule optimiste (J’aime, Enregistrer) : l’interface réagit au clic sans attendre
 * le serveur ; la valeur serveur reprend la main dès qu’elle change (ou en cas d’erreur).
 */
function useOptimisticToggle(serverValue: boolean, serverCount = 0) {
  const [override, setOverride] = useState<boolean | null>(null);
  useEffect(() => { setOverride(null); }, [serverValue, serverCount]);
  const value = override ?? serverValue;
  const count = Math.max(0, serverCount + (override === null || override === serverValue ? 0 : override ? 1 : -1));
  return { value, count, set: setOverride };
}

/** Carte du fil, mémoïsée : seule la publication modifiée se re-rend. */
export const NetworkPostCard = React.memo(NetworkPostCardView);

function NetworkPostCardView({ post, onApply, applying = false }: { post: NetworkPost; onApply?: (post: NetworkPost) => void; applying?: boolean }) {
  useRelativeTimeTick();
  const isJob = post.kind === "job";
  const postType = post.postType || "job";
  const PostTypeChipIcon = postType === "internship" ? UserRound : postType === "training" ? FileText : postType === "service" || postType === "other" ? Sparkles : BriefcaseBusiness;
  const candidateStyle = candidateOpennessStyles[postType];
  const salary = formatSalary(post.salaryMin, post.salaryMax, post.salaryCurrency || "EUR");
  const price = formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA");
  const isApplication = isJob && (postType === "job" || postType === "internship");
  const isEvent = isJob && postType === "event";
  const postImages = Array.from(new Set((post.imageUrls?.length ? post.imageUrls : post.imageUrl ? [post.imageUrl] : []).filter(Boolean)));
  // Formation et service sans image : carte-affiche (tous les modèles, dont les modèles Services) ;
  // avec une image : vitrine éditoriale.
  const posterWithoutImage = isJob && post.publicationMode !== "image" && !postImages.length;
  const isProfessionalShowcase = isJob && (postType === "training" || postType === "service") && !posterWithoutImage;
  const eventBackgroundImage = isEvent ? postImages[0] : undefined;
  const professionalVisualImage = isProfessionalShowcase ? postImages[0] : undefined;
  // La carte-affiche composée par Serasera (modèle + couleur + visuel du secteur)
  // ne s'applique qu'aux offres sans image téléversée et hors mode « image ».
  // Dès qu'un recruteur fournit une image, elle est publiée telle quelle
  // (présentation standard : en-tête + titre + repères + image pleine largeur).
  // Annonce de candidat habillée d’un design (Studio ou Marketplace) et sans image : même carte-affiche.
  const usesTemplateVisual = (isJob && !isEvent && !isProfessionalShowcase && post.publicationMode !== "image" && !postImages.length) || (!isJob && Boolean(post.cardTemplate) && !postImages.length);
  const galleryImages = isEvent ? [] : isProfessionalShowcase ? postImages.slice(1) : postImages;
  const actionLabel = postActionLabel(postType);
  const ownerName = safeOwnerName(post.ownerName);
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const applicationDraft = useApplicationEmailDraft();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [ownerProfileOpen, setOwnerProfileOpen] = useState(false);
  const [announcementEditorOpen, setAnnouncementEditorOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogMode, setAuthDialogMode] = useState<AuthDialogMode>("login");
  const [imageBusy, setImageBusy] = useState<"download" | "share" | null>(null);
  const [shareToChat, setShareToChat] = useState<null | { withImage: boolean }>(null);
  const articleRef = useRef<HTMLElement>(null);
  const preparedImage = useRef<Promise<Blob> | null>(null);
  const likeState = useOptimisticToggle(post.likedByMe ?? false, post.likesCount ?? 0);
  const saveState = useOptimisticToggle(post.savedByMe ?? false);
  const liked = likeState.value;
  const saved = saveState.value;
  const likeMutation = trpc.network.toggleLike.useMutation({
    onMutate: () => likeState.set(!liked),
    onSuccess: () => void utils.network.posts.invalidate(),
    onError: error => { likeState.set(null); toast.error(error.message); },
  });
  const saveMutation = trpc.network.toggleSaved.useMutation({
    onMutate: () => saveState.set(!saved),
    onSuccess: () => {
      void utils.network.posts.invalidate();
      void utils.network.savedPosts.invalidate();
    },
    onError: error => { saveState.set(null); toast.error(error.message); },
  });
  const shareMutation = trpc.network.recordShare.useMutation({
    onSuccess: () => void utils.network.posts.invalidate(),
    onError: error => toast.error(error.message),
  });
  // Vues et clics : simples compteurs, sans rechargement du fil (le temps réel les regroupe).
  const viewMutation = trpc.network.recordView.useMutation();
  const clickMutation = trpc.network.recordClick.useMutation();
  const hideMutation = trpc.network.hidePost.useMutation({
    onSuccess: () => {
      void utils.network.posts.invalidate();
      toast.success("Cette publication ne s’affichera plus dans votre actualité.");
    },
    onError: error => toast.error(error.message),
  });
  const deleteMutation = trpc.network.deletePost.useMutation({
    onSuccess: () => {
      void utils.network.posts.invalidate();
      void utils.network.savedPosts.invalidate();
      toast.success("La publication a été supprimée.");
    },
    onError: error => toast.error(error.message),
  });
  const sponsorMutation = trpc.jobs.setTechnicalSponsorship.useMutation({
    onSuccess: (_result, variables) => {
      void utils.network.posts.invalidate();
      void utils.network.jobs.invalidate();
      void utils.profile.jobs.invalidate();
      toast.success(variables.active ? "La promotion a repris." : "La promotion a été arrêtée.");
    },
    onError: error => toast.error(error.message),
  });
  const announcementSponsorMutation = trpc.network.setAnnouncementSponsorship.useMutation({
    onSuccess: (_result, variables) => {
      void utils.network.posts.invalidate();
      toast.success(variables.active ? "La promotion a repris." : "La promotion a été arrêtée.");
    },
    onError: error => toast.error(error.message),
  });
  // Mise en avant payante : l’acheter ouvre la fenêtre de paiement ; l’arrêter ou la reprendre (jours restants) est immédiat.
  const { openCheckout } = usePaymentCheckout();
  const promotionAction = sponsorshipAction(post);
  const togglePromotion = () => {
    if (promotionAction === "buy") return openCheckout({ product: isJob ? { kind: "job_sponsorship", jobId: post.id, placement: "offers", days: 7 } : { kind: "announcement_sponsorship", announcementId: post.id, days: 7 } });
    const active = promotionAction === "resume";
    return isJob ? sponsorMutation.mutate({ jobId: post.id, active }) : announcementSponsorMutation.mutate({ announcementId: post.id, active });
  };
  const promotionPending = sponsorMutation.isPending || announcementSponsorMutation.isPending;
  const eventResponseMutation = trpc.network.toggleEventResponse.useMutation({
    onSuccess: result => {
      void utils.network.posts.invalidate();
      toast.success(result.response === "going" ? "Votre participation est enregistrée." : result.response === "interested" ? "Votre intérêt est enregistré." : "Votre réponse a été retirée.");
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => {
    const visitorId = isAuthenticated ? undefined : getGuestViewerId();
    if (isAuthenticated || visitorId) viewMutation.mutate({ postKind: post.kind, postId: post.id, ...(visitorId ? { visitorId } : {}) });
    // La base dédoublonne définitivement ce décompte par membre ou navigateur et publication.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, post.id, post.kind]);

  const notify = (message: string) => toast.success(message);
  const requireAuthentication = (message = "Connectez-vous pour interagir avec cette publication.") => {
    toast.info(message);
    setAuthDialogMode("login");
    setAuthDialogOpen(true);
  };
  const getPostUrl = () => `${window.location.origin}${postDetailHref(post)}`;
  const copyText = async (value: string, successMessage: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(value);
      notify(successMessage);
      return;
    }
    toast.error("La copie n’est pas disponible dans ce navigateur.");
  };
  const handleShare = async () => {
    if (isAuthenticated) shareMutation.mutate({ postKind: post.kind, postId: post.id });
    await copyText(getPostUrl(), isJob ? "Lien de l’offre copié." : "Lien de la publication copié.");
  };
  const handleCopyLink = () => void copyText(getPostUrl(), "Lien de la publication copié.");
  const handleCopyContact = () => post.contactEmail && void copyText(post.contactEmail, "Coordonnée du recruteur copiée.");
  // Image de la publication : visuel composé (affiche, événement, vitrine), sinon l’image publiée, sinon la carte.
  const buildPostImage = async (): Promise<Blob> => {
    const article = articleRef.current;
    if (!article) throw new Error("Publication introuvable");
    const visual = article.querySelector<HTMLElement>('[data-testid="network-post-template-visual"], [data-testid="network-post-event-card"], [data-testid="network-post-training-card"], [data-testid="network-post-service-card"]');
    if (visual) return nodeToPng(visual);
    if (postImages[0]) {
      try { return await urlToImageBlob(mediaUrl(postImages[0])); } catch { /* image hébergée ailleurs : capture de la carte */ }
    }
    return nodeToPng(article);
  };
  // Préparée dès que l’option est survolée : le partage natif doit suivre de près le clic.
  const prepareImage = () => { if (!preparedImage.current) preparedImage.current = buildPostImage(); };
  const exportPostImage = async (mode: "download" | "share") => {
    if (imageBusy) return;
    setImageBusy(mode);
    const fileName = imageFileName(post.title);
    const pending = toast.loading("Préparation de l’image…");
    try {
      const blob = await (preparedImage.current ?? buildPostImage());
      if (mode === "download") {
        downloadBlob(blob, fileName);
        toast.success("Image téléchargée.", { id: pending });
        return;
      }
      const result = await shareImageBlob(blob, { fileName, title: post.title, text: `${post.title} · ${getPostUrl()}` });
      if (result === "shared" && isAuthenticated) shareMutation.mutate({ postKind: post.kind, postId: post.id });
      if (result === "cancelled") toast.dismiss(pending);
      else toast.success(result === "shared" ? "Image partagée." : result === "copied" ? "Image copiée : collez-la dans votre message ou votre publication." : "Le partage d’image n’est pas disponible ici : l’image a été téléchargée.", {
        id: pending,
        // Membre connecté : envoyer directement l’image dans une discussion Serasera.
        ...(isAuthenticated && result !== "shared" ? { action: { label: "Envoyer en message", onClick: () => setShareToChat({ withImage: true }) } } : {}),
      });
    } catch {
      toast.error("L’image n’a pas pu être générée. Réessayez.", { id: pending });
    } finally {
      preparedImage.current = null;
      setImageBusy(null);
    }
  };
  const navigateTo = (path: string) => { if (typeof window !== "undefined") window.location.assign(path); };
  // Clic sur la carte : aperçu dans le panneau latéral. Menu ⋯ « Voir le détail » : page complète.
  const openDetails = () => { if (isAuthenticated) clickMutation.mutate({ postKind: post.kind, postId: post.id }); setDetailsOpen(true); };
  const handleViewDetails = () => { if (isAuthenticated) clickMutation.mutate({ postKind: post.kind, postId: post.id }); navigate(postDetailHref(post)); };
  const handleEdit = () => {
    if (isJob) return navigateTo(`/compte?editJob=${post.id}`);
    setDetailsOpen(false);
    setAnnouncementEditorOpen(true);
  };
  const handleEventResponse = (response: "going" | "interested") => isAuthenticated ? eventResponseMutation.mutate({ jobId: post.id, response }) : requireAuthentication();
  // Événement payant : billet via la fenêtre de paiement ; billet déjà pris ou organisateur → « Billets » du compte.
  const handleTicket = () => {
    if (post.isOwnedByMe || (post.myTicketCount ?? 0) > 0) return navigate("/compte?tab=tickets");
    if (!isAuthenticated) return requireAuthentication("Connectez-vous ou inscrivez-vous pour prendre un billet.");
    openCheckout({ product: { kind: "event_ticket", jobId: post.id, quantity: 1 } });
  };
  // Références stables vers les dernières versions des actions : les visuels mémoïsés
  // (affiche, vitrines) ne se re-rendent pas à chaque changement d’état de la carte.
  const latestActions = useRef({ openDetails, handleEventResponse, handleTicket });
  latestActions.current = { openDetails, handleEventResponse, handleTicket };
  const stableOpenDetails = useCallback(() => latestActions.current.openDetails(), []);
  const stableRespond = useCallback((response: "going" | "interested") => latestActions.current.handleEventResponse(response), []);
  const stableTicket = useCallback(() => latestActions.current.handleTicket(), []);
  // Démonstration : « Postuler » ouvre seulement la fenêtre d’information.
  const handleApply = (_target: NetworkPost) => openDemoApplyDialog();
  const handleContact = () => {
    if (!isAuthenticated) return requireAuthentication("Connectez-vous ou inscrivez-vous pour contacter ce profil.");
    if (isJob && post.emailOnlyApplications && post.contactEmail) return applicationDraft.mutate({ jobId: post.id });
    if (post.contactEmail) window.location.href = post.emailOnlyApplications ? applicationEmailHref(post.contactEmail, post.applicationEmailSubject) : `mailto:${post.contactEmail}`;
  };

  const ownerHref = ownerProfileHref(post);
  const hasPrimaryCta = Boolean((isJob && !post.emailOnlyApplications && (post.sourceUrl || (isApplication && onApply))) || (!isJob && post.contactEmail));
  // Repère affiché à côté du bouton : échéance de candidature encore ouverte.
  const ctaContext = null;

  return (
    <article ref={articleRef} data-card-template={post.cardTemplate || "standard"} className={cn("w-full min-w-0 overflow-hidden border border-border/80 bg-card shadow-xs transition-[box-shadow,border-color] duration-200 ease-[var(--ease-out)] hover:border-foreground/15 hover:shadow-md", postCardTemplateClass(post.cardTemplate))}>
      {/* Visuel pleine largeur (affiche, événement) : le bloc d’action s’y accroche, sans marge. */}
      <div className={cn("px-4 pt-3.5 sm:px-5 sm:pt-4", (usesTemplateVisual || isEvent || isProfessionalShowcase) && !galleryImages.length ? "pb-0" : "pb-3 sm:pb-4")}>
        <div className="flex items-center gap-3">
          {ownerHref ? <a href={ownerHref} tabIndex={-1} aria-hidden="true" onClick={event => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigate(ownerHref); }} className={cn("shrink-0 transition-opacity hover:opacity-85", isJob ? "rounded-xl" : "rounded-full")}><ProfileAvatar photoUrl={post.ownerPhotoUrl} name={ownerName} role={isJob ? "company" : "candidate"} className={cn("size-11 text-base ring-1 ring-border", isJob ? "rounded-xl" : "rounded-full")} /></a> : <ProfileAvatar photoUrl={post.ownerPhotoUrl} name={ownerName} role={isJob ? "company" : "candidate"} className={cn("size-11 text-base ring-1 ring-border", isJob ? "rounded-xl" : "rounded-full")} />}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <OwnerProfileLink href={ownerHref} label={`Voir le profil de ${ownerName}`} className="truncate text-sm font-bold text-ink">{ownerName}</OwnerProfileLink>
                  {!post.isAnonymous && <ProfileBadge verified={post.ownerVerificationStatus === "verified"} userId={post.ownerUserId} />}
                  {!post.isAnonymous && post.ownerUserId && !post.isOwnedByMe && !post.followedByMe && <><span aria-hidden="true" className="text-xs font-bold text-muted-foreground">·</span><FollowProfileButton targetUserId={post.ownerUserId} followed={false} followersCount={post.followersCount} isOwnProfile={post.isOwnedByMe} compact className="h-6 rounded-md border-0 bg-transparent px-0 text-[11px] hover:bg-transparent hover:underline" /></>}
                </div>
                <p data-testid="network-post-publication-context" className="mt-0.5 truncate text-xs font-medium text-muted-foreground">{post.ownerSubtitle || post.ownerRole} · {post.isSponsored ? "Sponsorisé" : (post.recommendation?.score || 0) > 0 ? `Suggestions · ${formatRelativeDate(post.createdAt)}` : `${formatRelativeDate(post.createdAt)} · Visible pour tous`}</p>
              </div>
              <div data-export-exclude="" className="flex shrink-0 items-center gap-1">
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild><button type="button" data-testid="network-post-options-trigger" aria-label={`Options de la publication de ${ownerName}`} className="grid size-11 shrink-0 touch-manipulation place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><MoreHorizontal className="size-5" /></button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuItem onSelect={() => setOwnerProfileOpen(true)} disabled={!post.ownerProfileId} className="gap-2 font-semibold"><UserRound className="size-4" />Visiter {isJob ? "l’entreprise" : "le recruteur"}</DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleViewDetails} className="gap-2 font-semibold"><ArrowUpRight className="size-4" />Voir le détail</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setStatsOpen(true)} className="gap-2 font-semibold"><BarChart3 className="size-4" />Voir les statistiques</DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleCopyLink} className="gap-2 font-semibold"><Clipboard className="size-4" />Copier le lien</DropdownMenuItem>
                    <DropdownMenuItem onSelect={handleCopyContact} disabled={!post.contactEmail} className="gap-2 font-semibold"><AtSign className="size-4" />Copier le contact</DropdownMenuItem>
                    {!post.isAnonymous && !post.isOwnedByMe && post.ownerUserId ? (isAuthenticated ? <MessageOwnerMenuItem userId={post.ownerUserId} /> : <DropdownMenuItem onSelect={() => requireAuthentication("Connectez-vous pour envoyer un message.")} className="gap-2 font-semibold"><MessageCircle className="size-4" />Envoyer un message</DropdownMenuItem>) : null}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem data-testid="network-post-download-image" onFocus={prepareImage} onPointerEnter={prepareImage} onSelect={() => void exportPostImage("download")} disabled={Boolean(imageBusy)} className="gap-2 font-semibold"><Download className="size-4" />Télécharger l’image</DropdownMenuItem>
                    {isAuthenticated && <DropdownMenuItem data-testid="network-post-share-chat" onFocus={prepareImage} onSelect={() => setShareToChat({ withImage: usesTemplateVisual || isEvent || isProfessionalShowcase })} className="gap-2 font-semibold"><Send className="size-4" />Envoyer dans une discussion</DropdownMenuItem>}
                    <DropdownMenuItem data-testid="network-post-share-image" onFocus={prepareImage} onPointerEnter={prepareImage} onSelect={() => void exportPostImage("share")} disabled={Boolean(imageBusy)} className="gap-2 font-semibold"><ImageUp className="size-4" />Partager en image</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => isAuthenticated ? saveMutation.mutate({ postKind: post.kind, postId: post.id }) : requireAuthentication()} disabled={saveMutation.isPending} className="gap-2 font-semibold"><Bookmark className={cn("size-4", saved && "fill-current")} />{saved ? "Retirer des favoris" : "Enregistrer"}</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => isAuthenticated ? hideMutation.mutate({ postKind: post.kind, postId: post.id }) : requireAuthentication()} disabled={hideMutation.isPending} className="gap-2 font-semibold"><Eye className="size-4" />Quitter le post</DropdownMenuItem>
                    {post.isOwnedByMe && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={handleEdit} className="gap-2 font-semibold"><FilePenLine className="size-4" />Modifier</DropdownMenuItem><DropdownMenuItem disabled={promotionPending} onSelect={togglePromotion} className="gap-2 font-semibold"><Megaphone className="size-4" />{SPONSORSHIP_ACTION_LABELS[promotionAction]}</DropdownMenuItem><DropdownMenuItem onSelect={() => setDeleteOpen(true)} className="gap-2 font-semibold text-destructive focus:text-destructive"><Trash2 className="size-4" />Supprimer</DropdownMenuItem></>}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
        {isEvent ? <><EventPostHero post={post} backgroundImage={eventBackgroundImage} onOpenDetails={stableOpenDetails} onRespond={stableRespond} onTicket={stableTicket} responsePending={eventResponseMutation.isPending} /></> : isProfessionalShowcase ? <>
          {postType === "training" ? <TrainingPostShowcase post={post} price={price} visualImage={professionalVisualImage} onOpenDetails={stableOpenDetails} /> : <ServicePostShowcase post={post} price={price} visualImage={professionalVisualImage} onOpenDetails={stableOpenDetails} />}

        </> : usesTemplateVisual ? <>
          <NetworkPostTemplateVisual post={post} onOpenDetails={stableOpenDetails} />

        </> : <><div data-testid="network-standard-open-details" role="button" tabIndex={0} aria-label={`Ouvrir le détail de ${post.title}`} onClick={openDetails} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetails(); } }} className="group mt-4 cursor-pointer rounded-xl outline-none transition-colors hover:bg-secondary/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <NetworkPostTypeBanner post={post} postType={postType} price={price} />
          {!isJob ? <div className={cn("flex items-center gap-3 rounded-xl border p-3 transition-colors", candidateStyle.cardClass)}>
            <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-full", candidateStyle.iconClass)}><candidateStyle.icon className="size-[18px]" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className={cn("text-[10px] font-extrabold uppercase tracking-[.1em]", candidateStyle.eyebrowClass)}>{candidateStyle.eyebrow}</p>
                <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[.06em]", postTypeBadgeClasses[postType])}>{POST_TYPE_LABELS[postType]}</span>
              </div>
              <h2 className="truncate text-base font-extrabold leading-snug tracking-[-.02em] text-foreground">{candidateStyle.headline}</h2>
              {postType === "service" && <p className="mt-0.5 truncate text-sm font-extrabold text-foreground">{post.priceUnit && post.priceUnit !== "quote" && price ? <>{servicePriceUnitLabel(post.priceUnit)} <Amount>{price}</Amount></> : "Tarif sur devis"}</p>}
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 px-2.5 py-1 text-[11px] font-extrabold text-primary transition-colors group-hover:bg-primary/10">Voir détail<ArrowUpRight className="size-3.5" /></span>
          </div> : <div className={cn("flex flex-col items-start gap-2", postType !== "job" && postType !== "internship" && "mt-4")}>
            {postType === "job" ? <span className="inline-flex items-center gap-1.5 rounded-lg rounded-bl-none bg-[#2b1666] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-white"><PostTypeChipIcon className="size-3.5" aria-hidden="true" />{post.cardHeadline?.trim() || "Offre d’emploi"}</span> : <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold text-primary">{post.cardHeadline?.trim() || (postType === "training" ? "Formation" : postType === "service" ? "Service" : "Nouvelle opportunité")}</p><span className={cn("rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.08em]", postTypeBadgeClasses[postType])}>{POST_TYPE_LABELS[postType]}</span></div>}
            <div className="flex w-full flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div className="min-w-0">
                <h2 className={cn("break-words font-extrabold leading-tight transition-colors", postType === "job" ? "text-[22px] uppercase tracking-tight text-[#2b1666] sm:text-2xl dark:text-violet-200" : "text-[22px] leading-snug tracking-[-.035em] text-foreground group-hover:text-primary")}>{post.title}</h2>
                {postType === "job" && <span aria-hidden="true" className="mt-1.5 block h-[3px] w-12 rounded-full bg-[#2b1666]" />}
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/25 px-2.5 py-1 text-[11px] font-extrabold text-primary transition-colors group-hover:bg-primary/10">Voir détail<ArrowUpRight className="size-3.5" /></span>
            </div>
          </div>}
        </div>
        </>}
      </div>

      <PostImageGallery images={galleryImages} alt={`Publication de ${ownerName}`} />

      {(post.contactEmail || hasPrimaryCta) && <div data-testid="network-post-action-row" data-export-exclude="" className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/70 bg-secondary/40 px-4 text-xs font-semibold text-muted-foreground sm:px-5", isEvent ? "pb-2 pt-1 sm:pb-2.5 sm:pt-2" : "py-2.5")}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {isJob && post.contactEmail && !post.emailOnlyApplications && <a href={`mailto:${post.contactEmail}`} onClick={event => { if (!isAuthenticated) { event.preventDefault(); handleContact(); } }} title="Contacter par e-mail" className={ctaSecondaryClass}><CtaBubble icon={Mail} tone="muted" /><span className="max-sm:sr-only">Contacter par e-mail</span></a>}
          {ctaContext && <span className="inline-flex min-w-0 items-center gap-1.5 text-foreground/80"><CalendarClock className="size-3.5 shrink-0 text-primary" /><span className="truncate">{ctaContext}</span></span>}
        </div>
        <div data-testid="network-post-primary-actions" className="ml-auto flex shrink-0 items-center justify-end gap-2">
          {isJob && post.emailOnlyApplications && post.contactEmail && <Button type="button" size="sm" onClick={openDemoApplyDialog} className={ctaPrimaryClass}><CtaBubble icon={Mail} />Postuler par e-mail</Button>}
          {isJob && !post.emailOnlyApplications && (post.sourceUrl || (isApplication && onApply)) && (post.sourceUrl && !isApplication ? <Button asChild data-testid="network-post-primary-action" size="sm" className={ctaPrimaryClass}><a href={post.sourceUrl} target="_blank" rel="noreferrer"><CtaBubble icon={CTA_ICONS[postType]} />{actionLabel}<ArrowUpRight className="-ml-0.5 size-3.5 opacity-70 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" /></a></Button> : isApplication && <Button data-testid="network-post-primary-action" onClick={() => handleApply(post)} disabled={applying} size="sm" className={ctaPrimaryClass}><CtaBubble icon={Send} />{applying ? "Envoi…" : "Postuler"}</Button>)}
          {!isJob && post.contactEmail && <Button asChild size="sm" className={ctaPrimaryClass}><a href={`mailto:${post.contactEmail}`} onClick={event => { if (!isAuthenticated) { event.preventDefault(); handleContact(); } }}><CtaBubble icon={Mail} />Contacter par e-mail</a></Button>}
        </div>
      </div>}
      <div data-export-exclude="" className="px-3 pb-2.5 pt-2 sm:px-4 sm:pb-3">
        <footer aria-label="Actions de la publication" className="post-actions-panel grid grid-cols-3 gap-1 rounded-full p-0.5 sm:flex sm:items-center sm:justify-between sm:gap-1">
          <button type="button" data-testid="network-like-action" onClick={() => { if (!isAuthenticated) return requireAuthentication(); if (!likeMutation.isPending) likeMutation.mutate({ postKind: post.kind, postId: post.id }); }} aria-pressed={liked} aria-label={`J’aime · ${likeState.count}`} className={cn("group/action relative flex h-8 items-center justify-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold transition-[color,background-color,transform] duration-150 after:pointer-events-none after:absolute after:-right-0.5 after:top-1/2 after:h-4 after:w-px after:-translate-y-1/2 after:bg-border last:after:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1 active:scale-95", liked ? "bg-primary/[.1] text-primary" : "text-muted-foreground hover:bg-primary/[.08] hover:text-primary")}><Heart key={liked ? "liked" : "idle"} className={cn("size-4 transition-transform duration-200 group-hover/action:scale-110", liked && "animate-pop fill-current")} /><span className="hidden sm:inline">J’aime</span><span data-testid="network-like-count" className={cn(statCountClass, liked && "bg-primary/[.16]")}>{likeState.count}</span></button>
          <button type="button" data-testid="network-comments-action" onClick={() => isAuthenticated ? setCommentsOpen(true) : requireAuthentication("Connectez-vous ou inscrivez-vous pour commenter cette publication.")} aria-label={`Commenter · ${post.commentsCount ?? 0}`} className="group/action relative flex h-8 items-center justify-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold transition-[color,background-color,transform] duration-150 after:pointer-events-none after:absolute after:-right-0.5 after:top-1/2 after:h-4 after:w-px after:-translate-y-1/2 after:bg-border last:after:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1 text-muted-foreground hover:bg-primary/[.08] hover:text-primary"><MessageCircle className="size-4 transition-transform duration-200 group-hover/action:scale-110" /><span className="hidden sm:inline">Commenter</span><span data-testid="network-comments-count" className={statCountClass}>{post.commentsCount ?? 0}</span></button>
          <button type="button" data-testid="network-shares-action" onClick={() => void handleShare()} disabled={shareMutation.isPending} aria-label={`Partager · ${post.sharesCount ?? 0}`} className="group/action relative flex h-8 items-center justify-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold transition-[color,background-color,transform] duration-150 after:pointer-events-none after:absolute after:-right-0.5 after:top-1/2 after:h-4 after:w-px after:-translate-y-1/2 after:bg-border last:after:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1 text-muted-foreground hover:bg-primary/[.08] hover:text-primary disabled:opacity-60"><Share2 className="size-4 transition-transform duration-200 group-hover/action:scale-110" /><span className="hidden sm:inline">Partager</span><span data-testid="network-shares-count" className={statCountClass}>{post.sharesCount ?? 0}</span></button>
        </footer>
      </div>
      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}><NetworkPostDetailsPanel post={post} ownerName={ownerName} salary={salary} isJob={isJob} onApply={onApply ? handleApply : undefined} onContact={handleContact} onTicket={handleTicket} onEdit={handleEdit} applying={applying} savedByMe={saved} onToggleSave={() => isAuthenticated ? saveMutation.mutate({ postKind: post.kind, postId: post.id }) : requireAuthentication()} saving={saveMutation.isPending} /></Sheet>
      <PostStatsDialog post={post} open={statsOpen} onOpenChange={setStatsOpen} />
      <PostCommentsSheet post={post} open={commentsOpen} onOpenChange={setCommentsOpen} />
      {ownerProfileOpen && <PostOwnerProfileDialog post={post} ownerName={ownerName} open={ownerProfileOpen} onOpenChange={setOwnerProfileOpen} />}
      {!isJob && <AnnouncementEditorDialog post={post} open={announcementEditorOpen} onOpenChange={setAnnouncementEditorOpen} />}
      {shareToChat && <React.Suspense fallback={null}><ShareToChatDialog open onOpenChange={value => { if (!value) setShareToChat(null); }} post={{ kind: post.kind, id: post.id, title: post.title }} buildImage={() => preparedImage.current ?? buildPostImage()} attachImageByDefault={shareToChat.withImage} /></React.Suspense>}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer cette publication ?</AlertDialogTitle><AlertDialogDescription>Cette action est définitive. Les interactions associées seront également supprimées.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => deleteMutation.mutate({ postKind: post.kind, postId: post.id })} disabled={deleteMutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{deleteMutation.isPending ? "Suppression…" : "Supprimer"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      {authDialogOpen && <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode={authDialogMode} />}
    </article>
  );
}

/** « Envoyer un message » (menu ⋯) : ouvre la discussion privée avec l’auteur dans l’aperçu de la messagerie. */
function MessageOwnerMenuItem({ userId }: { userId: number }) {
  const messaging = useMessaging();
  const utils = trpc.useUtils();
  const start = trpc.messages.startDirect.useMutation({
    onSuccess: result => { void utils.messages.conversations.invalidate(); messaging.openPreview(result.conversationId); },
    onError: error => toast.error(error.message),
  });
  return <DropdownMenuItem data-testid="network-post-message-owner" onSelect={() => start.mutate({ userId })} disabled={start.isPending} className="gap-2 font-semibold"><MessageCircle className="size-4" />Envoyer un message</DropdownMenuItem>;
}

/**
 * Clic « sur la carte » (ouvre le détail) : ni sur un lien/bouton, ni dans une fenêtre rendue en
 * portail (commentaires, édition, confirmation) — ces clics remontent l’arbre React jusqu’à la carte.
 */
function isDirectCardClick(event: React.MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  return event.currentTarget.contains(target) && !target.closest('a,button,[role="menuitem"]');
}

/** Page de détail d’une publication : `/offres/:id` pour une offre, `/annonces/:id` pour une annonce candidat. */
export function postDetailHref(post: { kind: "job" | "announcement"; id: number }) {
  return post.kind === "job" ? `/offres/${post.id}` : `/annonces/${post.id}`;
}

/** Fiche publique (annuaire) de l’auteur d’une publication ; `null` si anonyme ou sans fiche. */
function ownerProfileHref(post: NetworkPost) {
  return !post.isAnonymous && post.ownerProfileId ? `/annuaire/${post.kind === "job" ? "company" : "candidate"}/${post.ownerProfileId}` : null;
}

/** Lien vers la fiche de l’auteur : navigation interne au clic simple, Ctrl/molette ouvrent un onglet. */
function OwnerProfileLink({ href, className, label, children }: { href: string | null; className?: string; label?: string; children: React.ReactNode }) {
  if (!href) return <span className={className}>{children}</span>;
  return <a href={href} aria-label={label} onClick={event => { event.stopPropagation(); if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); navigate(href); }} className={cn(className, "rounded-sm transition-colors hover:text-primary hover:underline hover:decoration-primary/40 hover:underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{children}</a>;
}

/** Icône du bouton d’action principal selon le type de publication. */
const CTA_ICONS: Record<PostType, LucideIcon> = { job: Send, internship: Send, event: CalendarCheck, training: GraduationCap, service: Wrench, other: ArrowUpRight };
/** Bouton d’action principal (Postuler, Contacter, S’inscrire…) : pilule avec l’icône dans une pastille. */
const ctaPrimaryClass = "group/cta h-9 gap-2 rounded-full pl-1.5 pr-4 text-xs font-bold transition-[transform,background-color] duration-200 hover:-translate-y-px active:translate-y-0";
const ctaSecondaryClass = "group/cta inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-border bg-card pl-1.5 pr-1.5 text-xs font-semibold text-foreground/80 transition-[border-color,color,transform] duration-200 hover:-translate-y-px hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-3.5";
function CtaBubble({ icon: Icon, tone = "primary" }: { icon: LucideIcon; tone?: "primary" | "muted" }) {
  return <span aria-hidden="true" className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-transform duration-200 group-hover/cta:-rotate-12 group-hover/cta:scale-110", tone === "primary" ? "bg-primary-foreground/20" : "bg-secondary text-muted-foreground group-hover/cta:bg-primary/10 group-hover/cta:text-primary")}><Icon className="size-3.5" /></span>;
}

/** Compteur de la barre d’actions : chiffre dans le style accent (couleur du thème), sur pastille douce. */
const statCountClass = "font-numeric inline-grid h-5 min-w-5 place-items-center rounded-full bg-primary/[.08] px-1.5 text-[13px] leading-none transition-colors";

/** Barre J’aime · Commenter · Partager d’une page de détail (mêmes compteurs que les cartes du fil). */
export function PostSocialBar({ post }: { post: NetworkPost }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const likeState = useOptimisticToggle(post.likedByMe ?? false, post.likesCount ?? 0);
  const liked = likeState.value;
  const likeMutation = trpc.network.toggleLike.useMutation({ onMutate: () => likeState.set(!liked), onSuccess: () => void utils.network.posts.invalidate(), onError: error => { likeState.set(null); toast.error(error.message); } });
  const shareMutation = trpc.network.recordShare.useMutation({ onSuccess: () => void utils.network.posts.invalidate(), onError: error => toast.error(error.message) });
  const requireAuth = (message = "Connectez-vous pour interagir avec cette publication.") => { toast.info(message); setAuthDialogOpen(true); };
  const share = async () => {
    if (isAuthenticated) shareMutation.mutate({ postKind: post.kind, postId: post.id });
    try { await navigator.clipboard.writeText(`${window.location.origin}${postDetailHref(post)}`); toast.success("Lien de la publication copié."); } catch { toast.error("La copie n’est pas disponible dans ce navigateur."); }
  };
  const action = "flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <div data-testid="post-social-bar" className="grid grid-cols-3 gap-1 sm:flex sm:items-center sm:gap-2">
    <button type="button" onClick={() => { if (!isAuthenticated) return requireAuth(); if (!likeMutation.isPending) likeMutation.mutate({ postKind: post.kind, postId: post.id }); }} aria-pressed={liked} aria-label={`J’aime · ${likeState.count}`} className={cn(action, "active:scale-95", liked ? "text-primary hover:bg-primary/[.06]" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}><Heart key={liked ? "liked" : "idle"} className={cn("size-4", liked && "animate-pop fill-current")} />J’aime<span className={cn(statCountClass, liked && "bg-primary/[.16]")}>{likeState.count}</span></button>
    <button type="button" onClick={() => isAuthenticated ? setCommentsOpen(true) : requireAuth("Connectez-vous ou inscrivez-vous pour commenter cette publication.")} aria-label={`Commenter · ${post.commentsCount ?? 0}`} className={cn(action, "text-muted-foreground hover:bg-secondary hover:text-foreground")}><MessageCircle className="size-4" />Commenter<span className={statCountClass}>{post.commentsCount ?? 0}</span></button>
    <button type="button" onClick={() => void share()} disabled={shareMutation.isPending} aria-label={`Partager · ${post.sharesCount ?? 0}`} className={cn(action, "text-muted-foreground hover:bg-secondary hover:text-foreground")}><Share2 className="size-4" />Partager<span className={statCountClass}>{post.sharesCount ?? 0}</span></button>
    <PostCommentsSheet post={post} open={commentsOpen} onOpenChange={setCommentsOpen} />
    {authDialogOpen && <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode="login" />}
  </div>;
}

/**
 * Carte « prestation » façon place de marché (grille /annonces + fil Réseau).
 * Vignette + auteur + titre + repères d'activité + prix, ouvre le détail au clic.
 * `layout="feed"` : variante pleine largeur (vignette à gauche) pour le fil Réseau.
 */
/** Carte « prestation », mémoïsée comme les cartes du fil. */
export const AnnouncementGigCard = React.memo(AnnouncementGigCardView);

function AnnouncementGigCardView({ post, layout = "tile", showStats = true }: { post: NetworkPost; layout?: "tile" | "feed"; showStats?: boolean }) {
  useRelativeTimeTick();
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const ownerName = safeOwnerName(post.ownerName);
  const postType = post.postType || "other";
  const images = (post.imageUrls && post.imageUrls.length ? post.imageUrls : post.imageUrl ? [post.imageUrl] : []).filter(Boolean);
  const cover = images[0];
  const likeState = useOptimisticToggle(post.likedByMe ?? false, post.likesCount ?? 0);
  const saveState = useOptimisticToggle(post.savedByMe ?? false);
  const saved = saveState.value;
  const liked = likeState.value;
  const saveMutation = trpc.network.toggleSaved.useMutation({
    onMutate: () => saveState.set(!saved),
    onSuccess: () => { void utils.network.posts.invalidate(); void utils.network.savedPosts.invalidate(); },
    onError: error => { saveState.set(null); toast.error(error.message); },
  });
  const likeMutation = trpc.network.toggleLike.useMutation({ onMutate: () => likeState.set(!liked), onSuccess: () => void utils.network.posts.invalidate(), onError: error => { likeState.set(null); toast.error(error.message); } });
  const shareMutation = trpc.network.recordShare.useMutation({ onSuccess: () => void utils.network.posts.invalidate(), onError: error => toast.error(error.message) });
  const viewMutation = trpc.network.recordView.useMutation();
  const clickMutation = trpc.network.recordClick.useMutation();
  const deleteMutation = trpc.network.deletePost.useMutation({
    onSuccess: () => { void utils.network.posts.invalidate(); void utils.network.savedPosts.invalidate(); toast.success("L’annonce a été supprimée."); },
    onError: error => toast.error(error.message),
  });
  const sponsorMutation = trpc.network.setAnnouncementSponsorship.useMutation({
    onSuccess: (_result, variables) => { void utils.network.posts.invalidate(); toast.success(variables.active ? "La promotion a repris." : "La promotion a été arrêtée."); },
    onError: error => toast.error(error.message),
  });
  const { openCheckout } = usePaymentCheckout();
  const promotionAction = sponsorshipAction(post);
  const togglePromotion = () => promotionAction === "buy"
    ? openCheckout({ product: { kind: "announcement_sponsorship", announcementId: post.id, days: 7 } })
    : sponsorMutation.mutate({ announcementId: post.id, active: promotionAction === "resume" });
  useEffect(() => {
    const visitorId = isAuthenticated ? undefined : getGuestViewerId();
    if (isAuthenticated || visitorId) viewMutation.mutate({ postKind: "announcement", postId: post.id, ...(visitorId ? { visitorId } : {}) });
    // Décompte dédoublonné en base par membre / navigateur et publication.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, post.id]);
  const requireAuth = (message = "Connectez-vous ou inscrivez-vous pour interagir avec cette publication.") => { toast.info(message); setAuthDialogOpen(true); };
  // Clic sur la carte : panneau d’aperçu. Menu ⋯ « Voir le détail » : page de l’annonce.
  const openDetails = () => { if (isAuthenticated) clickMutation.mutate({ postKind: "announcement", postId: post.id }); setDetailsOpen(true); };
  const openPage = () => { if (isAuthenticated) clickMutation.mutate({ postKind: "announcement", postId: post.id }); navigate(postDetailHref(post)); };
  // Radix : ouvrir une modale directement depuis un item de menu peut laisser `pointer-events: none`
  // sur le <body>. On diffère l'ouverture après la fermeture du menu.
  const afterMenu = (fn: () => void) => setTimeout(fn, 0);
  const money = formatSalary(post.priceMin ?? post.salaryMin ?? null, post.priceMax ?? post.salaryMax ?? null, post.priceCurrency || post.salaryCurrency || "MGA");
  // Prix : seulement pour un service ou une annonce chiffrée (« À convenir » n’apporte rien à une recherche d’emploi).
  const priceText = money
    ? (post.priceUnit && post.priceUnit !== "quote" ? <>{servicePriceUnitLabel(post.priceUnit)} <Amount>{money}</Amount></> : <Amount>{money}</Amount>)
    : postType === "service" ? "Sur devis" : null;
  const isFeed = layout === "feed";
  const toggleSave = () => {
    if (!isAuthenticated) { toast.info("Connectez-vous ou inscrivez-vous pour enregistrer cette annonce."); setAuthDialogOpen(true); return; }
    saveMutation.mutate({ postKind: "announcement", postId: post.id });
  };
  const handleShare = async () => {
    if (isAuthenticated) shareMutation.mutate({ postKind: "announcement", postId: post.id });
    const url = typeof window === "undefined" ? "" : `${window.location.origin}${postDetailHref(post)}`;
    try { if (typeof navigator !== "undefined" && navigator.clipboard) { await navigator.clipboard.writeText(url); toast.success("Lien de la publication copié."); } } catch { /* copie indisponible */ }
  };
  // Fil : même barre arrondie que les autres publications ; grille /annonces : rangée compacte.
  const statFooterButton = isFeed
    ? "relative flex h-8 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors after:pointer-events-none after:absolute after:-right-0.5 after:top-1/2 after:h-4 after:w-px after:-translate-y-1/2 after:bg-border last:after:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    : "flex items-center justify-center gap-1 rounded-md py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <article data-testid="announcement-gig-card" data-layout={layout} role="button" tabIndex={0} aria-label={`Voir le détail de ${post.title}`} onClick={event => { if (isDirectCardClick(event)) openDetails(); }} onKeyDown={event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); openDetails(); } }} className={cn("group flex min-w-0 cursor-pointer overflow-hidden rounded-2xl border border-border/80 bg-card text-left shadow-xs outline-none transition-[box-shadow,border-color] duration-200 ease-[var(--ease-out)] hover:border-foreground/15 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary", post.isSponsored && "border-primary/25 hover:border-primary/40", isFeed ? "flex-col sm:min-h-[150px] sm:flex-row" : "flex-col")}>
      <div className={cn("relative w-full overflow-hidden bg-secondary", isFeed ? "aspect-[2/1] sm:aspect-auto sm:w-44 sm:shrink-0" : "aspect-[16/10]")}>
        {cover
          ? <img src={mediaUrl(cover)} alt={`Visuel de ${post.title}`} loading="lazy" className={cn("size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]", isFeed && "object-[50%_22%] sm:absolute sm:inset-0")} />
          : post.cardTemplate ? <AnnouncementPosterCover post={post} />
          : <div data-testid="announcement-gig-placeholder" className="relative flex size-full flex-col items-center justify-center gap-2.5 [background:radial-gradient(circle_at_50%_38%,color-mix(in_oklab,var(--primary)_9%,transparent),transparent_62%)]">
            <div aria-hidden="true" className="absolute inset-0 opacity-[.35] [background:radial-gradient(var(--border)_1px,transparent_1.2px)] [background-size:14px_14px]" />
            <ProfileAvatar photoUrl={post.ownerPhotoUrl} name={ownerName} role="candidate" className={cn("relative rounded-full shadow-sm ring-4 ring-card", isFeed ? "size-12 text-base" : "size-16 text-xl")} />
            <span className="relative rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground shadow-xs">{announcementTypeLabel(postType)}</span>
          </div>}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" data-testid="announcement-gig-options" aria-label={`Options de l’annonce de ${ownerName}`} className="grid size-8 place-items-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><MoreHorizontal className="size-4" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onSelect={() => afterMenu(openPage)} className="gap-2 font-semibold"><ArrowUpRight className="size-4" />Voir le détail</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void handleShare()} className="gap-2 font-semibold"><Clipboard className="size-4" />Copier le lien</DropdownMenuItem>
              {post.isOwnedByMe && <><DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => afterMenu(() => setEditorOpen(true))} className="gap-2 font-semibold"><FilePenLine className="size-4" />Modifier l’annonce</DropdownMenuItem>
                <DropdownMenuItem disabled={sponsorMutation.isPending} onSelect={togglePromotion} className="gap-2 font-semibold"><Megaphone className="size-4" />{SPONSORSHIP_ACTION_LABELS[promotionAction]}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => afterMenu(() => setDeleteOpen(true))} className="gap-2 font-semibold text-destructive focus:text-destructive"><Trash2 className="size-4" />Supprimer</DropdownMenuItem>
              </>}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" aria-label={saved ? "Retirer des enregistrements" : "Enregistrer cette annonce"} aria-pressed={saved} onClick={toggleSave} disabled={saveMutation.isPending} className="grid size-8 place-items-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Bookmark className={cn("size-4", saved && "fill-primary text-primary")} />
          </button>
        </div>
        {post.isSponsored && <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[.07em] text-primary-foreground shadow-sm"><Megaphone className="size-3" />Sponsorisé</span>}
        {/* Type d’annonce sur le visuel (le placeholder l’affiche déjà) : la ligne auteur garde la place pour le nom. */}
        {cover && <span className={cn("absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-background/95 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[.06em] shadow-xs", POST_TYPE_TONES[ANNOUNCEMENT_TONE[postType]].icon)}>{React.createElement(POST_TYPE_ICONS[postType], { className: "size-3", "aria-hidden": true })}{announcementTypeLabel(postType)}</span>}
        {images.length > 1 && <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1">{images.slice(0, 5).map((image, index) => <span key={image} className={cn("size-1.5 rounded-full", index === 0 ? "bg-background" : "bg-background/50")} />)}</div>}
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col", isFeed ? "gap-2 p-3 sm:px-4 sm:py-3.5" : "gap-2 p-3")}>
        <div className="flex min-w-0 items-center gap-1.5">
          <ProfileAvatar photoUrl={post.ownerPhotoUrl} name={ownerName} role="candidate" className={cn("rounded-full", isFeed ? "size-7 text-[11px]" : "size-6 text-[10px]")} />
          <OwnerProfileLink href={ownerProfileHref(post)} label={`Voir le profil de ${ownerName}`} className="truncate text-xs font-bold text-foreground">{ownerName}</OwnerProfileLink>
          <ProfileBadge verified={post.ownerVerificationStatus === "verified"} userId={post.ownerUserId} />
          {!post.isAnonymous && post.ownerUserId && !post.isOwnedByMe && !post.followedByMe && <><span aria-hidden="true" className="text-[11px] font-bold text-muted-foreground">·</span><FollowProfileButton targetUserId={post.ownerUserId} followed={false} followersCount={post.followersCount} isOwnProfile={post.isOwnedByMe} compact className="h-5 shrink-0 rounded-md border-0 bg-transparent px-0 text-[11px] font-extrabold text-primary hover:bg-transparent hover:underline" /></>}
        </div>
        <p className={cn("whitespace-pre-line text-foreground transition-colors group-hover:text-primary", isFeed ? "line-clamp-3 text-[15px] font-medium leading-6" : "line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5")}>{post.body?.trim() || post.title}</p>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-muted-foreground">
          {post.location
            ? <span className="inline-flex min-w-0 items-center gap-1"><MapPin className="size-3.5 shrink-0 text-primary" /><span className="truncate">{post.location}</span></span>
            : <span className="inline-flex items-center gap-1"><Sparkles className="size-3.5 text-primary" />Nouvelle annonce</span>}
          {post.desiredContract && <span className="inline-flex min-w-0 items-center gap-1"><BriefcaseBusiness className="size-3.5 shrink-0 text-primary" /><span className="truncate">{post.desiredContract}</span></span>}
          {isFeed && priceText && <span className="inline-flex min-w-0 items-center gap-1 text-foreground"><Wallet className="size-3.5 shrink-0 text-primary" /><span className="truncate">{priceText}</span></span>}
          <span className="ml-auto shrink-0">{formatRelativeDate(post.createdAt)}</span>
        </div>
        {!isFeed && priceText && <div className="flex items-center gap-2 border-t border-border/70 pt-2">
          <span className="min-w-0 flex-1 truncate text-sm font-extrabold text-foreground">{priceText}</span>
        </div>}
        {showStats && <div data-testid="announcement-gig-stats" className={cn("mt-auto grid grid-cols-3 text-muted-foreground", isFeed ? "post-actions-panel gap-1 rounded-full p-0.5" : "gap-0.5 border-t border-border/70 pt-1 text-[11px] font-semibold")}>
          <button type="button" onClick={() => { if (!isAuthenticated) return requireAuth(); if (!likeMutation.isPending) likeMutation.mutate({ postKind: "announcement", postId: post.id }); }} aria-pressed={liked} aria-label={`J’aime · ${likeState.count}`} className={cn(statFooterButton, "active:scale-95", liked ? "text-primary" : "hover:bg-secondary hover:text-foreground")}><Heart key={liked ? "liked" : "idle"} className={cn("size-3.5", liked && "animate-pop fill-current")} /><span className="font-numeric text-[12.5px] leading-none">{likeState.count}</span></button>
          <button type="button" onClick={() => isAuthenticated ? setCommentsOpen(true) : requireAuth("Connectez-vous ou inscrivez-vous pour commenter cette publication.")} aria-label={`Commenter · ${post.commentsCount ?? 0}`} className={cn(statFooterButton, "hover:bg-secondary hover:text-foreground")}><MessageCircle className="size-3.5" /><span className="font-numeric text-[12.5px] leading-none">{post.commentsCount ?? 0}</span></button>
          <button type="button" onClick={handleShare} disabled={shareMutation.isPending} aria-label={`Partager · ${post.sharesCount ?? 0}`} className={cn(statFooterButton, "hover:bg-secondary hover:text-foreground")}><Share2 className="size-3.5" /><span className="font-numeric text-[12.5px] leading-none">{post.sharesCount ?? 0}</span></button>
        </div>}
      </div>
      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}><NetworkPostDetailsPanel post={post} ownerName={ownerName} salary={null} isJob={false} onEdit={() => { setDetailsOpen(false); setEditorOpen(true); }} applying={false} savedByMe={saved} onToggleSave={toggleSave} saving={saveMutation.isPending} /></Sheet>
      <PostCommentsSheet post={post} open={commentsOpen} onOpenChange={setCommentsOpen} />
      <AnnouncementEditorDialog post={post} open={editorOpen} onOpenChange={setEditorOpen} />
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer cette annonce ?</AlertDialogTitle><AlertDialogDescription>Cette action est définitive. Les interactions associées seront également supprimées.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => deleteMutation.mutate({ postKind: "announcement", postId: post.id })} disabled={deleteMutation.isPending} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{deleteMutation.isPending ? "Suppression…" : "Supprimer"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      {authDialogOpen && <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode="login" />}
    </article>
  );
}

export function getPostStatsMetrics(post: NetworkPost) {
  const isEvent = post.kind === "job" && post.postType === "event";
  const usesOrders = post.kind === "job" && (post.postType === "service" || post.postType === "event");
  const goingCount = post.eventGoingCount ?? 0;
  // Événement payant : les places se vendent (un billet peut compter plusieurs places).
  const availableSeats = post.ticketPrice ? ticketsLeft(post) : typeof post.capacity === "number" ? Math.max(0, post.capacity - goingCount) : null;
  const interactionsCount = (post.likesCount ?? 0) + (post.commentsCount ?? 0) + (post.sharesCount ?? 0) + (post.savesCount ?? 0) + (post.clicksCount ?? 0);
  return [
    { label: "Interactions", value: interactionsCount, icon: Activity },
    { label: "J’aime", value: post.likesCount ?? 0, icon: Heart },
    { label: "Commentaires", value: post.commentsCount ?? 0, icon: MessageCircle },
    { label: "Partages", value: post.sharesCount ?? 0, icon: Share2 },
    { label: "Vues", value: post.viewsCount ?? 0, icon: Eye },
    { label: "Clics", value: post.clicksCount ?? 0, icon: MousePointerClick },
    { label: "Enregistrements", value: post.savesCount ?? 0, icon: Bookmark },
    ...(post.kind === "job" ? [{ label: usesOrders ? "Commandes" : "Candidatures", value: post.applicationsCount ?? 0, icon: FileText }] : []),
    ...(isEvent ? [
      { label: "Intéressés", value: post.eventInterestedCount ?? 0, icon: Heart },
      { label: "Participants", value: goingCount, icon: CheckCircle2 },
      ...(post.ticketPrice ? [{ label: "Places vendues", value: post.ticketsSold ?? 0, icon: Ticket }] : []),
      { label: "Places libres", value: availableSeats ?? "—", icon: UsersRound },
    ] : []),
  ];
}

export function PostStatsDialog({ post, open, onOpenChange }: { post: NetworkPost; open: boolean; onOpenChange: (open: boolean) => void }) {
  const isEvent = post.kind === "job" && post.postType === "event";
  const { isAuthenticated } = useAuth();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authDialogMode, setAuthDialogMode] = useState<AuthDialogMode>("login");
  const metrics = getPostStatsMetrics(post);

  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="max-h-[min(78dvh,520px)] overflow-y-auto rounded-t-[28px] border-border bg-card p-0 sm:mx-auto sm:max-w-lg">
      <SheetHeader className="border-b border-border px-4 py-4 pr-12 text-left sm:px-5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Engagement</p>
        <SheetTitle className="mt-1 font-display text-xl font-extrabold tracking-[-0.04em] sm:text-2xl">Statistiques de publication</SheetTitle>
        <SheetDescription className="mt-1.5 text-[12px] leading-4 text-muted-foreground">{isEvent ? <>Les réponses sont actualisées en direct{typeof post.capacity === "number" ? ` · capacité totale : ${post.capacity} places.` : "."}</> : "Les vues sont dédoublonnées par visiteur et les identités restent privées."}</SheetDescription>
      </SheetHeader>
      {isAuthenticated ? <div className="mb-5 grid grid-cols-3 gap-2 px-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:mb-6 sm:px-5">
        {metrics.map(metric => {
          const Icon = metric.icon;
          return <div key={metric.label} className="rounded-xl border border-border/75 bg-secondary/35 p-2">
            <Icon className="size-3 text-primary" />
            <p className="mt-1.5 text-lg font-extrabold tracking-[-0.04em] text-foreground sm:text-xl">{metric.value}</p>
            <p className="mt-0.5 text-[10px] font-bold leading-3.5 text-muted-foreground">{metric.label}</p>
          </div>;
        })}
      </div> : <div data-testid="post-stats-auth-gate" className="mx-4 mb-5 mt-4 rounded-2xl border border-primary/20 bg-primary/[.045] p-4 text-center sm:mx-5 sm:mb-6"><BarChart3 className="mx-auto size-6 text-primary" /><p className="mt-3 text-sm font-extrabold text-foreground">Connectez-vous pour voir les statistiques</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Créez un compte gratuitement ou connectez-vous pour consulter les données de cette publication.</p><div className="mt-4 grid gap-2 sm:grid-cols-2"><Button type="button" variant="outline" onClick={() => { setAuthDialogMode("login"); setAuthDialogOpen(true); }} className="h-10 rounded-xl font-bold">Se connecter</Button><Button type="button" onClick={() => { setAuthDialogMode("register"); setAuthDialogOpen(true); }} className="h-10 rounded-xl font-extrabold">Créer un compte</Button></div></div>}
      {isAuthenticated && isEvent && <p className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-[11px] font-medium leading-4 text-muted-foreground sm:px-5">Les places libres correspondent à la capacité moins les participants. Les personnes intéressées ne réservent pas de place.</p>}
    </SheetContent>
    {authDialogOpen && <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} initialMode={authDialogMode} />}
  </Sheet>;
}

function PostOwnerProfileDialog({ post, ownerName, open, onOpenChange }: { post: NetworkPost; ownerName: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { isAuthenticated } = useAuth();
  const input = { type: post.kind === "job" ? "company" as const : "candidate" as const, id: post.ownerProfileId || 0 };
  const profileQuery = trpc.profile.publicProfile.useQuery(input, { enabled: open && isAuthenticated && Boolean(post.ownerProfileId) });
  const entry = profileQuery.data;

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[88vh] w-[min(94vw,560px)] overflow-y-auto rounded-[24px] p-6 sm:p-7"><DialogTitle className="sr-only">Fiche de {ownerName}</DialogTitle><DialogDescription className="sr-only">Informations publiques du propriétaire de cette publication.</DialogDescription>{!isAuthenticated ? <div className="py-8 text-center"><p className="font-extrabold">Connectez-vous pour consulter ce profil.</p><button type="button" onClick={startLogin} className="mt-4 rounded-xl bg-primary px-4 py-2.5 text-sm font-extrabold text-primary-foreground">Se connecter</button></div> : profileQuery.isLoading ? <div className="space-y-4 py-5"><Skeleton className="size-16 rounded-2xl" /><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-28" /><Skeleton className="h-24 w-full rounded-2xl" /></div> : !entry?.profile ? <div className="py-8 text-center"><p className="font-extrabold">Cette fiche n’est plus disponible.</p><a href="/annuaire" className="mt-4 inline-flex rounded-xl border border-primary/25 px-4 py-2.5 text-sm font-extrabold text-primary">Ouvrir l’annuaire</a></div> : entry.type === "company" ? <div><ProfileAvatar photoUrl={entry.profile.photoUrl} name={entry.profile.name} role="company" className="size-16 rounded-[22px]" /><p className="mt-5 text-xs font-extrabold uppercase tracking-[.14em] text-primary">Entreprise partenaire</p><div className="mt-1 flex items-center gap-1.5"><h2 className="text-3xl font-extrabold tracking-[-.055em]">{entry.profile.name}</h2><ProfileBadge verified={entry.profile.isVerified} userId={post.ownerUserId} /></div><p className="mt-2 font-bold text-primary">{entry.profile.industry}</p><div className="mt-5 flex flex-wrap gap-2">{entry.profile.location && <InfoPill icon={MapPin}>{entry.profile.location}</InfoPill>}<InfoPill icon={BriefcaseBusiness}>{entry.profile.jobCount} offre{entry.profile.jobCount > 1 ? "s" : ""} active{entry.profile.jobCount > 1 ? "s" : ""}</InfoPill></div><p className="mt-6 border-t border-border pt-5 text-sm leading-7 text-muted-foreground">{entry.profile.description || "Cette entreprise n’a pas encore renseigné sa présentation."}</p></div> : <div><ProfileAvatar photoUrl={entry.profile.photoUrl} name={entry.profile.fullName} role="candidate" className="size-16 rounded-full" /><p className="mt-5 text-xs font-extrabold uppercase tracking-[.14em] text-primary">Profil candidat</p><div className="mt-1 flex items-center gap-1.5"><h2 className="text-3xl font-extrabold tracking-[-.055em]">{entry.profile.fullName}</h2><ProfileBadge verified={entry.profile.isVerified} userId={post.ownerUserId} /></div><p className="mt-2 font-bold text-primary">{entry.profile.headline || "Profil à découvrir"}</p><div className="mt-5 flex flex-wrap gap-2">{entry.profile.location && <InfoPill icon={MapPin}>{entry.profile.location}</InfoPill>}{entry.profile.sector && <InfoPill icon={BriefcaseBusiness}>{entry.profile.sector}</InfoPill>}</div><p className="mt-6 border-t border-border pt-5 text-sm leading-7 text-muted-foreground">{entry.profile.bio || "Ce candidat n’a pas encore ajouté de présentation."}</p></div>}</DialogContent></Dialog>;
}

export function AnnouncementEditorDialog({ post, open, onOpenChange }: { post: NetworkPost; open: boolean; onOpenChange: (open: boolean) => void }) {
  const utils = trpc.useUtils();
  const [content, setContent] = useState(post.body);
  const [desiredContract, setDesiredContract] = useState(post.desiredContract || "");
  const [contactEmail, setContactEmail] = useState(post.contactEmail || "");
  const [postType, setPostType] = useState<PostType>(post.postType);
  const [priceUnit, setPriceUnit] = useState<"fixed" | "from" | "hour" | "day" | "month" | "quote">(post.priceUnit || "quote");
  const [priceMin, setPriceMin] = useState(post.priceMin != null ? String(post.priceMin) : "");
  const [priceMax, setPriceMax] = useState(post.priceMax != null ? String(post.priceMax) : "");
  const [priceCurrency, setPriceCurrency] = useState(post.priceCurrency || "MGA");
  const updateMutation = trpc.network.updateAnnouncement.useMutation({
    onSuccess: () => {
      void utils.network.posts.invalidate();
      void utils.network.savedPosts.invalidate();
      toast.success("Votre publication a été mise à jour.");
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });
  useEffect(() => {
    if (open) {
      setContent(post.body);
      setDesiredContract(post.desiredContract || "");
      setContactEmail(post.contactEmail || "");
      setPostType(post.postType);
      setPriceUnit(post.priceUnit || "quote");
      setPriceMin(post.priceMin != null ? String(post.priceMin) : "");
      setPriceMax(post.priceMax != null ? String(post.priceMax) : "");
      setPriceCurrency(post.priceCurrency || "MGA");
    }
  }, [open, post.body, post.contactEmail, post.desiredContract, post.postType, post.priceUnit, post.priceMin, post.priceMax, post.priceCurrency]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    updateMutation.mutate({ announcementId: post.id, content, postType, desiredContract: desiredContract || undefined, contactEmail, priceUnit, priceCurrency, priceMin: priceUnit !== "quote" && priceMin ? Number(priceMin) : undefined, priceMax: priceUnit !== "quote" && priceMax ? Number(priceMax) : undefined });
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="flex max-h-[calc(100dvh-2rem)] w-[min(94vw,600px)] flex-col gap-0 overflow-hidden rounded-[24px] p-0 sm:max-w-[600px]"><div className="shrink-0 border-b border-border/70 px-6 pb-4 pr-12 pt-6 sm:px-7"><DialogTitle>Modifier l’annonce</DialogTitle><DialogDescription className="mt-1">Vos modifications seront visibles dans le Réseau dès leur enregistrement.</DialogDescription></div><form onSubmit={submit} className="flex min-h-0 flex-1 flex-col"><div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7"><label className="block text-sm font-extrabold">Description<Textarea value={content} onChange={event => setContent(event.target.value)} className="mt-2 min-h-32 rounded-xl" maxLength={2000} required /></label><label className="block text-sm font-extrabold">Type d’annonce<select value={postType} onChange={event => setPostType(event.target.value as PostType)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/25">{ANNOUNCEMENT_TYPES.map(entry => <option key={entry.value} value={entry.value}>{entry.label}</option>)}</select></label><label className="block text-sm font-extrabold">Type de contrat recherché<Input value={desiredContract} onChange={event => setDesiredContract(event.target.value)} className="mt-2 h-11 rounded-xl" maxLength={60} /></label><label className="block text-sm font-extrabold">E-mail de contact<Input type="email" value={contactEmail} onChange={event => setContactEmail(event.target.value)} className="mt-2 h-11 rounded-xl" required /></label>{postType === "service" && <><label className="block text-sm font-extrabold">Mode de tarification<select value={priceUnit} onChange={event => setPriceUnit(event.target.value as typeof priceUnit)} className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/25"><option value="quote">Sur devis</option><option value="fixed">Forfait</option><option value="from">À partir de</option><option value="hour">Par heure</option><option value="day">Par jour</option><option value="month">Par mois</option></select></label>{priceUnit !== "quote" && <div className="grid grid-cols-[1fr_1fr_74px] gap-2"><label className="block text-sm font-extrabold">Prix min.<Input type="number" value={priceMin} onChange={event => setPriceMin(event.target.value)} className="mt-2 h-11 rounded-xl" /></label><label className="block text-sm font-extrabold">Prix max.<Input type="number" value={priceMax} onChange={event => setPriceMax(event.target.value)} className="mt-2 h-11 rounded-xl" /></label><label className="block text-sm font-extrabold">Devise<Input value={priceCurrency} onChange={event => setPriceCurrency(event.target.value.toUpperCase())} className="mt-2 h-11 rounded-xl" /></label></div>}</>}</div><div className="shrink-0 border-t border-border/70 bg-background px-6 py-4 sm:px-7"><div className="flex justify-end gap-2"><button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-xl border border-border px-4 text-sm font-extrabold">Annuler</button><button type="submit" disabled={updateMutation.isPending} className="h-10 rounded-xl bg-primary px-4 text-sm font-extrabold text-primary-foreground disabled:opacity-60">{updateMutation.isPending ? "Enregistrement…" : "Enregistrer"}</button></div></div></form></DialogContent></Dialog>;
}

function PostCommentsSheet({ post, open, onOpenChange }: { post: NetworkPost; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const commentsQuery = trpc.network.comments.useQuery({ postKind: post.kind, postId: post.id }, { enabled: open });
  const commentMutation = trpc.network.addComment.useMutation({
    onSuccess: async () => {
      setContent("");
      await Promise.all([
        utils.network.comments.invalidate({ postKind: post.kind, postId: post.id }),
        utils.network.posts.invalidate(),
      ]);
      toast.success("Commentaire publié.");
    },
    onError: error => toast.error(error.message),
  });
  const updateCommentMutation = trpc.network.updateComment.useMutation({
    onSuccess: async () => {
      setEditingCommentId(null);
      setEditingContent("");
      await Promise.all([
        utils.network.comments.invalidate({ postKind: post.kind, postId: post.id }),
        utils.network.posts.invalidate(),
      ]);
      toast.success("Commentaire modifié.");
    },
    onError: error => toast.error(error.message),
  });
  const deleteCommentMutation = trpc.network.deleteComment.useMutation({
    onSuccess: async () => {
      setEditingCommentId(null);
      setEditingContent("");
      await Promise.all([
        utils.network.comments.invalidate({ postKind: post.kind, postId: post.id }),
        utils.network.posts.invalidate(),
      ]);
      toast.success("Commentaire supprimé.");
    },
    onError: error => toast.error(error.message),
  });
  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticated) {
      toast.info("Connectez-vous pour commenter.");
      startLogin();
      return;
    }
    const trimmed = content.trim();
    if (!trimmed) return;
    commentMutation.mutate({ postKind: post.kind, postId: post.id, content: trimmed });
  };
  const beginCommentEdit = (comment: { id: number; content: string }) => {
    setEditingCommentId(comment.id);
    setEditingContent(comment.content);
  };
  const submitCommentEdit = (commentId: number) => {
    const trimmed = editingContent.trim();
    if (!trimmed) return;
    updateCommentMutation.mutate({ postKind: post.kind, postId: post.id, commentId, content: trimmed });
  };
  const deleteComment = (commentId: number) => deleteCommentMutation.mutate({ postKind: post.kind, postId: post.id, commentId });

  const comments = commentsQuery.data ?? [];
  const listRef = useRef<HTMLDivElement | null>(null);
  const previousCount = useRef(comments.length);
  // Après la publication d'un commentaire, la liste défile jusqu'au nouveau message.
  useEffect(() => {
    if (comments.length > previousCount.current) listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    previousCount.current = comments.length;
  }, [comments.length]);

  return <Sheet open={open} onOpenChange={onOpenChange}><SheetContent side="bottom" className="flex h-[min(80dvh,640px)] w-full flex-col gap-0 overflow-hidden rounded-t-[28px] p-0 sm:mx-auto sm:max-w-2xl">
    <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-border" />
    <SheetHeader className="shrink-0 gap-1 border-b border-border/70 px-5 pb-3.5 pt-2.5 pr-12 text-left sm:px-6">
      <div className="flex items-center gap-2"><SheetTitle className="font-display text-lg font-extrabold tracking-[-.02em] text-ink">Commentaires</SheetTitle>{comments.length > 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{comments.length}</span>}</div>
      <SheetDescription className="line-clamp-1 text-left text-xs">Échangez autour de « {post.title} ».</SheetDescription>
    </SheetHeader>
    <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
      {commentsQuery.isLoading && <div role="status" aria-label="Chargement des commentaires…" className="space-y-4">{[0, 1, 2].map(index => <div key={index} className="flex gap-3"><div className="size-9 shrink-0 animate-pulse rounded-full bg-secondary" /><div className="h-16 flex-1 animate-pulse rounded-2xl rounded-tl-md bg-secondary/80" /></div>)}</div>}
      {!commentsQuery.isLoading && !comments.length && <div className="flex flex-col items-center justify-center px-6 py-10 text-center"><span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><MessageCircle className="size-6" /></span><p className="mt-3 text-sm font-bold text-foreground">Aucun commentaire pour l’instant</p><p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">Soyez la première personne à commenter cette publication.</p></div>}
      {comments.map(comment => {
        const isEditing = editingCommentId === comment.id;
        const isCompany = comment.authorRole === "company";
        return <article key={comment.id} className="flex gap-3">
          <ProfileAvatar photoUrl={comment.authorPhotoUrl} name={comment.authorName} role={isCompany ? "company" : "candidate"} className={cn("mt-0.5 size-9 shrink-0 text-xs", isCompany ? "rounded-xl" : "rounded-full")} />
          <div className="min-w-0 flex-1">
            <div className={cn("rounded-2xl rounded-tl-md px-3.5 py-2.5", comment.isOwnedByMe ? "bg-primary/[.07] ring-1 ring-primary/15" : "bg-secondary/70")}>
              <div className="flex min-w-0 items-center gap-1.5">
                <p className="flex min-w-0 items-center gap-1 text-sm font-bold text-foreground"><span className="truncate">{comment.authorName}</span><ProfileBadge verified={comment.authorVerified} userId={comment.authorUserId} /></p>
                {comment.isOwnedByMe && <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-px text-[10px] font-bold text-primary">Vous</span>}
                <span aria-hidden="true" className="text-xs text-muted-foreground">·</span>
                <time dateTime={new Date(comment.createdAt).toISOString()} className="shrink-0 text-xs text-muted-foreground">{formatRelativeDate(comment.createdAt)}</time>
              </div>
              {isEditing ? <div className="mt-2">
                <Textarea autoFocus value={editingContent} onChange={event => setEditingContent(event.target.value)} maxLength={2000} aria-label="Modifier votre commentaire" className="min-h-16 resize-none rounded-xl bg-card text-sm" />
                <div className="mt-2 flex items-center justify-between gap-2"><span className="font-numeric text-[11px] text-muted-foreground">{editingContent.length}/2 000</span><div className="flex items-center gap-1.5"><Button type="button" variant="ghost" size="sm" onClick={() => { setEditingCommentId(null); setEditingContent(""); }} className="h-8 rounded-full px-3 text-xs">Annuler</Button><Button type="button" size="sm" onClick={() => submitCommentEdit(comment.id)} disabled={!editingContent.trim() || updateCommentMutation.isPending} className="h-8 rounded-full px-3 text-xs">{updateCommentMutation.isPending ? "Enregistrement…" : "Enregistrer"}</Button></div></div>
              </div> : <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-foreground/90">{comment.content}</p>}
            </div>
            {comment.isOwnedByMe && !isEditing && <div className="mt-1 flex items-center gap-1 px-1.5">
              <button type="button" onClick={() => beginCommentEdit(comment)} className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Pencil className="size-3" />Modifier</button>
              <button type="button" onClick={() => deleteComment(comment.id)} disabled={deleteCommentMutation.isPending} aria-label="Supprimer votre commentaire" className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"><Trash2 className="size-3" />Supprimer</button>
            </div>}
          </div>
        </article>;
      })}
    </div>
    <form onSubmit={submitComment} className="shrink-0 border-t border-border/70 bg-card px-4 pb-[calc(.75rem+env(safe-area-inset-bottom))] pt-3 sm:px-6">
      <div className="flex items-end gap-2 rounded-2xl border border-input bg-background py-1.5 pl-3.5 pr-1.5 transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
        <Textarea value={content} onChange={event => setContent(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} maxLength={2000} rows={1} placeholder="Écrivez un commentaire…" className="max-h-32 min-h-9 flex-1 resize-none border-0 bg-transparent px-0 py-1.5 text-sm shadow-none [field-sizing:content] focus-visible:ring-0" />
        <Button type="submit" size="sm" className="h-9 shrink-0 rounded-full px-4 text-xs" disabled={!content.trim() || commentMutation.isPending}>{commentMutation.isPending ? "Publication…" : <>Publier <Send className="ml-1 size-3.5" /></>}</Button>
      </div>
      <p className="mt-1.5 flex justify-between px-1 text-[11px] text-muted-foreground"><span className="hidden sm:inline">Ctrl + Entrée pour publier</span><span className="ml-auto font-numeric">{content.length}/2 000</span></p>
    </form>
  </SheetContent></Sheet>;
}

function NetworkPostDetailsPanel({ post, ownerName, salary, isJob, onApply, onContact, onTicket, onEdit, applying, savedByMe, onToggleSave, saving }: { post: NetworkPost; ownerName: string; salary: string | null; isJob: boolean; onApply?: (post: NetworkPost) => void; onContact?: () => void; onTicket?: () => void; onEdit?: () => void; applying: boolean; savedByMe?: boolean; onToggleSave?: () => void; saving?: boolean }) {
  // Focus différé après l’affichage du panneau : l’autofocus immédiat forçait un recalcul
  // complet des styles et de la mise en page avant la première image (≈ 45 % du coût du clic).
  return <SheetContent side="right" onOpenAutoFocus={event => { event.preventDefault(); const panel = event.currentTarget as HTMLElement; requestAnimationFrame(() => requestAnimationFrame(() => panel.focus({ preventScroll: true }))); }} className="flex w-[94vw] flex-col overflow-hidden p-0 sm:max-w-xl lg:max-w-2xl [&>button.absolute]:right-3 [&>button.absolute]:top-3 [&>button.absolute]:z-20 [&>button.absolute]:grid [&>button.absolute]:size-8 [&>button.absolute]:place-items-center [&>button.absolute]:rounded-lg [&>button.absolute]:border [&>button.absolute]:border-border [&>button.absolute]:text-muted-foreground [&>button.absolute]:opacity-100 [&>button.absolute]:hover:bg-secondary [&>button.absolute]:hover:text-foreground"><NetworkPostDetailContent post={post} ownerName={ownerName} salary={salary} isJob={isJob} onApply={onApply} onContact={onContact} onTicket={onTicket} onEdit={onEdit} applying={applying} savedByMe={savedByMe} onToggleSave={onToggleSave} saving={saving} /></SheetContent>;
}

export function useNetworkPostPrimaryAction({ post, isJob, onApply, onContact, onTicket, applying = false }: { post: NetworkPost; isJob: boolean; onApply?: (post: NetworkPost) => void; onContact?: () => void; onTicket?: () => void; applying?: boolean }) {
  const postType = post.postType || "job";
  const isApplication = isJob && (postType === "job" || postType === "internship");
  const isExpired = isApplication && isApplicationDeadlineExpired(post.applicationDeadline);
  const actionLabel = postActionLabel(postType);
  // Événement payant : l’action principale est le billet (achat, billet du membre ou billetterie de l’organisateur).
  const ticketed = Boolean(isJob && postType === "event" && post.ticketPrice && onTicket);
  const hasPrimaryAction = ticketed || !isExpired && Boolean(
    (post.emailOnlyApplications && post.contactEmail)
    || (isJob && !post.emailOnlyApplications && (post.sourceUrl || (isApplication && onApply)))
    || (!isJob && post.contactEmail),
  );
  const PrimaryAction = ({ className }: { className?: string }) => {
    if (isExpired) return null;
    const base = cn("group/cta w-full gap-2 rounded-xl font-bold", className);
    if (ticketed) {
      const seats = post.myTicketCount ?? 0;
      const left = ticketsLeft(post);
      const endsAt = post.eventEndAt ?? post.eventStartAt;
      const closed = Boolean(endsAt && new Date(endsAt).getTime() < Date.now());
      const blocked = !post.isOwnedByMe && !seats && (left === 0 || closed);
      return <Button type="button" data-testid="event-ticket-primary-action" disabled={blocked} onClick={onTicket} className={base}>
        <CtaBubble icon={Ticket} />
        {post.isOwnedByMe ? "Voir ma billetterie" : seats ? `Voir mon billet · ${seats} place${seats > 1 ? "s" : ""}` : left === 0 ? "Complet" : closed ? "Billetterie fermée" : <>Prendre un billet · <span className="whitespace-nowrap">{post.ticketPrice!.toLocaleString("fr-FR")} Ar</span></>}
      </Button>;
    }
    if (isApplication && post.emailOnlyApplications && post.contactEmail) return <Button type="button" onClick={openDemoApplyDialog} className={base}><CtaBubble icon={Mail} />Postuler</Button>;
    if (isApplication && !post.emailOnlyApplications && (post.sourceUrl || onApply)) return <Button type="button" onClick={openDemoApplyDialog} className={base}><CtaBubble icon={Send} />Postuler</Button>;
    if (post.emailOnlyApplications && post.contactEmail) return <Button asChild className={base}><a href={applicationEmailHref(post.contactEmail, post.applicationEmailSubject)} onClick={event => { if (onContact) { event.preventDefault(); onContact(); } }}><CtaBubble icon={Mail} />Contacter</a></Button>;
    if (isJob && !post.emailOnlyApplications && (post.sourceUrl || (isApplication && onApply))) return post.sourceUrl ? <Button asChild className={base}><a href={post.sourceUrl} target="_blank" rel="noreferrer"><CtaBubble icon={CTA_ICONS[postType]} />{actionLabel}<ArrowUpRight className="size-4 opacity-70 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" /></a></Button> : isApplication && onApply ? <Button onClick={() => onApply(post)} disabled={applying} className={base}><CtaBubble icon={Send} />{applying ? "Envoi…" : "Postuler"}</Button> : null;
    if (!isJob && post.contactEmail) return <Button asChild className={base}><a href={`mailto:${post.contactEmail}`} onClick={event => { if (onContact) { event.preventDefault(); onContact(); } }}><CtaBubble icon={Mail} />Contacter</a></Button>;
    return null;
  };
  return { postType, isApplication, isExpired, hasPrimaryAction, PrimaryAction };
}

export function NetworkPostDetailContent({ post, ownerName, salary, isJob, onApply, onContact, onTicket, onEdit, applying = false, standalone = false, savedByMe, onToggleSave, saving = false, hideFixedApplyBar = false, hideDescription = false, hideRequirements = false, hideInformations = false, hideShareAction = false }: { post: NetworkPost; ownerName: string; salary: string | null; isJob: boolean; onApply?: (post: NetworkPost) => void; onContact?: () => void; onTicket?: () => void; onEdit?: () => void; applying?: boolean; standalone?: boolean; savedByMe?: boolean; onToggleSave?: () => void; saving?: boolean; hideFixedApplyBar?: boolean; hideDescription?: boolean; hideRequirements?: boolean; hideInformations?: boolean; hideShareAction?: boolean }) {
  const SaveAction = ({ className }: { className?: string }) => <Button type="button" variant="outline" data-testid="offer-detail-save-action" aria-pressed={savedByMe ?? false} onClick={onToggleSave} disabled={saving} className={cn("shrink-0 gap-2 rounded-xl font-bold", savedByMe && "border-primary/30 bg-primary/10 text-primary", className)}><Bookmark className={cn("size-4", savedByMe && "fill-current")} />{savedByMe ? "Enregistré" : "Enregistrer"}</Button>;
  const { postType, isApplication, isExpired, hasPrimaryAction, PrimaryAction } = useNetworkPostPrimaryAction({ post, isJob, onApply, onContact, onTicket, applying });
  const shareDetail = async () => {
    const url = typeof window === "undefined" ? "" : `${window.location.origin}${postDetailHref(post)}`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") { await navigator.share({ title: post.title, url }); return; }
      if (typeof navigator !== "undefined" && navigator.clipboard) { await navigator.clipboard.writeText(url); toast.success(isJob ? "Lien de l’offre copié." : "Lien de la publication copié."); return; }
      toast.error("Le partage n’est pas disponible dans ce navigateur.");
    } catch {
      /* partage annulé par l’utilisateur */
    }
  };
  const editDetail = () => { if (onEdit) return onEdit(); if (typeof window !== "undefined") window.location.assign(`/compte?editJob=${post.id}`); };
  const headerActionIconClass = "grid size-8 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const price = formatSalary(post.priceMin ?? null, post.priceMax ?? null, post.priceCurrency || "MGA");
  const PostTypeIcon = postType === "event" ? CalendarDays : postType === "training" ? FileText : postType === "internship" ? UserRound : postType === "other" ? Sparkles : BriefcaseBusiness;
  const isUrgent = isApplication && !isExpired && isApplicationDeadlineUrgent(post.applicationDeadline);
  const galleryImages = post.imageUrls?.length ? post.imageUrls : post.imageUrl ? [post.imageUrl] : [];
  const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
  const typeLabel = isJob ? POST_TYPE_LABELS[postType] : announcementTypeLabel(postType);
  // Annonce candidat : titre explicite (« Recherche un poste »…) plutôt que le libellé générique.
  const displayTitle = isJob ? post.title : (candidateOpennessStyles[postType] ?? candidateOpennessStyles.other).headline;
  const titleContent = <div data-testid="offer-detail-title" className="min-w-0">
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary"><PostTypeIcon className="size-3.5" aria-hidden="true" />{typeLabel}</span>
    {standalone ? <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-[-.035em] text-ink sm:text-3xl"><AccentTitle text={displayTitle} /></h1> : <SheetTitle className="mt-2 font-display text-[22px] font-extrabold leading-tight tracking-[-.035em] text-ink sm:text-2xl"><AccentTitle text={displayTitle} /></SheetTitle>}
  </div>;
  // Dans le panneau, seul l'avatar chevauche la couverture ; le nom reste sous la photo.
  const ownerRow = <div className={cn("flex min-w-0 gap-3", standalone ? "items-center" : "items-start")}>
    <ProfileAvatar photoUrl={post.isAnonymous ? null : post.ownerPhotoUrl} name={ownerName} role={isJob ? "company" : "candidate"} className={cn("relative size-16 text-lg shadow-sm ring-4 ring-card", isJob ? "rounded-2xl" : "rounded-full", !standalone && "-mt-8")} />
    <div className={cn("min-w-0", !standalone && "pt-2")}>
      <p className="flex min-w-0 items-center gap-1 text-sm font-bold text-foreground"><span className="truncate">{ownerName}</span>{!post.isAnonymous && <ProfileBadge verified={post.ownerVerificationStatus === "verified"} userId={post.ownerUserId} />}</p>
      <p className="truncate text-xs text-muted-foreground">{[post.ownerRole, post.ownerSubtitle].filter(Boolean).join(" · ")}</p>
    </div>
  </div>;
  const tag = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold";
  const hasChips = Boolean(post.location || salary || (isApplication && (post.contractType || post.workMode || post.applicationDeadline)));
  const detailChips = hasChips ? <div className="flex flex-wrap items-center gap-1.5">
    {isApplication && post.contractType && <span className={cn(tag, "bg-primary/10 uppercase text-primary")}>{contractLabel(post.contractType)}</span>}
    {isApplication && post.workMode && <span className={cn(tag, "bg-success/12 text-[color:color-mix(in_oklab,var(--success)_75%,var(--foreground))]")}><Laptop className="size-3.5" aria-hidden="true" />{capitalize(workModeLabel(post.workMode))}</span>}
    {post.location && <span className={cn(tag, "bg-secondary text-secondary-foreground")}><MapPin className="size-3.5" aria-hidden="true" />{post.location}</span>}
    {isApplication && post.applicationDeadline && <span className={cn(tag, isExpired ? "bg-destructive/10 text-destructive" : isUrgent ? "bg-warning/20 text-warning-foreground" : "bg-secondary text-secondary-foreground")}><CalendarDays className="size-3.5" aria-hidden="true" />{isExpired ? `Expirée le ${formatDeadline(post.applicationDeadline)}` : `Avant le ${formatDeadline(post.applicationDeadline)}`}</span>}
    {salary && <span className={cn(tag, "bg-primary/10 text-primary")}><Wallet className="size-3.5" aria-hidden="true" /><Amount>{salary}</Amount></span>}
  </div> : null;
  const socialStats = [
    { icon: Heart, value: post.likesCount ?? 0, label: () => "J’aime" },
    { icon: MessageCircle, value: post.commentsCount ?? 0, label: (count: number) => `commentaire${count > 1 ? "s" : ""}` },
    { icon: Share2, value: post.sharesCount ?? 0, label: (count: number) => `partage${count > 1 ? "s" : ""}` },
  ].filter(stat => stat.value > 0);
  const socialRow = socialStats.length ? <p data-testid="network-post-detail-social" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">{socialStats.map(({ icon: Icon, value, label }) => <span key={label(1)} className="inline-flex items-center gap-1.5"><Icon className="size-3.5" aria-hidden="true" /><span className="font-numeric text-foreground">{value}</span>{label(value)}</span>)}</p> : null;
  const publishedLine = <>Publication de {ownerName} · {formatRelativeDate(post.createdAt)}</>;
  const sectionHeading = (label: string, Icon: LucideIcon = Info) => <h3 className="flex items-center gap-2.5 text-[15px] font-extrabold tracking-[-.02em] text-ink"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-3.5" aria-hidden="true" /></span><AccentTitle text={label} /></h3>;
  const priceUnitLabel = post.priceUnit ? ({ fixed: "Forfait", from: "À partir de", hour: "Par heure", day: "Par jour", month: "Par mois", quote: "Sur devis" } as const)[post.priceUnit] : null;
  const factCandidates: (DetailFact | null)[] = [
    { icon: MapPin, label: "Localisation", value: post.location },
    isApplication && post.contractType ? { icon: BriefcaseBusiness, label: "Contrat", value: contractLabel(post.contractType) } : null,
    isApplication && post.workMode ? { icon: Laptop, label: "Mode de travail", value: capitalize(workModeLabel(post.workMode)) } : null,
    salary ? { icon: Wallet, label: "Rémunération", value: salary, numeric: true } : null,
    isApplication && post.applicationDeadline ? { icon: CalendarClock, label: "Date limite", value: formatDeadline(post.applicationDeadline), tone: isExpired ? "text-destructive" : isUrgent ? "text-warning-foreground" : undefined } : null,
    isExpired ? { icon: Info, label: "Statut", value: "Expiré", tone: "text-destructive" } : null,
    postType === "event" && post.eventStartAt ? { icon: CalendarDays, label: "Début", value: formatDeadline(post.eventStartAt) } : null,
    postType === "event" && post.eventEndAt ? { icon: CalendarDays, label: "Fin", value: formatDeadline(post.eventEndAt) } : null,
    postType === "event" && post.capacity ? { icon: UsersRound, label: "Capacité", value: `${post.capacity} places` } : null,
    postType === "training" && post.trainingStartAt ? { icon: CalendarDays, label: "Début de la formation", value: formatDeadline(post.trainingStartAt) } : null,
    (postType === "training" || postType === "internship") && post.durationLabel ? { icon: Clock, label: "Durée", value: post.durationLabel } : null,
    price ? { icon: Wallet, label: postType === "service" ? "Prix du service" : "Tarif", value: price, numeric: true } : null,
    postType === "service" && priceUnitLabel ? { icon: Layers, label: "Tarification", value: priceUnitLabel } : null,
    postType === "service" && post.serviceAvailability ? { icon: Clock, label: "Disponibilités", value: post.serviceAvailability } : null,
    post.desiredContract ? { icon: BriefcaseBusiness, label: "Contrat recherché", value: post.desiredContract } : null,
    { icon: Layers, label: "Secteur", value: post.sector },
    { icon: UserRound, label: "Publié par", value: ownerName },
  ];
  const facts = factCandidates.filter((fact): fact is DetailFact => Boolean(fact && fact.value));
  const pageHref = postDetailHref(post);
  const headerActions = (hideShareAction && !post.isOwnedByMe && standalone) ? null : <div data-testid="network-post-detail-header-actions" className="flex shrink-0 items-center gap-1.5">
    {!standalone && <a href={pageHref} onClick={event => { if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); navigate(pageHref); }} aria-label="Ouvrir la page de la publication" title="Ouvrir la page" className={headerActionIconClass}><Maximize2 className="size-4" /></a>}
    {!hideShareAction && <button type="button" onClick={shareDetail} aria-label="Partager la publication" className={headerActionIconClass}><Share2 className="size-4" /></button>}
    {post.isOwnedByMe && <button type="button" onClick={editDetail} data-testid="network-post-detail-edit-action" aria-label="Modifier la publication" className={headerActionIconClass}><FilePenLine className="size-4" /></button>}
  </div>;
  const gallery = <PostImageGallery images={galleryImages} alt={`Publication de ${ownerName}`} className="rounded-2xl" />;
  const body = <div className={cn("space-y-6 px-4 py-5 sm:px-6", standalone && "min-h-0 flex-1 overflow-y-auto")}>
    {isJob && gallery}
    {!hideDescription && <section>{sectionHeading(isJob ? "À propos du recruteur" : "À propos du candidat", FileText)}<p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-foreground/85"><LinkifiedText text={post.body} /></p></section>}
    {!isJob && gallery}
    {!hideInformations && <section aria-label="Informations clés">{sectionHeading("Informations clés", Info)}<dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{facts.map(fact => <div key={fact.label} className="min-w-0 rounded-lg border border-border/70 bg-secondary/35 px-3 py-2.5"><dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"><fact.icon className="size-3.5 shrink-0" aria-hidden="true" />{fact.label}</dt><dd className={cn("mt-0.5 break-words text-sm font-bold first-letter:uppercase", fact.numeric && "font-numeric amount", fact.tone ?? "text-foreground")}>{fact.value}</dd></div>)}</dl></section>}
    {post.skills?.length ? <section data-testid="network-post-detail-skills">{sectionHeading("Compétences", Layers)}<div className="mt-2.5 flex flex-wrap gap-1.5">{post.skills.map(skill => <span key={skill} className="rounded-full border border-primary/20 bg-primary/[.06] px-3 py-1 text-xs font-semibold text-primary">{skill}</span>)}</div></section> : null}
    {!hideRequirements && <PublicationRequirementsDetail post={post} />}
    {isExpired && <p data-testid="job-expired-detail-notice" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm font-semibold text-destructive">La date limite de candidature est dépassée.</p>}
    {post.contactEmail && !(isApplication && isExpired) && <a href={`mailto:${post.contactEmail}`} onClick={event => { if (onContact) { event.preventDefault(); onContact(); } }} className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[.05] p-3 transition-colors hover:bg-primary/10"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden="true"><AtSign className="size-4" /></span><span className="min-w-0"><span className="block text-[11px] font-medium text-muted-foreground">Contact</span><span className="block truncate text-sm font-bold text-primary">{post.contactEmail}</span></span></a>}
  </div>;
  const fixedApply = !standalone && hasPrimaryAction ? <div data-testid="network-post-detail-fixed-apply" className="shrink-0 border-t border-border/70 bg-card/95 px-4 py-3 backdrop-blur sm:px-6 pb-[calc(.75rem+env(safe-area-inset-bottom))]"><div data-testid="network-post-detail-primary-action" className={cn("flex items-center gap-2", onToggleSave ? "justify-between" : "justify-end")}>{onToggleSave && <SaveAction className="h-11" />}<PrimaryAction className={cn("h-11 sm:w-auto sm:min-w-44", onToggleSave ? "flex-1 sm:flex-none" : "w-full")} /></div></div> : null;
  const standaloneApplyBar = standalone && hasPrimaryAction && !hideFixedApplyBar ? <div data-testid="offer-detail-apply-bar" data-mobile-action-bar="" className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 border-y border-border/80 bg-background/95 py-3 shadow-[0_-12px_30px_-24px_rgb(15_23_42_/_0.5)] backdrop-blur lg:hidden"><div className="container mx-auto flex max-w-[1180px] items-center gap-2 px-4 sm:gap-4 sm:px-6"><div className="hidden min-w-0 flex-1 sm:block"><p className="truncate text-sm font-extrabold text-foreground">{post.title}</p><p className="truncate text-xs text-muted-foreground">{ownerName}{isApplication && post.applicationDeadline && !isExpired ? ` · Date limite : ${formatDeadline(post.applicationDeadline)}` : ""}</p></div><div data-testid="network-post-detail-primary-action" className="flex w-full items-center gap-2 sm:w-auto sm:justify-end">{onToggleSave && <SaveAction className="h-11 shrink-0" />}<PrimaryAction className="h-11 w-full flex-1 sm:w-auto sm:min-w-52 sm:flex-none" /></div></div></div> : null;
  if (standalone) return <><header className="space-y-3 border-b border-border/70 px-4 pb-5 pt-5 sm:px-6">
    <div className="flex items-start justify-between gap-3">{ownerRow}{headerActions}</div>
    {titleContent}
    <p className="text-sm text-muted-foreground">{publishedLine}</p>
    {detailChips}
    {socialRow}
  </header>{body}{standaloneApplyBar}</>;
  // Panneau : seule une barre fine reste fixe (auteur + actions) ; titre, repères et contenu
  // défilent ensemble pour laisser toute la hauteur à la description.
  const panelTone = POST_TYPE_TONES[isJob ? postType : ANNOUNCEMENT_TONE[postType]];
  return <>
    <div data-testid="network-post-detail-topbar" className="relative flex shrink-0 items-center gap-2.5 border-b border-border/70 bg-card py-2.5 pl-4 pr-14 sm:pl-6">
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-0.5", panelTone.bar)} />
      <ProfileAvatar photoUrl={post.isAnonymous ? null : post.ownerPhotoUrl} name={ownerName} role={isJob ? "company" : "candidate"} className={cn("size-9 text-sm", isJob ? "rounded-lg" : "rounded-full")} />
      <div className="min-w-0 flex-1">
        <p className="flex min-w-0 items-center gap-1 text-sm font-bold text-foreground"><span className="truncate">{ownerName}</span>{!post.isAnonymous && <ProfileBadge verified={post.ownerVerificationStatus === "verified"} userId={post.ownerUserId} />}</p>
        <p className="truncate text-xs text-muted-foreground">{[post.ownerSubtitle || post.ownerRole, formatRelativeDate(post.createdAt)].filter(Boolean).join(" · ")}</p>
      </div>
      {headerActions}
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <SheetHeader className="gap-0 space-y-2.5 border-b border-border/70 px-4 pb-4 pt-4 text-left sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold", panelTone.badge)}><PostTypeIcon className="size-3.5" aria-hidden="true" />{typeLabel}</span>
          {post.isSponsored && <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary"><Sparkles className="size-3.5" aria-hidden="true" />Sponsorisé</span>}
        </div>
        <SheetTitle className="font-display text-xl font-extrabold leading-tight tracking-[-.03em] text-ink sm:text-[22px]"><AccentTitle text={displayTitle} /></SheetTitle>
        <SheetDescription className="sr-only">{publishedLine}</SheetDescription>
        {detailChips}
        {socialRow}
      </SheetHeader>
      {body}
    </div>
    {fixedApply}
  </>;
}

type DetailFact = { icon: LucideIcon; label: string; value: string | null | undefined; tone?: string; numeric?: boolean };

export function PostImageGallery({ images, alt, className }: { images: string[]; alt: string; className?: string }) {
  const uniqueImages = Array.from(new Set(images.filter(Boolean).map(mediaUrl)));
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [nativeFullscreen, setNativeFullscreen] = useState(false);
  const fullscreenSurfaceRef = React.useRef<HTMLDivElement>(null);
  const dragStartRef = React.useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  useEffect(() => {
    const syncFullscreenState = () => setNativeFullscreen(document.fullscreenElement === fullscreenSurfaceRef.current);
    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);
  if (!uniqueImages.length) return null;
  const activeImage = uniqueImages[Math.min(activeIndex, uniqueImages.length - 1)];
  const downloadName = `serasera-photo-${activeIndex + 1}${activeImage.split(/[?#]/)[0].match(/\.(avif|gif|jpe?g|png|svg|webp)$/i)?.[0] || ".jpg"}`;
  const resetImageTransform = () => { setZoom(1); setPan({ x: 0, y: 0 }); setIsDragging(false); dragStartRef.current = null; };
  const previousImage = () => { setActiveIndex(index => (index - 1 + uniqueImages.length) % uniqueImages.length); resetImageTransform(); };
  const nextImage = () => { setActiveIndex(index => (index + 1) % uniqueImages.length); resetImageTransform(); };
  const zoomIn = () => setZoom(value => Math.min(3, Number((value + 0.25).toFixed(2))));
  const zoomOut = () => setZoom(value => {
    const next = Math.max(0.5, Number((value - 0.25).toFixed(2)));
    if (next <= 1) setPan({ x: 0, y: 0 });
    return next;
  });
  const closeViewer = () => {
    if (document.fullscreenElement === fullscreenSurfaceRef.current) void document.exitFullscreen?.();
    setFullscreenOpen(false);
    resetImageTransform();
  };
  const openViewer = () => { resetImageTransform(); setFullscreenOpen(true); };
  const startImagePan = (event: React.PointerEvent<HTMLImageElement>) => {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragStartRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
    setIsDragging(true);
  };
  const moveImagePan = (event: React.PointerEvent<HTMLImageElement>) => {
    const dragStart = dragStartRef.current;
    if (!dragStart || zoom <= 1) return;
    event.preventDefault();
    const limit = Math.round((zoom - 1) * 420);
    setPan({
      x: Math.max(-limit, Math.min(limit, dragStart.panX + event.clientX - dragStart.x)),
      y: Math.max(-limit, Math.min(limit, dragStart.panY + event.clientY - dragStart.y)),
    });
  };
  const endImagePan = (event: React.PointerEvent<HTMLImageElement>) => {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture?.(event.pointerId);
    dragStartRef.current = null;
    setIsDragging(false);
  };
  const toggleNativeFullscreen = async () => {
    const target = fullscreenSurfaceRef.current;
    if (!target) return;
    if (document.fullscreenElement === target) {
      await document.exitFullscreen?.();
      return;
    }
    if (!target.requestFullscreen) {
      toast.warning("Le plein écran natif n’est pas disponible dans ce navigateur.");
      return;
    }
    try {
      await target.requestFullscreen();
    } catch {
      toast.error("Impossible d’activer le plein écran natif.");
    }
  };
  const navigation = uniqueImages.length > 1;
  return <div className={cn("overflow-hidden border-y border-border/70 bg-card", className)}>
    <div data-testid="network-post-media-full" className="group relative flex min-h-44 items-center justify-center overflow-hidden bg-secondary/55">
      <button type="button" onClick={openViewer} aria-label={`Agrandir l’image ${activeIndex + 1} sur ${uniqueImages.length} et ouvrir la visionneuse plein écran`} className="block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset">
        <img src={activeImage} alt={alt} className="mx-auto block h-auto max-h-[min(72svh,640px)] max-w-full w-auto object-contain transition-opacity duration-200 group-hover:opacity-95" loading="lazy" />
      </button>
      <div className="pointer-events-none absolute bottom-3 left-3 text-white"><span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-extrabold shadow-sm">Photo {activeIndex + 1}{navigation ? ` sur ${uniqueImages.length}` : ""}</span></div>
      {navigation && <><button type="button" onClick={previousImage} aria-label="Image précédente" className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white shadow-lg transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><ChevronLeft className="size-5" /></button><button type="button" onClick={nextImage} aria-label="Image suivante" className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white shadow-lg transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><ChevronRight className="size-5" /></button></>}
    </div>
    {navigation && <div className="flex items-center gap-2 overflow-x-auto border-t border-border/60 bg-card p-2.5" aria-label="Vignettes de la galerie">{uniqueImages.map((image, index) => <button type="button" key={image} onClick={() => { setActiveIndex(index); setZoom(1); }} aria-label={`Afficher l’image ${index + 1}`} aria-pressed={index === activeIndex} className={cn("size-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all", index === activeIndex ? "border-primary opacity-100 shadow-sm" : "border-transparent opacity-65 hover:opacity-100")}><img src={image} alt="" loading="lazy" decoding="async" className="size-full object-cover" /></button>)}</div>}
    <Dialog modal={false} open={fullscreenOpen} onOpenChange={open => { if (open) setFullscreenOpen(true); else closeViewer(); }}>
      <DialogContent showCloseButton={false} aria-describedby={undefined} overlayClassName="pointer-events-none z-[100]" onPointerDownOutside={event => event.preventDefault()} onInteractOutside={event => event.preventDefault()} className="!fixed !inset-0 !top-0 !right-0 !bottom-0 !left-0 !z-[110] !h-[100dvh] !w-screen !max-w-none !translate-x-0 !translate-y-0 !m-0 gap-0 rounded-none border-0 bg-[#08080a] p-0 text-white shadow-none pointer-events-auto">
        <DialogTitle className="sr-only">{alt} en plein écran</DialogTitle>
        <div ref={fullscreenSurfaceRef} className="flex h-full min-h-0 flex-col bg-[#08080a]">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-black/70 px-4 py-3 pr-4 backdrop-blur-xl sm:px-6">
            <div className="min-w-0"><p className="text-[11px] font-extrabold uppercase tracking-[.16em] text-primary-foreground/65">Visionneuse Serasera</p><p className="mt-0.5 truncate text-sm font-extrabold">Photo {activeIndex + 1}{navigation ? ` sur ${uniqueImages.length}` : ""}</p></div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a href={activeImage} download={downloadName} aria-label="Télécharger l’image" className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs font-extrabold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Download className="size-4" /><span className="hidden sm:inline">Télécharger</span></a>
              <button type="button" onClick={() => void toggleNativeFullscreen()} aria-label={nativeFullscreen ? "Quitter le plein écran natif" : "Activer le plein écran natif"} className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 text-xs font-extrabold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">{nativeFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}<span className="hidden md:inline">{nativeFullscreen ? "Réduire" : "Plein écran"}</span></button>
              <button type="button" onClick={closeViewer} aria-label="Fermer la visionneuse" className="grid size-9 place-items-center rounded-lg border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><X className="size-4" /></button>
            </div>
          </header>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(10,102,194,0.14),transparent_52%)] px-4 py-5 sm:px-12">
            <img src={activeImage} alt={alt} onPointerDown={startImagePan} onPointerMove={moveImagePan} onPointerUp={endImagePan} onPointerCancel={endImagePan} draggable={false} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} className={cn("max-h-full max-w-full select-none rounded-xl object-contain shadow-[0_30px_80px_-28px_rgba(0,0,0,0.9)] touch-none", zoom > 1 ? (isDragging ? "cursor-grabbing transition-none" : "cursor-grab transition-transform duration-200") : "cursor-default transition-transform duration-200")} />
            {navigation && <><button type="button" onClick={previousImage} aria-label="Image précédente" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white shadow-lg transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6"><ChevronLeft className="size-5" /></button><button type="button" onClick={nextImage} aria-label="Image suivante" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/60 text-white shadow-lg transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6"><ChevronRight className="size-5" /></button></>}
            {zoom > 1 && <p className="pointer-events-none absolute bottom-17 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">Glissez l’image pour l’explorer</p>}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-white/15 bg-black/65 p-1 shadow-xl backdrop-blur-sm"><button type="button" onClick={zoomOut} disabled={zoom <= 0.5} aria-label="Dézoomer l’image" className="grid size-10 place-items-center rounded-lg text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"><ZoomOut className="size-4" /></button><span aria-live="polite" className="min-w-12 text-center text-xs font-extrabold tabular-nums">{Math.round(zoom * 100)} %</span><button type="button" onClick={zoomIn} disabled={zoom >= 3} aria-label="Zoomer l’image" className="grid size-10 place-items-center rounded-lg text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"><ZoomIn className="size-4" /></button><button type="button" onClick={resetImageTransform} disabled={zoom === 1 && pan.x === 0 && pan.y === 0} aria-label="Réinitialiser le zoom" className="rounded-lg px-2.5 text-xs font-extrabold text-white transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40">100 %</button></div>
          </div>
          {navigation && <div className="flex shrink-0 justify-center gap-2 overflow-x-auto border-t border-white/10 bg-black/70 px-4 py-2.5">{uniqueImages.map((image, index) => <button type="button" key={image} onClick={() => { setActiveIndex(index); resetImageTransform(); }} aria-label={`Afficher l’image ${index + 1} en plein écran`} aria-pressed={index === activeIndex} className={cn("size-11 shrink-0 overflow-hidden rounded-lg border-2 transition-colors", index === activeIndex ? "border-primary shadow-[0_0_0_1px_rgba(255,255,255,.2)]" : "border-white/25 opacity-70 hover:opacity-100")}><img src={image} alt="" loading="lazy" decoding="async" className="size-full object-cover" /></button>)}</div>}
        </div>
      </DialogContent>
    </Dialog>
  </div>;
}


export function safeOwnerName(name: string | null | undefined) {
  return typeof name === "string" && name.trim() ? name.trim() : "Profil Serasera";
}

export function NetworkPostSkeleton() {
  return <div className="rounded-[24px] border border-border/80 bg-card p-5"><div className="flex gap-3"><Skeleton className="size-11 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-32" /><Skeleton className="h-3 w-44" /></div></div><Skeleton className="mt-5 h-5 w-3/4" /><Skeleton className="mt-3 h-4 w-full" /><Skeleton className="mt-2 h-4 w-5/6" /><Skeleton className="mt-5 h-9 w-full" /></div>;
}

export function EmptyState({ icon: Icon = BriefcaseBusiness, title, description, action }: { icon?: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-[26px] border border-dashed border-primary/25 bg-primary/[0.035] px-6 py-12 text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="size-6" /></div>
      <h2 className="mt-4 font-display text-xl font-extrabold tracking-[-0.04em]">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function AuthPrompt({ title = "Connectez-vous pour continuer", description = "Identifiez-vous pour créer votre profil et interagir avec les opportunités." }: { title?: string; description?: string }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthDialogMode>("login");
  const openAuth = (mode: AuthDialogMode) => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return <>
    {/* Invitation à se connecter : bandeau de marque et carte d’accès qui le chevauche (comme l’accueil). */}
    <section data-testid="auth-prompt" className="overflow-hidden rounded-[20px] border border-border bg-card">
      <HeroBand eyebrow="Réseau Serasera">
        <h2 className="mt-1 max-w-[24ch] font-display text-[22px] font-extrabold leading-tight tracking-[-.035em] sm:text-[28px]"><AccentTitle text={title} /></h2>
        <p className="mt-1.5 max-w-lg text-sm leading-6 text-white/80">{description}</p>
      </HeroBand>
      <HeroOverlap cardClassName="space-y-3 p-3 sm:p-4">
        <div className="grid gap-2 sm:grid-cols-2"><Button type="button" variant="outline" className="h-11 rounded-xl font-bold" onClick={() => openAuth("register")}><UserPlus className="size-4" />Créer un compte</Button><Button type="button" className="h-11 rounded-xl font-bold" onClick={() => openAuth("login")}><CircleUserRound className="size-4" />Se connecter</Button></div>
        <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-muted-foreground"><ShieldCheck className="size-3.5 text-primary" />Gratuit · Candidats et recruteurs · Google ou e-mail</p>
      </HeroOverlap>
    </section>
    <AuthDialog open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
  </>;
}

export function InfoPill({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground"><Icon className="size-3.5 text-primary" />{children}</span>;
}

export function MetricCard({ icon: Icon, value, label, hint }: { icon: LucideIcon; value: string | number; label: string; hint?: string }) {
  return <div className="rounded-[22px] border border-border/80 bg-card p-4 shadow-[0_10px_28px_-26px_rgb(15_23_42_/_0.7)] sm:p-5"><div className="flex items-start justify-between"><div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></div>{hint && <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400"><Sparkles className="size-3" />{hint}</span>}</div><p className="mt-5 font-display text-2xl font-extrabold tracking-[-0.05em]">{value}</p><p className="mt-1 text-xs font-semibold text-muted-foreground">{label}</p></div>;
}

export function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = { sent: "Envoyée", reviewed: "Consultée", interview: "Entretien", rejected: "Non retenue", accepted: "Acceptée", active: "Active", draft: "Brouillon", closed: "Clôturée" };
  const colors: Record<string, string> = { sent: "bg-sky-500/10 text-sky-700 dark:text-sky-300", reviewed: "bg-amber-500/10 text-amber-700 dark:text-amber-300", interview: "bg-violet-500/10 text-violet-700 dark:text-violet-300", accepted: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", rejected: "bg-rose-500/10 text-rose-700 dark:text-rose-300", active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", draft: "bg-secondary text-muted-foreground", closed: "bg-rose-500/10 text-rose-700 dark:text-rose-300" };
  return <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.08em]", colors[status] || "bg-secondary text-muted-foreground")}>{labels[status] || status}</span>;
}

/** Affichage d'un montant (salaire, prix, tarif) : italique et chiffres alignés. */
export function Amount({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("amount", className)}>{children}</span>;
}

export function formatSalary(min: number | null, max: number | null, currency = "EUR") {
  if (!min && !max) return null;
  // Séparateur de milliers : espace insécable normale (l’espace fine de fr-FR est trop étroite avec la police des chiffres).
  const amount = (value: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value).replace(/\u202f/g, "\u00a0");
  if (min && max) return `${amount(min)}–${amount(max)} ${currency}`;
  return `${amount(min || max || 0)} ${currency}`;
}


/** Date courte des cartes de liste : « 22 oct. » (année ajoutée si elle diffère). */
export function formatShortDate(date: Date | string) {
  const value = new Date(date);
  const sameYear = value.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat("fr-FR", sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }).format(value);
}

export function formatDeadline(date: Date | string) {
  const value = new Date(date);
  const datePart = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(value);
  if (value.getHours() === 0 && value.getMinutes() === 0) return datePart;
  const timePart = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(value);
  return `${datePart} ${timePart}`;
}

export function LinkifiedText({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi).map((part, index) => {
    if (!/^(?:https?:\/\/|www\.)[^\s<]+$/i.test(part)) return <React.Fragment key={index}>{part}</React.Fragment>;
    const trailingPunctuation = part.match(/[.,;:!?]+$/)?.[0] || "";
    const url = trailingPunctuation ? part.slice(0, -trailingPunctuation.length) : part;
    return <React.Fragment key={`${part}-${index}`}><a href={url.startsWith("www.") ? `https://${url}` : url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline decoration-primary/35 underline-offset-2 transition-colors hover:text-primary/75">{url}</a>{trailingPunctuation}</React.Fragment>;
  })}</>;
}

// Rendu inline : **gras** puis liens.
function renderInlineFormatted(text: string, keyBase: string) {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((segment, index) => {
    const bold = segment.match(/^\*\*([^*\n]+)\*\*$/);
    if (bold) return <strong key={`${keyBase}-b${index}`} className="font-bold text-foreground">{bold[1]}</strong>;
    return <React.Fragment key={`${keyBase}-${index}`}><LinkifiedText text={segment} /></React.Fragment>;
  });
}

/**
 * Rend un texte au format « Markdown léger » saisi dans les champs Rôle & mission
 * et Profil exigé : listes à puces (- / *), listes numérotées (1.), cases à
 * cocher (- [ ] / - [x]), titres (#) et **gras**.
 * Si aucun format n'est présent : une seule ligne → paragraphe ; plusieurs lignes
 * (retours à la ligne détectés) → liste à puces automatique, une puce par ligne.
 */
export function FormattedText({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const isBlockStart = (value: string) => /^(?:[-*•]\s+\[[ xX]\]\s+|[-*•]\s+|\d+[.)]\s+|#{1,3}\s+)/.test(value);
  const hasExplicitFormat = lines.some(line => isBlockStart(line.trim()));
  if (!hasExplicitFormat) {
    const entries = lines.map(line => line.trim()).filter(Boolean);
    if (entries.length === 0) return null;
    if (entries.length === 1) return <p className={cn("whitespace-pre-line text-sm leading-6", className)}>{renderInlineFormatted(entries[0], "plain")}</p>;
    return <ul className={cn("list-disc space-y-1 pl-5 marker:text-primary", className)}>{entries.map((entry, index) => <li key={index} className="text-sm leading-6">{renderInlineFormatted(entry, `auto-${index}`)}</li>)}</ul>;
  }
  const blocks: React.ReactNode[] = [];
  let cursor = 0;
  let blockKey = 0;
  while (cursor < lines.length) {
    const trimmed = lines[cursor].trim();
    if (!trimmed) { cursor += 1; continue; }
    const check = trimmed.match(/^[-*•]\s+\[([ xX])\]\s+(.*)$/);
    if (check) {
      const items: { done: boolean; value: string }[] = [];
      while (cursor < lines.length) {
        const match = lines[cursor].trim().match(/^[-*•]\s+\[([ xX])\]\s+(.*)$/);
        if (!match) break;
        items.push({ done: match[1].toLowerCase() === "x", value: match[2] });
        cursor += 1;
      }
      blocks.push(<ul key={`fmt-${blockKey++}`} className="space-y-1.5">{items.map((item, index) => <li key={index} className="flex items-start gap-2">
        <span aria-hidden="true" className={cn("mt-1 grid size-[15px] shrink-0 place-items-center rounded-[4px] border text-[10px] font-black leading-none", item.done ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{item.done ? "✓" : ""}</span>
        <span className={cn("text-sm leading-6", item.done && "text-muted-foreground line-through")}>{renderInlineFormatted(item.value, `chk-${blockKey}-${index}`)}</span>
      </li>)}</ul>);
      continue;
    }
    const bullet = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      const items: string[] = [];
      while (cursor < lines.length) {
        const value = lines[cursor].trim();
        const match = value.match(/^[-*•]\s+(.*)$/);
        if (!match || /^[-*•]\s+\[[ xX]\]/.test(value)) break;
        items.push(match[1]);
        cursor += 1;
      }
      blocks.push(<ul key={`fmt-${blockKey++}`} className="list-disc space-y-1 pl-5 marker:text-primary">{items.map((value, index) => <li key={index} className="text-sm leading-6">{renderInlineFormatted(value, `ul-${blockKey}-${index}`)}</li>)}</ul>);
      continue;
    }
    const ordered = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (ordered) {
      const items: string[] = [];
      while (cursor < lines.length) {
        const match = lines[cursor].trim().match(/^\d+[.)]\s+(.*)$/);
        if (!match) break;
        items.push(match[1]);
        cursor += 1;
      }
      blocks.push(<ol key={`fmt-${blockKey++}`} className="list-decimal space-y-1 pl-5 marker:font-bold marker:text-primary">{items.map((value, index) => <li key={index} className="text-sm leading-6">{renderInlineFormatted(value, `ol-${blockKey}-${index}`)}</li>)}</ol>);
      continue;
    }
    const heading = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (heading) {
      blocks.push(<p key={`fmt-${blockKey++}`} className="text-sm font-extrabold text-foreground">{renderInlineFormatted(heading[1], `hd-${blockKey}`)}</p>);
      cursor += 1;
      continue;
    }
    const paragraph: string[] = [];
    while (cursor < lines.length) {
      const raw = lines[cursor];
      if (!raw.trim() || isBlockStart(raw.trim())) break;
      paragraph.push(raw);
      cursor += 1;
    }
    blocks.push(<p key={`fmt-${blockKey++}`} className="whitespace-pre-line text-sm leading-6">{renderInlineFormatted(paragraph.join("\n"), `pg-${blockKey}`)}</p>);
  }
  if (!blocks.length) return null;
  return <div className={cn("space-y-2", className)}>{blocks}</div>;
}

export function contractLabel(value: NonNullable<JobListing["contractType"]>) {
  return ({ cdi: "CDI", cdd: "CDD", freelance: "Freelance", stage: "Stage", alternance: "Alternance" })[value];
}

function postActionLabel(postType: PostType) {
  return ({ job: "Postuler", internship: "Postuler", event: "S’inscrire", training: "Voir la formation", service: "Voir le service", other: "Voir le détail" })[postType];
}

function servicePriceUnitLabel(value: NetworkPost["priceUnit"]) {
  return ({ fixed: "Forfait", from: "À partir de", hour: "Par heure", day: "Par jour", month: "Par mois", quote: "Sur devis" })[value || "quote"];
}

export function workModeLabel(value: JobListing["workMode"]) {
  return ({ remote: "à distance", hybrid: "hybride", onsite: "sur site" })[value];
}

// Icône du mode de travail — « Sur site » n'utilise pas l'épingle de localisation.
export function workModeIcon(value: JobListing["workMode"]): LucideIcon {
  return ({ remote: Wifi, hybrid: Blend, onsite: Building2 })[value];
}

export const sectionIcons = { FileText, CheckCircle2, Building2, UsersRound };
