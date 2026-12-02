import { AccentTitle } from "@/components/HeroBand";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLiveNetwork } from "@/hooks/useLiveNetwork";
import { formatRelativeDate } from "@/lib/relative-date";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Bell, BellOff, BriefcaseBusiness, CalendarCheck, CheckCheck, CheckCircle2, ChevronRight, HandCoins, Heart, MessageCircle, Send, Share2, ShieldCheck, Star, Target, UserPlus, UsersRound, Wallet, type LucideIcon } from "lucide-react";
import React, { useState } from "react";

type ListedNotification = any;

type NotificationItem = { id: number; type: string; title: string; body: string | null; href: string | null; readAt: Date | string | null; seenAt: Date | string | null; createdAt: Date | string };

/** Icône et teinte de chaque type de notification (repère visuel avant même de lire). */
const NOTIFICATION_STYLES: Record<string, { icon: LucideIcon; tone: string }> = {
  post_liked: { icon: Heart, tone: "bg-rose-500/12 text-rose-600 dark:text-rose-400" },
  post_commented: { icon: MessageCircle, tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400" },
  post_shared: { icon: Share2, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  profile_followed: { icon: UserPlus, tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400" },
  profile_review: { icon: Star, tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  application_received: { icon: BriefcaseBusiness, tone: "bg-primary/12 text-primary" },
  application_sent: { icon: Send, tone: "bg-primary/12 text-primary" },
  application_status_updated: { icon: CheckCircle2, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  badge_request_received: { icon: ShieldCheck, tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  badge_request_approved: { icon: ShieldCheck, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  badge_request_rejected: { icon: ShieldCheck, tone: "bg-destructive/10 text-destructive" },
  group_added: { icon: UsersRound, tone: "bg-primary/12 text-primary" },
  poll_created: { icon: CalendarCheck, tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400" },
  poll_closed: { icon: CalendarCheck, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  delphi_round: { icon: Target, tone: "bg-violet-500/12 text-violet-600 dark:text-violet-400" },
  expense_account: { icon: Wallet, tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  expense_settlement: { icon: HandCoins, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  wallet_credit: { icon: Wallet, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  wallet_withdrawal_requested: { icon: Wallet, tone: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  wallet_withdrawal_paid: { icon: Wallet, tone: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" },
  wallet_withdrawal_rejected: { icon: Wallet, tone: "bg-destructive/10 text-destructive" },
};
const notificationStyle = (type: string) => NOTIFICATION_STYLES[type] ?? (type.includes("verif") ? { icon: ShieldCheck, tone: "bg-sky-500/12 text-sky-600 dark:text-sky-400" } : { icon: Bell, tone: "bg-primary/12 text-primary" });

/** Regroupement par période : Aujourd’hui, Hier, Cette semaine, Plus ancien. */
function notificationPeriod(value: Date | string) {
  const date = new Date(value);
  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((startOfToday.getTime() - new Date(date).setHours(0, 0, 0, 0)) / 86_400_000);
  if (diffDays <= 0) return "Aujourd’hui";
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return "Cette semaine";
  return "Plus ancien";
}

function NotificationsPanel({ notifications, loading, unreadCount, markingAll, onMarkAll, onOpen }: { notifications: NotificationItem[]; loading: boolean; unreadCount: number; markingAll: boolean; onMarkAll: () => void; onOpen: (notification: NotificationItem) => void }) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const visible = filter === "unread" ? notifications.filter(notification => !notification.readAt) : notifications;
  const groups = visible.reduce<{ label: string; items: NotificationItem[] }[]>((acc, notification) => {
    const label = notificationPeriod(notification.createdAt);
    const group = acc.find(item => item.label === label);
    if (group) group.items.push(notification); else acc.push({ label, items: [notification] });
    return acc;
  }, []);
  const tab = (id: "all" | "unread", label: string, count?: number) => <button type="button" role="tab" aria-selected={filter === id} onClick={() => setFilter(id)} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", filter === id ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}>{label}{count ? <span className={cn("rounded-full px-1.5 text-[10px] tabular-nums", filter === id ? "bg-background/20" : "bg-primary/10 text-primary")}>{count}</span> : null}</button>;
  return <SheetContent side="right" className="flex w-[min(94vw,420px)] flex-col gap-0 overflow-hidden border-border bg-background p-0">
    <SheetHeader className="shrink-0 space-y-0 border-b border-border px-5 pb-3 pt-5 text-left">
      <div className="flex items-center gap-3 pr-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Bell className="size-5" /></span>
        <div className="min-w-0">
          <SheetTitle className="font-display text-lg font-extrabold tracking-[-.02em]"><AccentTitle text="Vos notifications" /></SheetTitle>
          <SheetDescription className="text-xs">{unreadCount ? `${unreadCount} nouvelle${unreadCount > 1 ? "s" : ""} activité${unreadCount > 1 ? "s" : ""} à consulter.` : "Vous êtes à jour."}</SheetDescription>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <div role="tablist" aria-label="Filtrer les notifications" className="flex items-center gap-1">{tab("all", "Toutes")}{tab("unread", "Non lues", unreadCount)}</div>
        {unreadCount > 0 && <button type="button" onClick={onMarkAll} disabled={markingAll} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/10 disabled:opacity-60"><CheckCheck className="size-3.5" />Tout lire</button>}
      </div>
    </SheetHeader>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
      {loading ? <div className="space-y-2 p-1">{[0, 1, 2].map(index => <div key={index} className="flex gap-3 rounded-xl p-3"><Skeleton className="size-10 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-2/3 rounded-full" /><Skeleton className="h-3 w-full rounded-full" /></div></div>)}</div>
        : groups.length ? groups.map(group => <section key={group.label} aria-label={group.label} className="mb-2">
          <p className="px-2 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-[.1em] text-muted-foreground">{group.label}</p>
          <ul className="space-y-1">{group.items.map(notification => {
            const { icon: Icon, tone } = notificationStyle(notification.type);
            const unread = !notification.readAt;
            return <li key={notification.id}><button type="button" onClick={() => onOpen(notification)} className={cn("group relative flex w-full items-start gap-3 rounded-xl p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", unread ? "bg-primary/[.06] hover:bg-primary/[.1]" : "hover:bg-secondary/70")}>
              <span className={cn("relative grid size-10 shrink-0 place-items-center rounded-full", tone)}><Icon className="size-[18px]" />{unread && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-primary ring-2 ring-background" />}</span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm leading-5 text-foreground", unread ? "font-bold" : "font-semibold")}>{notification.title}</span>
                {notification.body && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-5 text-muted-foreground">{notification.body}</span>}
                <span className="mt-1 block text-[11px] font-medium text-muted-foreground">{formatRelativeDate(notification.createdAt)}{unread && <span className="sr-only"> · non lue</span>}</span>
              </span>
              {notification.href && <ChevronRight className="mt-2.5 size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />}
            </button></li>;
          })}</ul>
        </section>)
          : <div className="flex flex-col items-center px-6 py-14 text-center"><span className="grid size-14 place-items-center rounded-full bg-secondary text-muted-foreground"><BellOff className="size-6" /></span><p className="mt-4 text-sm font-bold text-foreground">{filter === "unread" ? "Aucune notification non lue" : "Aucune notification"}</p><p className="mt-1 max-w-[16rem] text-sm leading-5 text-muted-foreground">{filter === "unread" ? "Vous avez tout consulté." : "Les J’aime, commentaires, abonnements, avis et candidatures apparaîtront ici."}</p></div>}
    </div>
  </SheetContent>;
}

/**
 * Cloche de l’en-tête et panneau des notifications du membre connecté. Une notification est
 * « vue » dès l’ouverture du panneau (la cloche ne la compte plus) et « lue » quand on la clique
 * (elle perd sa mise en avant). L’écran change aussitôt, puis la liste est relue au serveur.
 */
export function NotificationBell({ onNavigate, buttonClassName }: { onNavigate: (href: string) => void; buttonClassName: string }) {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const notifications = trpc.notifications.list.useQuery(undefined, { enabled: isAuthenticated });
  const refreshNotifications = React.useCallback(() => {
    if (isAuthenticated) void utils.notifications.list.invalidate();
  }, [isAuthenticated, utils.notifications.list]);
  useLiveNetwork(refreshNotifications);
  /** Mise à jour immédiate de la liste affichée, sans attendre le serveur. */
  const patchList = async (patch: (item: ListedNotification, stamp: Date) => ListedNotification) => {
    await utils.notifications.list.cancel();
    const stamp = new Date();
    utils.notifications.list.setData(undefined, current => current?.map(item => patch(item, stamp)));
  };
  const markRead = trpc.notifications.markRead.useMutation({
    onMutate: ({ notificationId }) => patchList((item, stamp) => item.id === notificationId ? { ...item, readAt: item.readAt ?? stamp, seenAt: item.seenAt ?? stamp } : item),
    onSettled: refreshNotifications,
  });
  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onMutate: () => patchList((item, stamp) => ({ ...item, readAt: item.readAt ?? stamp, seenAt: item.seenAt ?? stamp })),
    onSettled: refreshNotifications,
  });
  const markSeen = trpc.notifications.markSeen.useMutation({
    onMutate: () => patchList((item, stamp) => ({ ...item, seenAt: item.seenAt ?? stamp })),
    onSettled: refreshNotifications,
  });
  const items = notifications.data ?? [];
  const unread = items.filter(notification => !notification.readAt);
  const unseen = unread.filter(notification => !notification.seenAt);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const toggle = (open: boolean) => {
    setNotificationsOpen(open);
    if (open && unseen.length) markSeen.mutate();
  };
  return <Sheet open={notificationsOpen} onOpenChange={toggle}>
    <SheetTrigger asChild>
      <button type="button" aria-label={`Notifications${unseen.length ? `, ${unseen.length} nouvelle${unseen.length > 1 ? "s" : ""}` : ""}`} className={cn("relative", buttonClassName)}>
        <Bell className="size-[18px]" />
        {unseen.length > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold leading-4 text-primary-foreground">{unseen.length > 9 ? "9+" : unseen.length}</span>}
      </button>
    </SheetTrigger>
    <NotificationsPanel
      notifications={items}
      loading={notifications.isLoading}
      unreadCount={unread.length}
      markingAll={markAllRead.isPending}
      onMarkAll={() => markAllRead.mutate()}
      onOpen={notification => {
        if (!notification.readAt) markRead.mutate({ notificationId: notification.id });
        if (notification.href) { setNotificationsOpen(false); onNavigate(notification.href); }
      }}
    />
  </Sheet>;
}
