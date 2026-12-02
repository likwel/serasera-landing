import { useAuth } from "@/_core/hooks/useAuth";
import { previewText, startMessagingSocket, stopMessagingSocket, subscribeMessaging, sendMessagingEvent, type ChatMessage } from "@/lib/messaging-client";
import { trpc } from "@/lib/trpc";
import type { MessagingServerEvent } from "@shared/messaging";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * Messagerie en temps réel : la socket alimente directement les caches (nouveaux messages,
 * lectures, suppressions), signale qui écrit et qui est en ligne, et notifie les messages reçus
 * hors de la discussion affichée. Expose l’ouverture de la fenêtre d’aperçu (bulle).
 */

export const MESSAGE_PAGE_SIZE = 40;
const TYPING_MS = 4500;

type Typing = { userId: number; name: string; until: number };

type MessagingContextValue = {
  enabled: boolean;
  previewOpen: boolean;
  previewConversationId: number | null;
  openPreview: (conversationId?: number | null) => void;
  closePreview: () => void;
  /** Discussion affichée et lisible à l’écran (pas de notification, lecture automatique). */
  setVisibleConversation: (conversationId: number | null) => void;
  typingIn: (conversationId: number) => Typing[];
  isOnline: (userId: number, fallback?: boolean) => boolean;
  notifyTyping: (conversationId: number) => void;
};

const MessagingContext = createContext<MessagingContextValue | null>(null);

const DISABLED: MessagingContextValue = {
  enabled: false, previewOpen: false, previewConversationId: null,
  openPreview: () => undefined, closePreview: () => undefined, setVisibleConversation: () => undefined,
  typingIn: () => [], isOnline: (_userId, fallback = false) => fallback, notifyTyping: () => undefined,
};

export function useMessaging() {
  return useContext(MessagingContext) ?? DISABLED;
}

