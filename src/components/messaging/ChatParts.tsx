import { AccentTitle } from "@/components/HeroBand";
import { useAuth } from "@/_core/hooks/useAuth";
import { MESSAGE_PAGE_SIZE, useMessaging } from "@/components/messaging/MessagingProvider";
import { LinkifiedText, ProfileBadge } from "@/components/serasera";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { mediaUrl } from "@/lib/media";
import {
  dayLabel, initialsOf, listTime, messageTime, previewText, readFileAsDataUrl, sameDay,
  type ChatMessage, type ConversationDetail, type ConversationItem, type Person,
} from "@/lib/messaging-client";
import { currentPushSubscription, pushSupported, subscribePush, unsubscribePush } from "@/lib/push";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import {
  ATTACHMENT_ACCEPT, ATTACHMENT_MAX_BYTES, ATTACHMENT_TYPES, CHANNEL_DESCRIPTION_MAX, CHANNEL_TITLE_MAX, formatFileSize, isImageAttachment,
  MESSAGE_EDIT_WINDOW_MS, MESSAGE_MAX_LENGTH, MESSAGE_REACTIONS,
} from "@shared/messaging";
import { POST_TYPE_LABELS, type PostType } from "@shared/post-types";
import {
  AlertCircle, ArrowDown, ArrowLeft, BadgeCheck, Bell, BellOff, BriefcaseBusiness, Check, CheckCheck, ChevronDown, Clock3, Copy, Download, FileText, Hash, Info, Loader2,
  LogOut, Mail, Maximize2, Megaphone, MessageCirclePlus, MessagesSquare, Paperclip, Pencil, Reply, Search, SendHorizontal, ShieldCheck, Smartphone, Smile, SmilePlus,
  Trash2, UserPlus, UserRound, UsersRound, X, Store,
} from "lucide-react";
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";

/**
 * Pièces de la messagerie (page `/message` et fenêtre d’aperçu de la bulle) : avatars, liste des
 * discussions et recherche, fil de messages façon WhatsApp aux couleurs de l’application (réponses
 * citées, réactions, modification, publications partagées), saisie avec pièce jointe et émojis,
 * sélection de membres, création de canal, informations du canal et réglages de notification.
 */

const SENDER_COLORS = ["#2563EB", "#9333EA", "#DB2777", "#EA580C", "#0D9488", "#16A34A", "#CA8A04", "#0891B2", "#DC2626", "#4F46E5"];
const senderColor = (userId: number) => SENDER_COLORS[userId % SENDER_COLORS.length];
const EMOJIS = ["😀", "😂", "😊", "😍", "🙏", "👍", "👏", "🙌", "🎉", "🔥", "💯", "✅", "👌", "🤝", "💼", "📌", "📎", "📅", "⏰", "📍", "💡", "🚀", "⭐", "❤️", "😅", "🤔", "😮", "😢", "😎", "👋", "🙂", "😉"];

// ---------------------------------------------------------------------------
// Avatars et noms (avec le badge du profil : vérifié, doré ou recommandé)
// ---------------------------------------------------------------------------

export function ChatAvatar({ kind, name, photoUrl, color, online, size = 48, className }: {
  kind: "direct" | "channel" | "official" | "person";
  name: string;
  photoUrl?: string | null;
  color?: string | null;
  online?: boolean;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  const inner = kind === "official"
    ? <span className="grid size-full place-items-center rounded-full bg-white ring-1 ring-primary/20"><img src="/logo-mark.png" alt="" className="size-[62%] object-contain" /></span>
    : kind === "channel"
      ? <span className="grid size-full place-items-center rounded-full text-white" style={{ background: color || "var(--primary)" }}><Hash style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={2.6} /></span>
      : photoUrl
        ? <img src={mediaUrl(photoUrl)} alt="" loading="lazy" className="size-full rounded-full object-cover" />
        : <span className="grid size-full place-items-center rounded-full font-extrabold text-white" style={{ background: SENDER_COLORS[name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % SENDER_COLORS.length], fontSize: size * 0.36 }}>{initialsOf(name)}</span>;
  return <span aria-hidden="true" className={cn("relative inline-block shrink-0", className)} style={style}>
    {inner}
    {online && <span className="absolute bottom-0 right-0 rounded-full border-2 border-card bg-emerald-500" style={{ width: Math.max(10, size * 0.26), height: Math.max(10, size * 0.26) }} />}
  </span>;
}

/** Nom d’un membre suivi de son badge (bleu vérifié, doré vérifié + recommandé, ou étoile recommandé). */
export function PersonName({ person, className, nameClassName, size = "sm" }: { person: { userId: number; name: string; verified: boolean } | null | undefined; className?: string; nameClassName?: string; size?: "sm" | "xs" }) {
  if (!person) return null;
  return <span className={cn("inline-flex min-w-0 max-w-full items-center gap-1", className)}>
    <span className={cn("truncate", nameClassName)}>{person.name}</span>
    <ProfileBadge verified={person.verified} userId={person.userId} className={size === "xs" ? "[&_svg]:size-3.5" : "[&_svg]:size-4"} />
  </span>;
}

const conversationAvatar = (conversation: Pick<ConversationItem, "kind" | "title" | "photoUrl" | "avatarColor">, online?: boolean, size?: number) =>
  <ChatAvatar kind={conversation.kind === "direct" ? "direct" : conversation.kind} name={conversation.title} photoUrl={conversation.photoUrl} color={conversation.avatarColor} online={online} size={size} />;

function ConversationTitle({ conversation, className }: { conversation: Pick<ConversationItem, "kind" | "title" | "peer">; className?: string }) {
  if (conversation.peer) return <PersonName person={conversation.peer} nameClassName={className} />;
  return <span className="inline-flex min-w-0 items-center gap-1"><span className={cn("truncate", className)}>{conversation.title}</span>{conversation.kind === "official" && <BadgeCheck aria-label="Canal officiel" className="size-4 shrink-0 text-primary" />}</span>;
}

function TypingDots() {
  return <span className="chat-typing-dots" aria-hidden="true"><span /><span /><span /></span>;
}

function useDebounced<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => { const timer = window.setTimeout(() => setDebounced(value), delay); return () => window.clearTimeout(timer); }, [value, delay]);
  return debounced;
}

/** Extrait surligné autour du terme recherché. */
function Highlight({ text, term }: { text: string; term: string }) {
  const index = text.toLowerCase().indexOf(term.toLowerCase());
  if (!term || index < 0) return <>{text.slice(0, 140)}</>;
  const start = Math.max(0, index - 40);
  return <>{start > 0 && "…"}{text.slice(start, index)}<mark className="rounded bg-amber-200/80 px-0.5 text-foreground dark:bg-amber-400/40">{text.slice(index, index + term.length)}</mark>{text.slice(index + term.length, index + term.length + 90)}</>;
}

// ---------------------------------------------------------------------------
// Liste des discussions (+ recherche dans les messages)
// ---------------------------------------------------------------------------

