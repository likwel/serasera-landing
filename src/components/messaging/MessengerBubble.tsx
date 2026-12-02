import { useAuth } from "@/_core/hooks/useAuth";
import { ChatView, ConversationList, NewConversationDialog } from "@/components/messaging/ChatParts";
import { useMessaging } from "@/components/messaging/MessagingProvider";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { Maximize2, MessageCircle, MessageCirclePlus, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";

/**
 * Bulle de messagerie (en bas à droite) : nombre de messages non lus, anneau animé quand il y en a,
 * et fenêtre d’aperçu (liste des discussions puis discussion) sans quitter la page en cours.
 * Masquée sur la page Messagerie.
 */
export default function MessengerBubble() {
  const { isAuthenticated } = useAuth();
  const messaging = useMessaging();
  const [location, setLocation] = useLocation();
  const summary = trpc.messages.summary.useQuery(undefined, { enabled: isAuthenticated, refetchInterval: 90_000, staleTime: 20_000 });
  const unread = summary.data?.unread ?? 0;
  const [view, setView] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef(unread);
  const [pop, setPop] = useState(0);

  useEffect(() => { if (unread > previous.current) setPop(value => value + 1); previous.current = unread; }, [unread]);
  useEffect(() => { if (messaging.previewOpen) setView(messaging.previewConversationId); }, [messaging.previewOpen, messaging.previewConversationId]);
  useEffect(() => {
    if (!messaging.previewOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.querySelector("[role=dialog][data-state=open]:not([data-messenger-panel])")) messaging.closePreview(); };
    window.addEventListener("keydown", onKey);
    requestAnimationFrame(() => panel.current?.focus());
    return () => window.removeEventListener("keydown", onKey);
  }, [messaging.previewOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMessagesPage = location === "/message" || location.startsWith("/message/");
  useEffect(() => { if (onMessagesPage) messaging.closePreview(); }, [onMessagesPage]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!isAuthenticated || onMessagesPage) return null;

  const openFull = (conversationId?: number | null) => { messaging.closePreview(); setLocation(conversationId ? `/message/${conversationId}` : "/message"); };
  const open = messaging.previewOpen;

  return <>
    {open && <div ref={panel} tabIndex={-1} role="dialog" aria-modal="false" aria-label="Aperçu de la messagerie" data-messenger-panel=""
      className="chat-bubble-in fixed inset-0 z-[80] flex flex-col overflow-hidden bg-card outline-none sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px] sm:rounded-[26px] sm:border sm:border-border/80 sm:shadow-[0_30px_70px_-24px_rgb(15_23_42_/_0.55)] lg:bottom-24">
      {view ? <ChatView key={view} conversationId={view} focusMessageId={focus} variant="compact" onBack={() => { setView(null); setFocus(null); }} onOpenFull={() => openFull(view)} onClose={messaging.closePreview} />
        : <>
          <header className="flex shrink-0 items-center gap-2 px-4 pb-2 pt-[max(0.9rem,env(safe-area-inset-top))]">
            <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary"><MessageCircle className="size-[18px]" /></span>
            <p className="flex-1 text-lg font-extrabold tracking-[-.02em]">Messages</p>
            <button type="button" onClick={() => setNewOpen(true)} aria-label="Nouvelle discussion" title="Nouvelle discussion" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"><MessageCirclePlus className="size-[18px]" /></button>
            <button type="button" onClick={() => openFull()} aria-label="Ouvrir la messagerie" title="Ouvrir la messagerie" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-primary"><Maximize2 className="size-4" /></button>
            <button type="button" onClick={messaging.closePreview} aria-label="Fermer" className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="size-5" /></button>
          </header>
          <ConversationList compact activeId={null} onSelect={(conversationId, messageId) => { setFocus(messageId ?? null); setView(conversationId); }} onNew={() => setNewOpen(true)} />
        </>}
    </div>}

    <button type="button" data-testid="messenger-bubble" onClick={() => open ? messaging.closePreview() : messaging.openPreview(null)} aria-expanded={open} aria-label={unread ? `Messagerie, ${unread} message${unread > 1 ? "s" : ""} non lu${unread > 1 ? "s" : ""}` : "Messagerie"}
      className={cn("group fixed right-4 z-[70] grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_16px_34px_-12px_color-mix(in_oklab,var(--primary)_75%,transparent)] transition-[transform,box-shadow] duration-200 hover:scale-105 active:scale-95 lg:right-6",
        "bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] lg:bottom-6", open && "max-sm:hidden", unread > 0 && !open && "messenger-fab-ring")}>
      <span className={cn("grid place-items-center transition-transform duration-300", open ? "rotate-90" : "group-hover:-rotate-6")}>{open ? <X className="size-6" /> : <MessageCircle className="size-6" strokeWidth={2.3} />}</span>
      {unread > 0 && !open && <span key={pop} data-testid="messenger-unread" className="chat-plain chat-badge-pop absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-background bg-rose-500 px-1.5 text-[11px] font-extrabold text-white tabular-nums">{unread > 99 ? "99+" : unread}</span>}
    </button>

    <NewConversationDialog open={newOpen} onOpenChange={setNewOpen} onCreated={conversationId => { messaging.openPreview(conversationId); setView(conversationId); }} />
  </>;
}