export function MessagingProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewConversationId, setPreviewConversationId] = useState<number | null>(null);
  const [typing, setTyping] = useState<Record<number, Typing[]>>({});
  const [presence, setPresence] = useState<Record<number, boolean>>({});
  const visibleConversation = useRef<number | null>(null);
  const userId = user?.id ?? null;

  /** Ajoute un message à la première page (la plus récente) d’une discussion déjà chargée. */
  const appendMessage = useCallback((message: ChatMessage) => {
    utils.messages.messages.setInfiniteData({ conversationId: message.conversationId, limit: MESSAGE_PAGE_SIZE }, data => {
      if (!data?.pages.length) return data;
      if (data.pages.some(page => page.messages.some(item => item.id === message.id))) return data;
      const [first, ...rest] = data.pages;
      return { ...data, pages: [{ ...first, messages: [...first.messages, message] }, ...rest] };
    });
  }, [utils]);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;
    startMessagingSocket();
    const handle = async (event: MessagingServerEvent) => {
      switch (event.type) {
        case "connected":
          void utils.messages.conversations.invalidate();
          void utils.messages.summary.invalidate();
          return;
        case "message:new": {
          void utils.messages.conversations.invalidate();
          if (event.senderUserId === userId) return;
          void utils.messages.summary.invalidate();
          setTyping(current => current[event.conversationId] ? { ...current, [event.conversationId]: current[event.conversationId].filter(item => item.userId !== event.senderUserId) } : current);
          const message = await utils.messages.message.fetch({ messageId: event.messageId }).catch(() => null);
          if (!message) return;
          appendMessage(message);
          const muted = utils.messages.conversations.getData()?.find(item => item.id === event.conversationId)?.muted;
          const visible = visibleConversation.current === event.conversationId && document.visibilityState === "visible";
          if (!visible && !muted && message.kind !== "system") {
            const title = message.sender?.name ?? "Nouveau message";
            const body = previewText({ ...message, body: message.body || (message.sharedPost ? "🔗 Publication partagée" : "") }).slice(0, 120);
            // Onglet en arrière-plan : notification du système si elle est autorisée, sinon une bannière.
            if (document.visibilityState !== "visible" && typeof Notification !== "undefined" && Notification.permission === "granted") {
              const notification = new Notification(title, { body, tag: `conversation-${event.conversationId}`, icon: "/apple-touch-icon.png" });
              notification.onclick = () => { window.focus(); setPreviewConversationId(event.conversationId); setPreviewOpen(true); notification.close(); };
            }
            toast(title, {
              id: `message-${event.conversationId}`,
              description: body,
              action: { label: "Ouvrir", onClick: () => { setPreviewConversationId(event.conversationId); setPreviewOpen(true); } },
            });
          }
          return;
        }
        case "message:updated": {
          // Modification ou réaction : le message est relu et remplacé dans le fil.
          const message = await utils.messages.message.fetch({ messageId: event.messageId }, { staleTime: 0 }).catch(() => null);
          if (!message) return;
          utils.messages.messages.setInfiniteData({ conversationId: event.conversationId, limit: MESSAGE_PAGE_SIZE }, data => data && ({
            ...data, pages: data.pages.map(page => ({ ...page, messages: page.messages.map(item => item.id === message.id ? message : item) })),
          }));
          void utils.messages.conversations.invalidate();
          return;
        }
        case "message:deleted":
          utils.messages.messages.setInfiniteData({ conversationId: event.conversationId, limit: MESSAGE_PAGE_SIZE }, data => data && ({
            ...data, pages: data.pages.map(page => ({ ...page, messages: page.messages.map(item => item.id === event.messageId ? { ...item, deleted: true, body: "", attachment: null } : item) })),
          }));
          void utils.messages.conversations.invalidate();
          return;
        case "read":
          if (event.userId === userId) {
            void utils.messages.summary.invalidate();
            void utils.messages.conversations.invalidate();
          } else void utils.messages.conversation.invalidate({ conversationId: event.conversationId });
          return;
        case "conversation:updated":
          void utils.messages.conversations.invalidate();
          void utils.messages.summary.invalidate();
          void utils.messages.conversation.invalidate({ conversationId: event.conversationId });
          return;
        case "typing":
          setTyping(current => ({ ...current, [event.conversationId]: [...(current[event.conversationId] ?? []).filter(item => item.userId !== event.userId), { userId: event.userId, name: event.name, until: Date.now() + TYPING_MS }] }));
          return;
        case "presence":
          setPresence(current => ({ ...current, [event.userId]: event.online }));
          return;
      }
    };
    const unsubscribe = subscribeMessaging(event => { void handle(event); });
    return () => { unsubscribe(); stopMessagingSocket(); };
  }, [appendMessage, isAuthenticated, userId, utils]);

  // Les indicateurs « en train d’écrire » expirent d’eux-mêmes.
  useEffect(() => {
    if (!Object.keys(typing).length) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setTyping(current => {
        let changed = false;
        const next: Record<number, Typing[]> = {};
        for (const [key, list] of Object.entries(current)) {
          const alive = list.filter(item => item.until > now);
          if (alive.length !== list.length) changed = true;
          if (alive.length) next[Number(key)] = alive;
        }
        return changed ? next : current;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [typing]);

  const lastTypingSent = useRef<Record<number, number>>({});
  const value = useMemo<MessagingContextValue>(() => ({
    enabled: isAuthenticated,
    previewOpen,
    previewConversationId,
    openPreview: conversationId => { setPreviewConversationId(conversationId ?? null); setPreviewOpen(true); },
    closePreview: () => setPreviewOpen(false),
    setVisibleConversation: conversationId => { visibleConversation.current = conversationId; },
    typingIn: conversationId => typing[conversationId] ?? [],
    isOnline: (id, fallback = false) => presence[id] ?? fallback,
    notifyTyping: conversationId => {
      const now = Date.now();
      if (now - (lastTypingSent.current[conversationId] ?? 0) < 2000) return;
      lastTypingSent.current[conversationId] = now;
      sendMessagingEvent({ type: "typing", conversationId });
    },
  }), [isAuthenticated, presence, previewConversationId, previewOpen, typing]);

  return <MessagingContext.Provider value={value}>{children}</MessagingContext.Provider>;
}