const FILTERS = [
  { id: "all", label: "Toutes" },
  { id: "unread", label: "Non lues" },
  { id: "channels", label: "Canaux" },
  { id: "serasera", label: "Serasera" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

export function ConversationList({ activeId, onSelect, compact = false, onNew }: {
  activeId: number | null;
  onSelect: (conversationId: number, messageId?: number) => void;
  compact?: boolean;
  onNew?: () => void;
}) {
  const { user } = useAuth();
  const messaging = useMessaging();
  const list = trpc.messages.conversations.useQuery(undefined, { staleTime: 15_000 });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const normalized = query.trim().toLowerCase();
  const searchTerm = useDebounced(query.trim(), 300);
  const found = trpc.messages.search.useQuery({ query: searchTerm }, { enabled: searchTerm.length >= 2, staleTime: 10_000 });
  const items = (list.data ?? []).filter(item => {
    if (filter === "unread" && !item.unreadCount) return false;
    if (filter === "channels" && item.kind !== "channel") return false;
    if (filter === "serasera" && item.kind !== "official") return false;
    return !normalized || item.title.toLowerCase().includes(normalized) || (item.subtitle ?? "").toLowerCase().includes(normalized);
  });
  const messageHits = searchTerm.length >= 2 ? found.data ?? [] : [];

  return <div className="chat-plain flex min-h-0 flex-1 flex-col">
    <div className={cn("space-y-2.5", compact ? "px-3 pb-2 pt-1" : "px-4 pb-3")}>
      <label className="relative block">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Rechercher une discussion ou un message" aria-label="Rechercher une discussion ou un message" className="h-10 w-full rounded-full border border-transparent bg-secondary/80 pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/40 focus:bg-card focus:ring-2 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden" />
      </label>
      <div role="tablist" aria-label="Filtrer les discussions" className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {FILTERS.map(entry => {
          const count = entry.id === "unread" ? (list.data ?? []).filter(item => item.unreadCount).length : 0;
          return <button key={entry.id} type="button" role="tab" aria-selected={filter === entry.id} onClick={() => setFilter(entry.id)} className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors", filter === entry.id ? "bg-primary/12 text-primary ring-1 ring-primary/25" : "bg-secondary/70 text-muted-foreground hover:text-foreground")}>
            {entry.id === "serasera" && <Megaphone className="size-3.5" />}{entry.label}{count > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground tabular-nums">{count}</span>}
          </button>;
        })}
      </div>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {list.isLoading ? <div className="space-y-1 px-3">{[0, 1, 2, 3, 4].map(index => <div key={index} className="flex items-center gap-3 rounded-2xl p-2.5"><span className="size-12 animate-pulse rounded-full bg-secondary" /><span className="flex-1 space-y-2"><span className="block h-3 w-1/2 animate-pulse rounded bg-secondary" /><span className="block h-3 w-3/4 animate-pulse rounded bg-secondary" /></span></div>)}</div>
        : items.length === 0 && !messageHits.length ? <div className="px-6 py-12 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary"><MessagesSquare className="size-6" /></span>
          <p className="mt-3 text-sm font-bold text-foreground">{normalized || filter !== "all" ? "Aucun résultat" : "Aucune discussion pour le moment"}</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{normalized ? found.isFetching ? "Recherche dans vos messages…" : "Essayez un autre mot." : "Écrivez à un recruteur ou à un candidat, ou créez un canal pour votre équipe."}</p>
          {onNew && !normalized && <Button type="button" size="sm" onClick={onNew} className="mt-4 rounded-full"><MessageCirclePlus className="mr-1.5 size-4" />Nouvelle discussion</Button>}
        </div>
          : <>
            {normalized && items.length > 0 && <p className="px-5 pb-1 text-[11px] font-extrabold uppercase tracking-[.1em] text-muted-foreground">Discussions</p>}
            <ul className={cn("pb-2", compact ? "px-1.5" : "px-2")}>
              {items.map(item => {
                const typing = messaging.typingIn(item.id);
                const online = item.peer ? messaging.isOnline(item.peer.userId, item.online) : false;
                const mine = item.lastMessage?.senderUserId === user?.id;
                const prefix = item.lastMessage && item.lastMessage.kind !== "system" ? mine ? "Vous : " : item.kind !== "direct" && item.lastMessage.senderName ? `${item.lastMessage.senderName.split(/\s+/)[0]} : ` : "" : "";
                return <li key={item.id}>
                  <button type="button" data-testid={`conversation-item-${item.id}`} onClick={() => onSelect(item.id)} aria-current={activeId === item.id ? "true" : undefined}
                    className={cn("group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors", activeId === item.id ? "bg-primary/10" : "hover:bg-secondary/70")}>
                    {conversationAvatar(item, online, compact ? 44 : 50)}
                    <span className="min-w-0 flex-1 border-b border-border/50 pb-2.5 group-last:border-0">
                      <span className="flex items-center gap-2">
                        <span className="flex min-w-0 flex-1 items-center gap-1 text-[15px] font-bold text-foreground"><ConversationTitle conversation={item} />{item.muted && <BellOff aria-label="En sourdine" className="size-3.5 shrink-0 text-muted-foreground" />}</span>
                        {item.lastMessage && <span className={cn("shrink-0 text-[11px] font-semibold capitalize", item.unreadCount && !item.muted ? "text-primary" : "text-muted-foreground")}>{listTime(item.lastMessage.createdAt)}</span>}
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cn("flex min-w-0 flex-1 items-center gap-1 truncate text-[13px]", typing.length ? "font-semibold text-primary" : item.unreadCount ? "font-semibold text-foreground" : "text-muted-foreground")}>
                          {typing.length ? <>{item.kind === "direct" ? "écrit" : `${typing[0].name.split(/\s+/)[0]} écrit`} <TypingDots /></>
                            : <>{mine && item.lastMessage?.kind !== "system" && <CheckCheck aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}<span className="truncate">{prefix}{previewText(item.lastMessage)}</span></>}
                        </span>
                        {item.unreadCount > 0 && <span aria-label={`${item.unreadCount} message${item.unreadCount > 1 ? "s" : ""} non lu${item.unreadCount > 1 ? "s" : ""}`} className={cn("grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-extrabold tabular-nums", item.muted ? "bg-muted-foreground/40 text-white" : "bg-primary text-primary-foreground")}>{item.unreadCount > 99 ? "99+" : item.unreadCount}</span>}
                      </span>
                    </span>
                  </button>
                </li>;
              })}
            </ul>
            {messageHits.length > 0 && <>
              <p className="px-5 pb-1 pt-2 text-[11px] font-extrabold uppercase tracking-[.1em] text-muted-foreground">Messages</p>
              <ul data-testid="message-search-results" className={cn("pb-3", compact ? "px-1.5" : "px-2")}>
                {messageHits.map(hit => <li key={hit.messageId}>
                  <button type="button" onClick={() => onSelect(hit.conversationId, hit.messageId)} className="flex w-full items-start gap-3 rounded-2xl px-2.5 py-2 text-left hover:bg-secondary/70">
                    {conversationAvatar({ kind: hit.conversation.kind, title: hit.conversation.title, photoUrl: hit.conversation.photoUrl, avatarColor: hit.conversation.avatarColor }, false, 40)}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-sm font-bold">{hit.conversation.title}</span><span className="shrink-0 text-[11px] text-muted-foreground">{listTime(hit.createdAt)}</span></span>
                      <span className="line-clamp-2 text-[13px] text-muted-foreground">{hit.sender && <span className="font-semibold text-foreground">{hit.sender.userId === user?.id ? "Vous" : hit.sender.name.split(/\s+/)[0]} : </span>}<Highlight text={hit.body} term={searchTerm} /></span>
                    </span>
                  </button>
                </li>)}
              </ul>
            </>}
          </>}
    </div>
  </div>;
}

// ---------------------------------------------------------------------------
// Fil de discussion
// ---------------------------------------------------------------------------

type Quote = { id: number; senderName: string; body: string; mine: boolean };
type Pending = { tempId: string; body: string; quote: Quote | null; file: { name: string; mime: string; size: number; previewUrl: string | null } | null; dataUrl?: string; status: "sending" | "failed"; createdAt: Date };

function statusLine(detail: ConversationDetail | undefined, typing: { name: string }[], online: boolean) {
  if (!detail) return "";
  if (typing.length) return detail.kind === "direct" ? "écrit…" : `${typing.map(item => item.name.split(/\s+/)[0]).slice(0, 2).join(", ")} ${typing.length > 1 ? "écrivent" : "écrit"}…`;
  if (detail.kind === "official") return `Canal officiel Serasera · ${detail.memberCount} membres`;
  if (detail.kind === "channel") return `${detail.memberCount} membre${detail.memberCount > 1 ? "s" : ""}${detail.adminsOnly ? " · annonces" : ""}`;
  return online ? "en ligne" : detail.peer?.subtitle || "Membre Serasera";
}

const quoteOf = (message: ChatMessage, myId: number | undefined): Quote => ({
  id: message.id,
  senderName: message.sender?.userId === myId ? "Vous" : message.sender?.name ?? "Serasera",
  body: previewText({ ...message, body: message.body || (message.sharedPost ? `🔗 ${message.sharedPost.title}` : ""), attachmentName: message.attachment?.name }),
  mine: message.sender?.userId === myId,
});

export function ChatView({ conversationId, variant = "full", onBack, onToggleInfo, onOpenFull, onClose, infoOpen = false, focusMessageId = null }: {
  conversationId: number;
  variant?: "full" | "compact";
  onBack?: () => void;
  onClose?: () => void;
  onToggleInfo?: () => void;
  onOpenFull?: () => void;
  infoOpen?: boolean;
  /** Message à afficher en priorité (résultat de recherche). */
  focusMessageId?: number | null;
}) {
  const { user } = useAuth();
  const messaging = useMessaging();
  const utils = trpc.useUtils();
  const detail = trpc.messages.conversation.useQuery({ conversationId }, { staleTime: 10_000 });
  const history = trpc.messages.messages.useInfiniteQuery({ conversationId, limit: MESSAGE_PAGE_SIZE }, {
    getNextPageParam: last => last.hasMore ? last.messages[0]?.id : undefined,
    refetchOnWindowFocus: false,
  });
  const markRead = trpc.messages.markRead.useMutation();
  const send = trpc.messages.send.useMutation();
  const edit = trpc.messages.edit.useMutation({ onError: error => toast.error(error.message) });
  const react = trpc.messages.react.useMutation({ onError: error => toast.error(error.message) });
  const remove = trpc.messages.deleteMessage.useMutation({ onError: error => toast.error(error.message) });
  const [pending, setPending] = useState<Pending[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newBelow, setNewBelow] = useState(0);
  const [atBottom, setAtBottom] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [replyTo, setReplyTo] = useState<Quote | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const firstUnreadAt = useRef<Date | null>(null);
  const lastMarked = useRef(0);
  const restore = useRef<{ height: number; top: number } | null>(null);
  const historyRef = useRef(history);
  historyRef.current = history;
  const compact = variant === "compact";

  const messages = useMemo(() => history.data ? [...history.data.pages].reverse().flatMap(page => page.messages) : [], [history.data]);
  const typing = messaging.typingIn(conversationId);
  const data = detail.data;
  const peerOnline = data?.peer ? messaging.isOnline(data.peer.userId, data.peerOnline) : false;
  const peerReadAt = data?.kind === "direct" ? data.members.find(member => member.userId !== user?.id)?.lastReadAt ?? null : null;

  useEffect(() => {
    messaging.setVisibleConversation(conversationId);
    return () => messaging.setVisibleConversation(null);
  }, [conversationId, messaging.setVisibleConversation]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { firstUnreadAt.current = null; lastMarked.current = 0; setPending([]); setNewBelow(0); setReplyTo(null); setEditing(null); setSearchOpen(false); }, [conversationId]);
  useEffect(() => { if (data && firstUnreadAt.current === null) firstUnreadAt.current = new Date(data.lastReadAt); }, [data]);

  const scrollToBottom = useCallback((smooth = false) => {
    const element = scroller.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    setNewBelow(0);
  }, []);

  /** Amène un message à l’écran (en chargeant les plus anciens si besoin) et le met en évidence. */
  const jumpTo = useCallback(async (messageId: number) => {
    for (let attempt = 0; attempt < 25; attempt++) {
      const element = scroller.current?.querySelector<HTMLElement>(`[data-message-id="${messageId}"]`);
      if (element) {
        element.scrollIntoView({ block: "center", behavior: "smooth" });
        setHighlightId(messageId);
        window.setTimeout(() => setHighlightId(current => current === messageId ? null : current), 2400);
        return;
      }
      if (!historyRef.current.hasNextPage) break;
      await historyRef.current.fetchNextPage();
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    toast.info("Ce message n’est plus disponible.");
  }, []);

  const initialised = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (!messages.length || initialised.current === conversationId) return;
    initialised.current = conversationId;
    scrollToBottom();
    if (focusMessageId) requestAnimationFrame(() => void jumpTo(focusMessageId));
  }, [conversationId, focusMessageId, jumpTo, messages.length, scrollToBottom]);
  // Nouveau message ciblé alors que la discussion est déjà affichée (recherche).
  useEffect(() => { if (focusMessageId && initialised.current === conversationId) void jumpTo(focusMessageId); }, [focusMessageId]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && restore.current) {
      element.scrollTop = element.scrollHeight - restore.current.height + restore.current.top;
      restore.current = null;
    }
  }, [history.data?.pages.length]);

  const lastId = messages[messages.length - 1]?.id ?? 0;
  const lastMine = messages[messages.length - 1]?.sender?.userId === user?.id;
  const previousLast = useRef(lastId);
  useEffect(() => {
    if (lastId === previousLast.current) return;
    const grew = lastId > previousLast.current;
    previousLast.current = lastId;
    if (!grew || initialised.current !== conversationId) return;
    if (atBottom || lastMine) requestAnimationFrame(() => scrollToBottom(true));
    else setNewBelow(count => count + 1);
  }, [atBottom, conversationId, lastId, lastMine, scrollToBottom]);

  useEffect(() => {
    const mark = () => {
      if (!lastId || lastId <= lastMarked.current || document.visibilityState !== "visible") return;
      lastMarked.current = lastId;
      markRead.mutate({ conversationId });
    };
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [conversationId, lastId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Coller une image (par ex. une publication partagée « en image ») n’importe où dans la discussion.
  useEffect(() => {
    if (!data?.canPost) return;
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("textarea, input, [contenteditable=true]")) return;
      const file = Array.from(event.clipboardData?.files ?? [])[0];
      if (file) { event.preventDefault(); setDroppedFile(file); }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [data?.canPost]);

  const onScroll = () => {
    const element = scroller.current;
    if (!element) return;
    const bottom = element.scrollHeight - element.scrollTop - element.clientHeight < 120;
    setAtBottom(bottom);
    if (bottom) setNewBelow(0);
    if (element.scrollTop < 120 && history.hasNextPage && !history.isFetchingNextPage) {
      restore.current = { height: element.scrollHeight, top: element.scrollTop };
      void history.fetchNextPage();
    }
  };

  const deliver = async (item: Pending) => {
    setPending(current => current.map(entry => entry.tempId === item.tempId ? { ...entry, status: "sending" } : entry));
    try {
      const message = await send.mutateAsync({ conversationId, body: item.body || undefined, replyToMessageId: item.quote?.id ?? null, attachment: item.file && item.dataUrl ? { name: item.file.name, dataUrl: item.dataUrl } : undefined });
      utils.messages.messages.setInfiniteData({ conversationId, limit: MESSAGE_PAGE_SIZE }, current => {
        if (!current?.pages.length) return current;
        if (current.pages.some(page => page.messages.some(entry => entry.id === message.id))) return current;
        const [first, ...rest] = current.pages;
        return { ...current, pages: [{ ...first, messages: [...first.messages, message] }, ...rest] };
      });
      setPending(current => current.filter(entry => entry.tempId !== item.tempId));
      if (item.file?.previewUrl) URL.revokeObjectURL(item.file.previewUrl);
      void utils.messages.conversations.invalidate();
    } catch (error) {
      setPending(current => current.map(entry => entry.tempId === item.tempId ? { ...entry, status: "failed" } : entry));
      toast.error(error instanceof Error ? error.message : "Le message n’a pas pu être envoyé.");
    }
  };

  const submit = async ({ body, file }: { body: string; file: File | null }) => {
    if (editing) {
      const target = editing;
      setEditing(null);
      if (body !== target.body) edit.mutate({ messageId: target.id, body });
      return;
    }
    let dataUrl: string | undefined;
    if (file) {
      try { dataUrl = await readFileAsDataUrl(file); } catch { toast.error("Ce fichier ne peut pas être lu."); return; }
    }
    const item: Pending = {
      tempId: `${Date.now()}-${Math.random()}`, body, dataUrl, status: "sending", createdAt: new Date(), quote: replyTo,
      file: file ? { name: file.name, mime: file.type, size: file.size, previewUrl: isImageAttachment(file.type) ? URL.createObjectURL(file) : null } : null,
    };
    setReplyTo(null);
    setPending(current => [...current, item]);
    requestAnimationFrame(() => scrollToBottom(true));
    await deliver(item);
  };

  const unreadBoundary = firstUnreadAt.current;
  const firstUnreadId = unreadBoundary ? messages.find(message => message.sender?.userId !== user?.id && message.kind !== "system" && new Date(message.createdAt) > unreadBoundary)?.id : undefined;
  const showSenders = data?.kind !== "direct";

  return <section aria-label={data ? `Discussion avec ${data.title}` : "Discussion"} className="chat-plain relative flex min-h-0 flex-1 flex-col"
    onDragOver={event => { if (data?.canPost && event.dataTransfer.types.includes("Files")) { event.preventDefault(); setDragging(true); } }}
    onDragLeave={event => { if (event.currentTarget === event.target) setDragging(false); }}
    onDrop={event => { event.preventDefault(); setDragging(false); const file = event.dataTransfer.files?.[0]; if (file && data?.canPost) setDroppedFile(file); }}>
    <header className={cn("flex shrink-0 items-center gap-1.5 border-b border-border/70 bg-card/95 backdrop-blur", compact ? "px-2 py-2" : "px-3 py-2.5 sm:px-4")}>
      {onBack && <button type="button" onClick={onBack} aria-label="Retour aux discussions" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"><ArrowLeft className="size-5" /></button>}
      <button type="button" onClick={onToggleInfo} disabled={!onToggleInfo} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 text-left enabled:hover:bg-secondary/60">
        {data ? conversationAvatar(data, peerOnline, compact ? 38 : 42) : <span className="size-10 animate-pulse rounded-full bg-secondary" />}
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[15px] font-bold text-foreground">{data ? <ConversationTitle conversation={data} /> : "…"}{data?.muted && <BellOff aria-label="En sourdine" className="size-3.5 shrink-0 text-muted-foreground" />}</span>
          <span className={cn("block truncate text-xs", typing.length || (data?.kind === "direct" && peerOnline) ? "font-semibold text-primary" : "text-muted-foreground")}>{statusLine(data, typing, peerOnline)}</span>
        </span>
      </button>
      <button type="button" onClick={() => setSearchOpen(value => !value)} aria-pressed={searchOpen} aria-label="Rechercher dans la discussion" title="Rechercher" className={cn("grid size-9 shrink-0 place-items-center rounded-full hover:bg-secondary", searchOpen ? "text-primary" : "text-muted-foreground")}><Search className="size-[18px]" /></button>
      {data?.kind === "channel" && data.canManage && !compact && <button type="button" onClick={() => setInviteOpen(true)} aria-label="Inviter des membres" title="Inviter des membres" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"><UserPlus className="size-[18px]" /></button>}
      {onOpenFull && <button type="button" onClick={onOpenFull} aria-label="Ouvrir dans la messagerie" title="Ouvrir dans la messagerie" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"><Maximize2 className="size-4" /></button>}
      {onClose && <button type="button" onClick={onClose} aria-label="Fermer la messagerie" title="Fermer" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="size-5" /></button>}
      {onToggleInfo && <button type="button" onClick={onToggleInfo} aria-pressed={infoOpen} aria-label="Informations de la discussion" title="Informations" className={cn("grid size-9 shrink-0 place-items-center rounded-full hover:bg-secondary", infoOpen ? "text-primary" : "text-muted-foreground")}><Info className="size-[18px]" /></button>}
    </header>
    {searchOpen && <InChatSearch conversationId={conversationId} onPick={messageId => { setSearchOpen(false); void jumpTo(messageId); }} onClose={() => setSearchOpen(false)} />}

    <div ref={scroller} onScroll={onScroll} className={cn("chat-wallpaper min-h-0 flex-1 overflow-y-auto overscroll-contain", compact ? "px-2.5 py-3" : "px-3 py-4 sm:px-[6%]")} aria-live="polite" aria-relevant="additions">
      {history.isFetchingNextPage && <div className="flex justify-center py-2"><Loader2 className="size-4 animate-spin text-muted-foreground" /></div>}
      {!history.hasNextPage && data && !history.isLoading && <div className="mx-auto mb-4 max-w-sm rounded-xl bg-card/90 px-3 py-2 text-center text-[11px] leading-4 text-muted-foreground shadow-sm">
        {data.kind === "official" ? <><Megaphone className="mr-1 inline size-3.5 text-primary" />Canal officiel Serasera : actualités, offres et conseils de la plateforme.</> : <><ShieldCheck className="mr-1 inline size-3.5 text-primary" />Messages réservés aux membres de cette discussion. Restez courtois et professionnels.</>}
      </div>}
      {history.isLoading ? <div className="flex h-full items-center justify-center"><Loader2 className="size-5 animate-spin text-primary" /></div>
        : <ol className="flex flex-col">
          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];
            const mine = message.sender?.userId === user?.id && message.kind !== "system";
            const close = (left: ChatMessage | undefined, right: ChatMessage | undefined) => Boolean(left && right && left.kind !== "system" && right.kind !== "system" && left.sender?.userId === right.sender?.userId && sameDay(left.createdAt, right.createdAt) && Math.abs(new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()) < 5 * 60_000 && !right.replyTo && !left.reactions.length);
            const editable = mine && !message.deleted && Date.now() - new Date(message.createdAt).getTime() < MESSAGE_EDIT_WINDOW_MS;
            return <React.Fragment key={message.id}>
              {(!previous || !sameDay(previous.createdAt, message.createdAt)) && <li className="sticky top-1 z-[1] my-3 flex justify-center"><span className="rounded-lg bg-card/95 px-3 py-1 text-[11px] font-bold capitalize text-muted-foreground shadow-sm">{dayLabel(message.createdAt)}</span></li>}
              {firstUnreadId === message.id && <li className="my-3 flex justify-center"><span className="rounded-full bg-primary/12 px-3 py-1 text-[11px] font-extrabold text-primary">Messages non lus</span></li>}
              <MessageRow message={message} mine={mine} groupStart={!close(previous, message)} groupEnd={!close(message, next)} showSender={showSenders && !mine}
                read={Boolean(mine && peerReadAt && new Date(peerReadAt) >= new Date(message.createdAt))} showTicks={data?.kind === "direct"} highlighted={highlightId === message.id}
                canDelete={mine || Boolean(data?.canManage)} canReply={Boolean(data?.canPost)} editable={editable} compact={compact}
                onDelete={() => remove.mutate({ messageId: message.id })}
                onReply={() => { setEditing(null); setReplyTo(quoteOf(message, user?.id)); }}
                onEdit={() => { setReplyTo(null); setEditing(message); }}
                onReact={emoji => react.mutate({ messageId: message.id, emoji: emoji as (typeof MESSAGE_REACTIONS)[number] })}
                onJump={messageId => void jumpTo(messageId)} />
            </React.Fragment>;
          })}
          {pending.map(item => <PendingRow key={item.tempId} item={item} onRetry={() => void deliver(item)} onDiscard={() => setPending(current => current.filter(entry => entry.tempId !== item.tempId))} compact={compact} />)}
        </ol>}
      {typing.length > 0 && <div className="mt-1 flex"><span className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md bg-card px-3 py-2 text-xs text-muted-foreground shadow-sm">{showSenders && <span className="font-semibold">{typing[0].name.split(/\s+/)[0]}</span>}<TypingDots /></span></div>}
    </div>

    {(!atBottom || newBelow > 0) && <button type="button" onClick={() => scrollToBottom(true)} aria-label="Aller aux derniers messages" className="absolute bottom-20 right-4 z-10 grid size-10 place-items-center rounded-full bg-card text-muted-foreground shadow-lg ring-1 ring-border hover:text-primary">
      <ArrowDown className="size-5" />{newBelow > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-primary-foreground">{newBelow}</span>}
    </button>}

    {dragging && <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center bg-primary/10 backdrop-blur-[1px]"><span className="rounded-2xl border-2 border-dashed border-primary bg-card px-6 py-4 text-sm font-bold text-primary shadow-lg"><Paperclip className="mr-2 inline size-4" />Déposez le fichier pour l’envoyer</span></div>}

    {data && (data.canPost
      ? <Composer conversationId={conversationId} onSubmit={submit} compact={compact} droppedFile={droppedFile} onDroppedFileConsumed={() => setDroppedFile(null)} onTyping={() => messaging.notifyTyping(conversationId)}
        replyTo={replyTo} onCancelReply={() => setReplyTo(null)} editing={editing} onCancelEdit={() => setEditing(null)} />
      : <div className="shrink-0 border-t border-border/70 bg-card px-4 py-3 text-center text-xs font-semibold text-muted-foreground"><Megaphone className="mr-1.5 inline size-4 text-primary" />{data.kind === "official" ? "Seule l’équipe Serasera publie dans ce canal." : "Seuls les administrateurs publient dans ce canal."}</div>)}

    {data?.kind === "channel" && <InviteDialog conversationId={conversationId} existingIds={data.members.map(member => member.userId)} open={inviteOpen} onOpenChange={setInviteOpen} />}
  </section>;
}

function InChatSearch({ conversationId, onPick, onClose }: { conversationId: number; onPick: (messageId: number) => void; onClose: () => void }) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const term = useDebounced(query.trim(), 300);
  const results = trpc.messages.search.useQuery({ query: term, conversationId }, { enabled: term.length >= 2 });
  return <div className="shrink-0 border-b border-border/70 bg-card px-3 py-2">
    <div className="flex items-center gap-2">
      <label className="relative block flex-1">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input autoFocus type="search" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") onClose(); }} placeholder="Rechercher dans cette discussion" aria-label="Rechercher dans cette discussion" className="h-9 w-full rounded-full bg-secondary/80 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden" />
      </label>
      <button type="button" onClick={onClose} aria-label="Fermer la recherche" className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary"><X className="size-4" /></button>
    </div>
    {term.length >= 2 && <ul className="mt-1.5 max-h-56 overflow-y-auto">
      {results.isLoading ? <li className="flex justify-center py-3"><Loader2 className="size-4 animate-spin text-muted-foreground" /></li>
        : !results.data?.length ? <li className="py-3 text-center text-xs text-muted-foreground">Aucun message ne contient « {term} ».</li>
          : results.data.map(hit => <li key={hit.messageId}><button type="button" onClick={() => onPick(hit.messageId)} className="w-full rounded-xl px-2.5 py-1.5 text-left hover:bg-secondary/70">
            <span className="flex items-center justify-between gap-2 text-xs"><span className="truncate font-bold">{hit.sender?.userId === user?.id ? "Vous" : hit.sender?.name ?? "Serasera"}</span><span className="shrink-0 text-muted-foreground">{listTime(hit.createdAt)} · {messageTime(hit.createdAt)}</span></span>
            <span className="line-clamp-2 text-[13px] text-muted-foreground"><Highlight text={hit.body} term={term} /></span>
          </button></li>)}
    </ul>}
  </div>;
}

function Bubble({ mine, groupStart, compact, highlighted, children, className }: { mine: boolean; groupStart: boolean; compact: boolean; highlighted?: boolean; children: React.ReactNode; className?: string }) {
  return <div className={cn("relative rounded-2xl px-3 py-1.5 text-[14.5px] leading-[1.42] text-foreground shadow-[0_1px_1px_rgb(15_23_42_/_0.08)] transition-shadow duration-500",
    compact ? "max-w-[84%]" : "max-w-[min(78%,560px)]",
    mine ? "chat-bubble-mine" : "bg-card",
    groupStart && (mine ? "rounded-tr-md" : "rounded-tl-md"),
    highlighted && "ring-2 ring-amber-400 ring-offset-2 ring-offset-[var(--chat-wall)]", className)}>{children}</div>;
}

/** Message cité (réponse) : barre de couleur, auteur et extrait ; un clic ramène au message d’origine. */
function QuoteBlock({ quote, onClick, className, inMine }: { quote: { senderName: string; body: string; senderUserId?: number | null; mine?: boolean }; onClick?: () => void; className?: string; inMine?: boolean }) {
  // Dans ma bulle, l’auteur cité prend la couleur d’accent de la bulle : toujours lisible sur son fond.
  const color = quote.mine || inMine ? "var(--primary)" : quote.senderUserId ? senderColor(quote.senderUserId) : "var(--primary)";
  return <button type="button" onClick={onClick} disabled={!onClick} className={cn("chat-quote mb-1 flex w-full min-w-0 overflow-hidden rounded-lg bg-black/[.045] text-left enabled:hover:bg-black/[.07] dark:bg-white/[.06]", className)}>
    <span className="w-1 shrink-0" style={{ background: color }} />
    <span className="min-w-0 px-2.5 py-1.5"><span className="block truncate text-[12.5px] font-bold" style={{ color }}>{quote.senderName}</span><span className="line-clamp-2 text-[12.5px] text-muted-foreground">{quote.body}</span></span>
  </button>;
}

/** Publication partagée : visuel, type, titre, auteur ; ouvre la publication. */
const PRODUCT_LABELS: Record<string, string> = { design: "Design", canvas: "Création", spectacle: "Spectacle", transport: "Transport", other: "Réservation" };

function SharedPostCard({ post }: { post: NonNullable<ChatMessage["sharedPost"]> }) {
  if (post.kind === "product") return <Link href={post.href} className="chat-card mb-1 block min-w-[230px] overflow-hidden rounded-xl bg-background/80 ring-1 ring-border/60 transition-colors hover:bg-background">
    {post.imageUrl ? <img src={mediaUrl(post.imageUrl)} alt="" loading="lazy" className="h-32 w-full bg-secondary object-contain" />
      : <span className="flex h-16 items-center gap-2.5 bg-gradient-to-r from-violet-500/20 via-primary/15 to-sky-500/10 px-3 text-primary"><ChatAvatar kind="person" name={post.owner} photoUrl={post.ownerPhotoUrl} size={34} /><Store className="ml-auto size-5 opacity-70" /></span>}
    <span className="block px-3 py-2">
      <span className="text-[10.5px] font-extrabold uppercase tracking-[.08em] text-primary">Marketplace · {PRODUCT_LABELS[post.postType] ?? "Produit"}</span>
      <span className="mt-0.5 line-clamp-2 block text-sm font-bold text-foreground">{post.title}</span>
      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{post.owner}{post.location ? ` · ${post.location}` : ""}</span>
      <span className={cn("mt-1.5 inline-flex text-xs font-bold", post.available ? "text-primary" : "text-muted-foreground")}>{post.available ? "Voir le produit →" : "Produit retiré"}</span>
    </span>
  </Link>;
  const label = POST_TYPE_LABELS[post.postType as PostType] ?? (post.kind === "job" ? "Offre" : "Annonce");
  return <Link href={post.href} className="chat-card mb-1 block min-w-[230px] overflow-hidden rounded-xl bg-background/80 ring-1 ring-border/60 transition-colors hover:bg-background">
    {post.imageUrl ? <img src={mediaUrl(post.imageUrl)} alt="" loading="lazy" className="h-32 w-full object-cover" />
      : <span className="flex h-16 items-center gap-2.5 bg-gradient-to-r from-primary/15 to-primary/5 px-3 text-primary"><ChatAvatar kind="person" name={post.owner} photoUrl={post.ownerPhotoUrl} size={34} /><BriefcaseBusiness className="ml-auto size-5 opacity-60" /></span>}
    <span className="block px-3 py-2">
      <span className="text-[10.5px] font-extrabold uppercase tracking-[.08em] text-primary">{post.kind === "job" ? label : `Annonce · ${label}`}</span>
      <span className="mt-0.5 line-clamp-2 block text-sm font-bold text-foreground">{post.title}</span>
      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{post.owner}{post.location ? ` · ${post.location}` : ""}</span>
      <span className={cn("mt-1.5 inline-flex text-xs font-bold", post.available ? "text-primary" : "text-muted-foreground")}>{post.available ? "Voir la publication →" : "Publication clôturée"}</span>
    </span>
  </Link>;
}

function MessageRow({ message, mine, groupStart, groupEnd, showSender, read, showTicks, highlighted, canDelete, canReply, editable, onDelete, onReply, onEdit, onReact, onJump, compact }: {
  message: ChatMessage; mine: boolean; groupStart: boolean; groupEnd: boolean; showSender: boolean; read: boolean; showTicks: boolean; highlighted: boolean;
  canDelete: boolean; canReply: boolean; editable: boolean; onDelete: () => void; onReply: () => void; onEdit: () => void; onReact: (emoji: string) => void; onJump: (messageId: number) => void; compact: boolean;
}) {
  const [reactOpen, setReactOpen] = useState(false);
  if (message.kind === "system") return <li data-message-id={message.id} className="my-2 flex justify-center px-6"><span className="rounded-lg bg-card/90 px-3 py-1 text-center text-[11.5px] leading-4 text-muted-foreground shadow-sm">{message.body}</span></li>;
  const attachment = message.attachment;
  const image = attachment && isImageAttachment(attachment.mime);
  const bare = image && !message.body && !message.replyTo && !message.sharedPost;
  const reactionPicker = <Popover open={reactOpen} onOpenChange={setReactOpen}>
    <PopoverTrigger asChild><button type="button" aria-label="Réagir" className={cn("grid size-7 shrink-0 place-items-center self-center rounded-full bg-card/90 text-muted-foreground opacity-0 shadow-sm transition-opacity hover:text-primary focus-visible:opacity-100 group-hover/message:opacity-100", reactOpen && "opacity-100")}><SmilePlus className="size-4" /></button></PopoverTrigger>
    <PopoverContent side="top" align={mine ? "end" : "start"} className="w-auto rounded-full p-1"><div className="flex gap-0.5">{MESSAGE_REACTIONS.map(emoji => <button key={emoji} type="button" aria-label={`Réagir ${emoji}`} onClick={() => { onReact(emoji); setReactOpen(false); }} className={cn("grid size-9 place-items-center rounded-full text-xl transition-transform hover:scale-125 hover:bg-secondary", message.reactions.some(reaction => reaction.emoji === emoji && reaction.mine) && "bg-primary/15")}>{emoji}</button>)}</div></PopoverContent>
  </Popover>;

  return <li data-message-id={message.id} className={cn("group/message flex flex-col", mine ? "items-end" : "items-start", groupStart ? "mt-2" : "mt-0.5", message.reactions.length > 0 && "mb-3")}>
    <div className={cn("flex max-w-full items-end gap-1.5", mine ? "flex-row-reverse" : "flex-row")}>
      {showSender && !compact && <span className="w-8 shrink-0">{groupEnd && message.sender && <ChatAvatar kind="person" name={message.sender.name} photoUrl={message.sender.photoUrl} size={30} />}</span>}
      <Bubble mine={mine} groupStart={groupStart} compact={compact} highlighted={highlighted} className={cn(bare && "p-1")}>
        {showSender && groupStart && message.sender && <span className="mb-0.5 flex min-w-0 items-center text-[12.5px] font-bold" style={{ color: senderColor(message.sender.userId) }}><PersonName person={message.sender} size="xs" />{message.sender.kind === "team" && <span className="ml-1 shrink-0">· Serasera</span>}</span>}
        {message.deleted ? <span className="flex items-center gap-1.5 italic text-muted-foreground"><Trash2 className="size-3.5" />Message supprimé</span> : <>
          {message.replyTo && <QuoteBlock quote={{ senderName: message.replyTo.senderName ?? "Serasera", senderUserId: message.replyTo.senderUserId, body: message.replyTo.deleted ? "Message supprimé" : previewText({ kind: message.replyTo.kind, body: message.replyTo.body, attachmentName: message.replyTo.attachmentName }) }} inMine={mine} onClick={() => onJump(message.replyTo!.id)} />}
          {message.sharedPost && <SharedPostCard post={message.sharedPost} />}
          {attachment && (image
            ? <a href={attachment.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl"><img src={attachment.url} alt={attachment.name} loading="lazy" className="max-h-72 w-auto max-w-full rounded-xl object-cover" /></a>
            : <a href={`${attachment.url}?download=1`} className="chat-card mb-1 flex min-w-[220px] items-center gap-3 rounded-xl bg-background/90 p-2.5 ring-1 ring-border/60 transition-colors hover:bg-background">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary"><FileText className="size-5" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{attachment.name}</span><span className="block text-[11px] uppercase text-muted-foreground">{attachment.name.split(".").pop()} · {formatFileSize(attachment.size)}</span></span>
              <Download className="size-4 shrink-0 text-muted-foreground" />
            </a>)}
          {message.body && <span className={cn("block whitespace-pre-wrap break-words [overflow-wrap:anywhere]", image && "px-2 pb-1 pt-1.5")}><LinkifiedText text={message.body} /></span>}
        </>}
        <span className={cn("float-right ml-3 mt-1 flex translate-y-0.5 items-center gap-1 text-[10.5px] leading-none text-muted-foreground", bare && "absolute bottom-2.5 right-3 rounded-full bg-black/45 px-1.5 py-1 text-white")}>
          {message.editedAt && !message.deleted && <span className="italic">modifié</span>}
          {messageTime(message.createdAt)}
          {mine && !message.deleted && (showTicks ? read ? <CheckCheck aria-label="Lu" className="size-3.5 text-[var(--chat-mine-read)]" /> : <Check aria-label="Envoyé" className="size-3.5" /> : <CheckCheck aria-label="Envoyé" className="size-3.5" />)}
        </span>
        {!message.deleted && <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild><button type="button" aria-label="Actions du message" className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-inherit text-muted-foreground opacity-0 shadow-sm transition-opacity focus-visible:opacity-100 group-hover/message:opacity-100"><ChevronDown className="size-4" /></button></DropdownMenuTrigger>
          <DropdownMenuContent align={mine ? "end" : "start"} className="w-52">
            <div className="flex justify-between px-1 pb-1">{MESSAGE_REACTIONS.slice(0, 6).map(emoji => <button key={emoji} type="button" aria-label={`Réagir ${emoji}`} onClick={() => onReact(emoji)} className={cn("grid size-7 place-items-center rounded-full text-lg hover:scale-125 hover:bg-secondary", message.reactions.some(reaction => reaction.emoji === emoji && reaction.mine) && "bg-primary/15")}>{emoji}</button>)}</div>
            <DropdownMenuSeparator />
            {canReply && <DropdownMenuItem onSelect={onReply} className="gap-2"><Reply className="size-4" />Répondre</DropdownMenuItem>}
            {editable && <DropdownMenuItem onSelect={onEdit} className="gap-2"><Pencil className="size-4" />Modifier</DropdownMenuItem>}
            {message.body && <DropdownMenuItem onSelect={() => { void navigator.clipboard?.writeText(message.body).then(() => toast.success("Message copié.")); }} className="gap-2"><Copy className="size-4" />Copier le texte</DropdownMenuItem>}
            {attachment && <DropdownMenuItem asChild className="gap-2"><a href={`${attachment.url}?download=1`}><Download className="size-4" />Télécharger</a></DropdownMenuItem>}
            {canDelete && <><DropdownMenuSeparator /><DropdownMenuItem onSelect={onDelete} className="gap-2 text-destructive focus:text-destructive"><Trash2 className="size-4" />Supprimer</DropdownMenuItem></>}
          </DropdownMenuContent>
        </DropdownMenu>}
      </Bubble>
      {!message.deleted && canReply && <span className="flex flex-col gap-1">
        {reactionPicker}
        <button type="button" onClick={onReply} aria-label="Répondre" className="grid size-7 shrink-0 place-items-center rounded-full bg-card/90 text-muted-foreground opacity-0 shadow-sm transition-opacity hover:text-primary focus-visible:opacity-100 group-hover/message:opacity-100"><Reply className="size-4" /></button>
      </span>}
      {!message.deleted && !canReply && reactionPicker}
    </div>
    {message.reactions.length > 0 && <div className={cn("relative z-[1] -mt-2 flex flex-wrap gap-1", mine ? "mr-3" : showSender && !compact ? "ml-12" : "ml-3")}>
      {message.reactions.map(reaction => <button key={reaction.emoji} type="button" onClick={() => onReact(reaction.emoji)} title={reaction.names.join(", ")} aria-label={`${reaction.emoji} ${reaction.count} : ${reaction.names.join(", ")}`} aria-pressed={reaction.mine}
        className={cn("inline-flex h-6 items-center gap-1 rounded-full border px-1.5 text-xs font-bold shadow-sm transition-transform hover:scale-105", reaction.mine ? "border-primary/40 bg-primary/12 text-primary" : "border-border bg-card text-muted-foreground")}>
        <span className="text-sm leading-none">{reaction.emoji}</span>{reaction.count > 1 && <span className="tabular-nums">{reaction.count}</span>}
      </button>)}
    </div>}
  </li>;
}

function PendingRow({ item, onRetry, onDiscard, compact }: { item: Pending; onRetry: () => void; onDiscard: () => void; compact: boolean }) {
  return <li className="chat-bubble-in mt-2 flex justify-end">
    <Bubble mine groupStart compact={compact} className={cn(item.status === "failed" && "ring-1 ring-destructive/50")}>
      {item.quote && <QuoteBlock quote={item.quote} />}
      {item.file && (item.file.previewUrl
        ? <img src={item.file.previewUrl} alt={item.file.name} className="max-h-72 rounded-xl object-cover opacity-80" />
        : <span className="mb-1 flex min-w-[200px] items-center gap-3 rounded-xl bg-background/60 p-2.5"><FileText className="size-5 text-primary" /><span className="truncate text-sm font-semibold">{item.file.name}</span></span>)}
      {item.body && <span className="block whitespace-pre-wrap break-words">{item.body}</span>}
      <span className="float-right ml-3 mt-1 flex items-center gap-1 text-[10.5px] text-muted-foreground">
        {item.status === "sending" ? <Clock3 aria-label="Envoi en cours" className="size-3.5" /> : <><AlertCircle className="size-3.5 text-destructive" /><button type="button" onClick={onRetry} className="font-bold text-destructive underline">Réessayer</button><button type="button" onClick={onDiscard} aria-label="Abandonner" className="ml-1"><X className="size-3.5" /></button></>}
      </span>
    </Bubble>
  </li>;
}

// ---------------------------------------------------------------------------
// Saisie : texte, émojis, pièce jointe (bouton, glisser-déposer, coller), réponse, modification
// ---------------------------------------------------------------------------

function Composer({ conversationId, onSubmit, compact, droppedFile, onDroppedFileConsumed, onTyping, replyTo, onCancelReply, editing, onCancelEdit }: {
  conversationId: number;
  onSubmit: (input: { body: string; file: File | null }) => Promise<void>;
  compact: boolean;
  droppedFile: File | null;
  onDroppedFileConsumed: () => void;
  onTyping: () => void;
  replyTo: Quote | null;
  onCancelReply: () => void;
  editing: ChatMessage | null;
  onCancelEdit: () => void;
}) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const draft = useRef("");
  const finePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;

  useEffect(() => { setText(""); setFile(null); }, [conversationId]);
  // Modification : le texte du message remplace la saisie, qui est restaurée à l’annulation.
  useEffect(() => {
    if (editing) { draft.current = text; setText(editing.body); setFile(null); requestAnimationFrame(() => { input.current?.focus(); const length = editing.body.length; input.current?.setSelectionRange(length, length); }); }
    else if (draft.current) { setText(draft.current); draft.current = ""; }
  }, [editing?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (replyTo) input.current?.focus(); }, [replyTo?.id]);
  useEffect(() => {
    if (!file || !isImageAttachment(file.type)) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    element.style.height = "0px";
    element.style.height = `${Math.min(element.scrollHeight, 140)}px`;
  }, [text]);

  const accept = (candidate: File | null | undefined) => {
    if (!candidate) return;
    if (editing) { toast.info("Terminez la modification avant d’ajouter un fichier."); return; }
    if (!ATTACHMENT_TYPES[candidate.type]) { toast.error("Type de fichier non accepté : images, PDF, Word, Excel, PowerPoint, texte, CSV ou ZIP."); return; }
    if (candidate.size > ATTACHMENT_MAX_BYTES) { toast.error("Le fichier dépasse 10 Mo."); return; }
    setFile(candidate);
    input.current?.focus();
  };
  useEffect(() => { if (droppedFile) { accept(droppedFile); onDroppedFileConsumed(); } }, [droppedFile]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = () => {
    const body = text.trim();
    if (!body && !file && !(editing && (editing.attachment || editing.sharedPost))) return;
    if (body.length > MESSAGE_MAX_LENGTH) { toast.error(`Message limité à ${MESSAGE_MAX_LENGTH} caractères.`); return; }
    void onSubmit({ body, file });
    setText("");
    setFile(null);
    draft.current = "";
    input.current?.focus();
  };

  const insertEmoji = (emoji: string) => {
    const element = input.current;
    const start = element?.selectionStart ?? text.length;
    const end = element?.selectionEnd ?? text.length;
    setText(current => current.slice(0, start) + emoji + current.slice(end));
    requestAnimationFrame(() => { element?.focus(); element?.setSelectionRange(start + emoji.length, start + emoji.length); });
  };

  return <div className={cn("shrink-0 border-t border-border/60 bg-[var(--chat-wall)] pb-[max(0.5rem,env(safe-area-inset-bottom))]", compact ? "px-2 pt-2" : "px-3 pt-2 sm:px-4")}>
    {(replyTo || editing) && <div className="mb-2 flex items-center gap-2 rounded-2xl bg-card p-1.5 pl-2 shadow-sm ring-1 ring-border/70">
      {editing ? <><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><Pencil className="size-4" /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-primary">Modifier le message</span><span className="block truncate text-xs text-muted-foreground">{editing.body || editing.attachment?.name}</span></span></>
        : replyTo && <><Reply className="size-4 shrink-0 text-primary" /><QuoteBlock quote={replyTo} className="mb-0 flex-1" /></>}
      <button type="button" onClick={editing ? onCancelEdit : onCancelReply} aria-label={editing ? "Annuler la modification" : "Annuler la réponse"} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="size-4" /></button>
    </div>}
    {file && <div className="mb-2 flex items-center gap-3 rounded-2xl bg-card p-2 shadow-sm ring-1 ring-border/70">
      {preview ? <img src={preview} alt="" className="size-14 rounded-xl object-cover" /> : <span className="grid size-14 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="size-6" /></span>}
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{file.name}</span><span className="text-xs text-muted-foreground">{formatFileSize(file.size)} · ajoutez une légende si besoin</span></span>
      <button type="button" onClick={() => setFile(null)} aria-label="Retirer le fichier" className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="size-4" /></button>
    </div>}
    <div className="flex items-end gap-2">
      <div className="flex min-h-11 flex-1 items-end gap-1 rounded-[24px] bg-card px-1.5 py-1 shadow-sm ring-1 ring-border/60 focus-within:ring-primary/40">
        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
          <PopoverTrigger asChild><button type="button" aria-label="Insérer un émoji" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-primary"><Smile className="size-5" /></button></PopoverTrigger>
          <PopoverContent side="top" align="start" className="w-[264px] p-2"><div className="grid grid-cols-8 gap-0.5">{EMOJIS.map(emoji => <button key={emoji} type="button" onClick={() => insertEmoji(emoji)} className="grid size-8 place-items-center rounded-lg text-lg hover:bg-secondary">{emoji}</button>)}</div></PopoverContent>
        </Popover>
        <textarea ref={input} rows={1} value={text} maxLength={MESSAGE_MAX_LENGTH} placeholder={editing ? "Modifier le message" : "Écrire un message"} aria-label="Écrire un message"
          onChange={event => { setText(event.target.value); if (event.target.value.trim() && !editing) onTyping(); }}
          onKeyDown={event => {
            if (event.key === "Escape" && (editing || replyTo)) { event.preventDefault(); if (editing) onCancelEdit(); else onCancelReply(); return; }
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && finePointer) { event.preventDefault(); submit(); }
          }}
          onPaste={event => { const pasted = Array.from(event.clipboardData.files)[0]; if (pasted) { event.preventDefault(); accept(pasted); } }}
          className="max-h-[140px] min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-[15px] leading-5 outline-none placeholder:text-muted-foreground" />
        {!editing && <>
          <button type="button" onClick={() => fileInput.current?.click()} aria-label="Joindre un fichier" title="Joindre un fichier (10 Mo max.)" className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-primary"><Paperclip className="size-5" /></button>
          <input ref={fileInput} type="file" accept={ATTACHMENT_ACCEPT} className="hidden" onChange={event => { accept(event.target.files?.[0]); event.target.value = ""; }} />
        </>}
      </div>
      <button type="button" onClick={submit} disabled={!text.trim() && !file && !(editing && (editing.attachment || editing.sharedPost))} aria-label={editing ? "Enregistrer la modification" : "Envoyer"} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-[transform,opacity] hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100">{editing ? <Check className="size-5" strokeWidth={3} /> : <SendHorizontal className="size-5" />}</button>
    </div>
  </div>;
}

// ---------------------------------------------------------------------------
// Sélection de membres, nouvelle discussion, canal, invitations
// ---------------------------------------------------------------------------

export function PeoplePicker({ multiple, selected, onToggle, exclude = [], onPick }: {
  multiple: boolean;
  selected: Person[];
  onToggle?: (person: Person) => void;
  onPick?: (person: Person) => void;
  exclude?: number[];
}) {
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const people = trpc.messages.people.useQuery({ query: debounced }, { staleTime: 30_000 });
  const results = (people.data ?? []).filter(person => !exclude.includes(person.userId));
  return <div className="chat-plain flex min-h-0 flex-col">
    {multiple && selected.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{selected.map(person => <button key={person.userId} type="button" onClick={() => onToggle?.(person)} className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pl-1 pr-2 text-xs font-bold text-primary"><ChatAvatar kind="person" name={person.name} photoUrl={person.photoUrl} size={22} />{person.name.split(/\s+/).slice(0, 2).join(" ")}<X className="size-3" /></button>)}</div>}
    <label className="relative block">
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input autoFocus type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Nom, entreprise, métier…" aria-label="Rechercher un membre" className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
    </label>
    <ul className="mt-2 max-h-[min(46dvh,360px)] min-h-[120px] overflow-y-auto">
      {people.isLoading ? <li className="flex justify-center py-6"><Loader2 className="size-5 animate-spin text-muted-foreground" /></li>
        : results.length === 0 ? <li className="py-6 text-center text-xs text-muted-foreground">Aucun membre trouvé.</li>
          : results.map(person => {
            const checked = selected.some(item => item.userId === person.userId);
            return <li key={person.userId}><button type="button" role={multiple ? "checkbox" : undefined} aria-checked={multiple ? checked : undefined} onClick={() => multiple ? onToggle?.(person) : onPick?.(person)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-secondary/70">
              <ChatAvatar kind="person" name={person.name} photoUrl={person.photoUrl} online={person.online} size={40} />
              <span className="min-w-0 flex-1"><PersonName person={person} nameClassName="text-sm font-bold" /><span className="block truncate text-xs text-muted-foreground">{person.kind === "company" ? "Entreprise" : "Candidat"}{person.subtitle ? ` · ${person.subtitle}` : ""}</span></span>
              {multiple && <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", checked ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{checked && <Check className="size-3" strokeWidth={3} />}</span>}
            </button></li>;
          })}
    </ul>
  </div>;
}

export function NewConversationDialog({ open, onOpenChange, onCreated, initialTab = "direct" }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated: (conversationId: number) => void; initialTab?: "direct" | "channel" }) {
  const [tab, setTab] = useState(initialTab);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [adminsOnly, setAdminsOnly] = useState(false);
  const [members, setMembers] = useState<Person[]>([]);
  const utils = trpc.useUtils();
  const startDirect = trpc.messages.startDirect.useMutation({ onSuccess: result => { void utils.messages.conversations.invalidate(); onOpenChange(false); onCreated(result.conversationId); }, onError: error => toast.error(error.message) });
  const createChannel = trpc.messages.createChannel.useMutation({ onSuccess: result => { void utils.messages.conversations.invalidate(); toast.success("Canal créé."); onOpenChange(false); onCreated(result.conversationId); }, onError: error => toast.error(error.message) });
  useEffect(() => { if (open) { setTab(initialTab); setTitle(""); setDescription(""); setAdminsOnly(false); setMembers([]); } }, [open, initialTab]);
  const toggle = (person: Person) => setMembers(current => current.some(item => item.userId === person.userId) ? current.filter(item => item.userId !== person.userId) : [...current, person]);

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[calc(100dvh-1.5rem)] gap-3 overflow-y-auto rounded-[22px] p-5 sm:max-w-md">
      <DialogTitle className="font-display text-xl font-extrabold tracking-[-.03em]">Nouvelle discussion</DialogTitle>
      <DialogDescription className="sr-only">Écrivez à un membre ou créez un canal avec plusieurs membres.</DialogDescription>
      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-secondary/80 p-1">
        {([["direct", "Message privé", UserRound], ["channel", "Nouveau canal", UsersRound]] as const).map(([id, label, Icon]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn("inline-flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-bold", tab === id ? "bg-card text-primary shadow-sm" : "text-muted-foreground")}><Icon className="size-4" />{label}</button>)}
      </div>
      {tab === "direct" ? <>
        <p className="text-xs text-muted-foreground">Choisissez un recruteur ou un candidat à qui écrire.</p>
        <PeoplePicker multiple={false} selected={[]} onPick={person => startDirect.mutate({ userId: person.userId })} />
        {startDirect.isPending && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" />Ouverture de la discussion…</p>}
      </> : <form onSubmit={event => { event.preventDefault(); createChannel.mutate({ title, description: description || null, memberIds: members.map(member => member.userId), adminsOnly }); }} className="space-y-3">
        <label className="block text-xs font-bold">Nom du canal<input required minLength={2} maxLength={CHANNEL_TITLE_MAX} value={title} onChange={event => setTitle(event.target.value)} placeholder="Ex. Recrutement 2026, Équipe commerciale" className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
        <label className="block text-xs font-bold">Description (facultative)<textarea maxLength={CHANNEL_DESCRIPTION_MAX} value={description} onChange={event => setDescription(event.target.value)} rows={2} placeholder="Objet du canal" className="mt-1.5 w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
        <label className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-xs"><span><span className="block font-bold text-foreground">Canal d’annonces</span><span className="text-muted-foreground">Seuls les administrateurs publient.</span></span><Switch checked={adminsOnly} onCheckedChange={setAdminsOnly} /></label>
        <div><p className="mb-1.5 text-xs font-bold">Inviter des membres <span className="font-semibold text-muted-foreground">({members.length})</span></p><PeoplePicker multiple selected={members} onToggle={toggle} /></div>
        <Button type="submit" disabled={createChannel.isPending || title.trim().length < 2} className="h-10 w-full rounded-xl font-bold">{createChannel.isPending ? <Loader2 className="mr-1.5 size-4 animate-spin" /> : <Hash className="mr-1.5 size-4" />}Créer le canal</Button>
      </form>}
    </DialogContent>
  </Dialog>;
}

export function InviteDialog({ conversationId, existingIds, open, onOpenChange }: { conversationId: number; existingIds: number[]; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [members, setMembers] = useState<Person[]>([]);
  const utils = trpc.useUtils();
  const invite = trpc.messages.invite.useMutation({
    onSuccess: result => { toast.success(result.added.length ? `${result.added.length} membre${result.added.length > 1 ? "s" : ""} ajouté${result.added.length > 1 ? "s" : ""}.` : "Ces membres font déjà partie du canal."); void utils.messages.conversation.invalidate({ conversationId }); onOpenChange(false); },
    onError: error => toast.error(error.message),
  });
  useEffect(() => { if (open) setMembers([]); }, [open]);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[calc(100dvh-1.5rem)] gap-3 overflow-y-auto rounded-[22px] p-5 sm:max-w-md">
      <DialogTitle className="font-display text-xl font-extrabold tracking-[-.03em]">Inviter des membres</DialogTitle>
      <DialogDescription>Les membres ajoutés voient tout l’historique du canal.</DialogDescription>
      <PeoplePicker multiple selected={members} exclude={existingIds} onToggle={person => setMembers(current => current.some(item => item.userId === person.userId) ? current.filter(item => item.userId !== person.userId) : [...current, person])} />
      <Button type="button" disabled={!members.length || invite.isPending} onClick={() => invite.mutate({ conversationId, userIds: members.map(member => member.userId) })} className="h-10 rounded-xl font-bold">{invite.isPending ? <Loader2 className="mr-1.5 size-4 animate-spin" /> : <UserPlus className="mr-1.5 size-4" />}Inviter {members.length ? `(${members.length})` : ""}</Button>
    </DialogContent>
  </Dialog>;
}

// ---------------------------------------------------------------------------
// Notifications hors du site (push sur cet appareil, e-mail)
// ---------------------------------------------------------------------------

export function NotificationSettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const utils = trpc.useUtils();
  const settings = trpc.messages.notificationSettings.useQuery(undefined, { enabled: open });
  const update = trpc.messages.updateNotificationSettings.useMutation({ onSuccess: data => utils.messages.notificationSettings.setData(undefined, data), onError: error => toast.error(error.message) });
  const subscribe = trpc.messages.pushSubscribe.useMutation();
  const unsubscribe = trpc.messages.pushUnsubscribe.useMutation();
  const [device, setDevice] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const supported = pushSupported();
  const publicKey = settings.data?.pushPublicKey ?? null;

  useEffect(() => {
    if (!open || !supported) return;
    void currentPushSubscription().then(subscription => setDevice(Boolean(subscription))).catch(() => setDevice(false));
  }, [open, supported]);

  const toggleDevice = async (enabled: boolean) => {
    setBusy(true);
    try {
      if (enabled) {
        if (publicKey) {
          const subscription = await subscribePush(publicKey);
          await subscribe.mutateAsync(subscription);
          if (settings.data && !settings.data.pushEnabled) await update.mutateAsync({ pushEnabled: true });
          toast.success("Notifications activées sur cet appareil.");
        } else {
          // Sans clés push côté serveur : notifications du navigateur quand l’onglet est en arrière-plan.
          const permission = await Notification.requestPermission();
          if (permission !== "granted") throw new Error("Les notifications sont bloquées pour ce site dans votre navigateur.");
          toast.success("Notifications du navigateur activées (onglet ouvert).");
        }
        setDevice(true);
      } else {
        const endpoint = await unsubscribePush();
        if (endpoint) await unsubscribe.mutateAsync({ endpoint });
        setDevice(false);
      }
      void utils.messages.notificationSettings.invalidate();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  };

  const row = "flex items-start justify-between gap-4 rounded-2xl bg-secondary/60 px-4 py-3";
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="gap-3 rounded-[22px] p-5 sm:max-w-md">
      <DialogTitle className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[-.03em]"><Bell className="size-5 text-primary" /><span><AccentTitle text="Notifications des messages" /></span></DialogTitle>
      <DialogDescription>Soyez prévenu des nouveaux messages même quand Serasera n’est pas ouvert. Les discussions en sourdine ne notifient jamais.</DialogDescription>
      {settings.isLoading ? <div className="flex justify-center py-6"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div> : settings.data && <div className="space-y-2">
        <label className={row}>
          <span className="flex gap-3"><Smartphone className="mt-0.5 size-5 shrink-0 text-primary" /><span><span className="block text-sm font-bold">Notifications sur cet appareil</span><span className="text-xs leading-5 text-muted-foreground">{!supported ? "Non prises en charge par ce navigateur." : publicKey ? "Notification du système à chaque nouveau message, même navigateur fermé." : "Notification du système quand l’onglet Serasera est en arrière-plan."}</span></span></span>
          <Switch checked={Boolean(device || (!publicKey && supported && typeof Notification !== "undefined" && Notification.permission === "granted"))} disabled={!supported || busy} onCheckedChange={value => void toggleDevice(value)} aria-label="Notifications sur cet appareil" />
        </label>
        {publicKey && <label className={row}>
          <span className="flex gap-3"><Bell className="mt-0.5 size-5 shrink-0 text-primary" /><span><span className="block text-sm font-bold">Push sur tous mes appareils</span><span className="text-xs leading-5 text-muted-foreground"><span className="font-numeric text-[13px] text-foreground">{settings.data.pushDevices}</span> appareil{settings.data.pushDevices > 1 ? "s" : ""} enregistré{settings.data.pushDevices > 1 ? "s" : ""}.</span></span></span>
          <Switch checked={settings.data.pushEnabled} disabled={update.isPending} onCheckedChange={pushEnabled => update.mutate({ pushEnabled })} aria-label="Push sur tous mes appareils" />
        </label>}
        <label className={row}>
          <span className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-primary" /><span><span className="block text-sm font-bold">E-mail pour les messages non lus</span><span className="text-xs leading-5 text-muted-foreground">Un récapitulatif quelques minutes après un message resté non lu, au plus une fois par heure et par discussion.</span></span></span>
          <Switch checked={settings.data.emailEnabled} disabled={update.isPending} onCheckedChange={emailEnabled => update.mutate({ emailEnabled })} aria-label="E-mail pour les messages non lus" />
        </label>
      </div>}
    </DialogContent>
  </Dialog>;
}

// ---------------------------------------------------------------------------
// Informations de la discussion (profil, canal, membres, sourdine)
// ---------------------------------------------------------------------------

export function ConversationInfo({ conversationId, onClose, onLeft }: { conversationId: number; onClose: () => void; onLeft: () => void }) {
  const { user } = useAuth();
  const messaging = useMessaging();
  const utils = trpc.useUtils();
  const detail = trpc.messages.conversation.useQuery({ conversationId });
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const refresh = () => { void utils.messages.conversation.invalidate({ conversationId }); void utils.messages.conversations.invalidate(); };
  const update = trpc.messages.updateChannel.useMutation({ onSuccess: () => { refresh(); setEditing(false); toast.success("Canal mis à jour."); }, onError: error => toast.error(error.message) });
  const removeMember = trpc.messages.removeMember.useMutation({ onSuccess: refresh, onError: error => toast.error(error.message) });
  const setRole = trpc.messages.setRole.useMutation({ onSuccess: refresh, onError: error => toast.error(error.message) });
  const mute = trpc.messages.setMuted.useMutation({ onSuccess: result => { refresh(); toast.success(result.muted ? "Discussion mise en sourdine." : "Notifications réactivées."); }, onError: error => toast.error(error.message) });
  const leave = trpc.messages.leave.useMutation({ onSuccess: () => { void utils.messages.conversations.invalidate(); toast.success("Vous avez quitté le canal."); onLeft(); }, onError: error => toast.error(error.message) });
  const data = detail.data;
  if (!data) return <div className="flex flex-1 items-center justify-center"><Loader2 className="size-5 animate-spin text-muted-foreground" /></div>;
  const roleLabel = { owner: "Propriétaire", admin: "Admin", member: "" } as const;

  return <aside aria-label="Informations de la discussion" className="chat-plain flex min-h-0 flex-1 flex-col bg-card">
    <header className="flex shrink-0 items-center gap-2 border-b border-border/70 px-3 py-2.5"><button type="button" onClick={onClose} aria-label="Fermer les informations" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary"><X className="size-5" /></button><p className="text-sm font-extrabold">{data.kind === "direct" ? "Infos du contact" : "Infos du canal"}</p></header>
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="flex flex-col items-center px-5 pb-5 pt-6 text-center">
        {conversationAvatar(data, data.peer ? messaging.isOnline(data.peer.userId, data.peerOnline) : false, 96)}
        {editing ? <div className="mt-4 w-full space-y-2 text-left">
          <input value={title} maxLength={CHANNEL_TITLE_MAX} onChange={event => setTitle(event.target.value)} aria-label="Nom du canal" className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm font-bold outline-none focus:border-primary" />
          <textarea value={description} maxLength={CHANNEL_DESCRIPTION_MAX} onChange={event => setDescription(event.target.value)} rows={3} aria-label="Description du canal" className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
          <div className="flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)} className="flex-1 rounded-lg">Annuler</Button><Button type="button" size="sm" disabled={title.trim().length < 2 || update.isPending} onClick={() => update.mutate({ conversationId, title, description: description || null })} className="flex-1 rounded-lg">Enregistrer</Button></div>
        </div> : <>
          <h2 className="mt-4 flex max-w-full items-center justify-center gap-1.5 text-lg font-extrabold"><ConversationTitle conversation={data} />{data.kind === "official" && <BadgeCheck className="size-5 text-primary" />}</h2>
          {data.description && <p className="mt-1 text-sm leading-6 text-muted-foreground">{data.description}</p>}
          <p className="mt-2 text-xs text-muted-foreground">{data.kind === "direct" ? (data.peer?.kind === "company" ? "Entreprise" : "Candidat") : data.kind === "official" ? `Canal officiel · ${data.memberCount} membres` : `Canal · ${data.memberCount} membre${data.memberCount > 1 ? "s" : ""}`}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {data.peer?.profileHref && <Button asChild size="sm" variant="outline" className="rounded-full"><Link href={data.peer.profileHref}><UserRound className="mr-1.5 size-4" />Voir le profil</Link></Button>}
            {data.kind === "channel" && data.canManage && <><Button type="button" size="sm" variant="outline" onClick={() => setInviteOpen(true)} className="rounded-full"><UserPlus className="mr-1.5 size-4" />Inviter</Button><Button type="button" size="sm" variant="outline" onClick={() => { setTitle(data.title); setDescription(data.description ?? ""); setEditing(true); }} className="rounded-full">Modifier</Button></>}
          </div>
        </>}
      </div>
      <label className="mx-4 mb-3 flex items-center justify-between gap-3 rounded-2xl bg-secondary/60 px-4 py-3 text-xs"><span className="flex items-center gap-3"><BellOff className="size-4 shrink-0 text-muted-foreground" /><span><span className="block font-bold text-foreground">Mettre en sourdine</span><span className="text-muted-foreground">Aucune notification pour cette discussion.</span></span></span><Switch checked={data.muted} disabled={mute.isPending} onCheckedChange={muted => mute.mutate({ conversationId, muted })} /></label>
      {data.kind === "channel" && data.canManage && <label className="mx-4 mb-4 flex items-center justify-between gap-3 rounded-2xl bg-secondary/60 px-4 py-3 text-xs"><span><span className="block font-bold text-foreground">Canal d’annonces</span><span className="text-muted-foreground">Seuls les administrateurs publient.</span></span><Switch checked={data.adminsOnly} disabled={update.isPending} onCheckedChange={adminsOnly => update.mutate({ conversationId, adminsOnly })} /></label>}
      {data.kind === "channel" && <section className="border-t border-border/70 px-2 py-3">
        <p className="px-3 pb-2 text-xs font-extrabold uppercase tracking-[.1em] text-muted-foreground">{data.memberCount} membre{data.memberCount > 1 ? "s" : ""}</p>
        <ul>{data.members.map(member => <li key={member.userId} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-secondary/50">
          <ChatAvatar kind="person" name={member.name} photoUrl={member.photoUrl} online={messaging.isOnline(member.userId, member.online)} size={38} />
          <span className="min-w-0 flex-1">{member.userId === user?.id ? <span className="block text-sm font-bold">Vous</span> : <PersonName person={member} nameClassName="text-sm font-bold" />}<span className="block truncate text-xs text-muted-foreground">{member.subtitle || (member.kind === "company" ? "Entreprise" : "Candidat")}</span></span>
          {roleLabel[member.role] && <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold text-primary">{roleLabel[member.role]}</span>}
          {data.canManage && member.userId !== user?.id && member.role !== "owner" && <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild><button type="button" aria-label={`Actions pour ${member.name}`} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary"><ChevronDown className="size-4" /></button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {data.role === "owner" && <DropdownMenuItem onSelect={() => setRole.mutate({ conversationId, userId: member.userId, role: member.role === "admin" ? "member" : "admin" })}>{member.role === "admin" ? "Retirer le rôle admin" : "Nommer administrateur"}</DropdownMenuItem>}
              <DropdownMenuItem onSelect={() => removeMember.mutate({ conversationId, userId: member.userId })} className="text-destructive focus:text-destructive">Retirer du canal</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>}
        </li>)}</ul>
      </section>}
      {data.kind === "channel" && <div className="border-t border-border/70 p-4"><Button type="button" variant="outline" disabled={leave.isPending} onClick={() => { if (window.confirm(data.role === "owner" ? "Quitter ce canal ? La propriété passera à un autre membre." : "Quitter ce canal ?")) leave.mutate({ conversationId }); }} className="w-full rounded-xl border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"><LogOut className="mr-1.5 size-4" />Quitter le canal</Button></div>}
    </div>
    {data.kind === "channel" && <InviteDialog conversationId={conversationId} existingIds={data.members.map(member => member.userId)} open={inviteOpen} onOpenChange={setInviteOpen} />}
  </aside>;
}
