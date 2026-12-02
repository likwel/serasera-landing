import { AccentTitle } from "@/components/HeroBand";
import { ChatAvatar, PersonName } from "@/components/messaging/ChatParts";
import { useMessaging } from "@/components/messaging/MessagingProvider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { readFileAsDataUrl, type Person } from "@/lib/messaging-client";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { MESSAGE_MAX_LENGTH } from "@shared/messaging";
import { Check, ImageIcon, Loader2, Search, Send } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

/**
 * Partage d’une publication (offre ou annonce) dans une ou plusieurs discussions : aperçu de la
 * publication dans le message, petit mot facultatif, et image de la carte jointe si souhaité.
 */
export default function ShareToChatDialog({ open, onOpenChange, post, buildImage, attachImageByDefault = false }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: { kind: "job" | "announcement" | "product"; id: number; title: string };
  buildImage?: () => Promise<Blob>;
  attachImageByDefault?: boolean;
}) {
  const messaging = useMessaging();
  const utils = trpc.useUtils();
  const conversations = trpc.messages.conversations.useQuery(undefined, { enabled: open });
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const people = trpc.messages.people.useQuery({ query: term }, { enabled: open && term.length >= 1, staleTime: 30_000 });
  const [selectedConversations, setSelectedConversations] = useState<number[]>([]);
  const [selectedPeople, setSelectedPeople] = useState<Person[]>([]);
  const [note, setNote] = useState("");
  const [attachImage, setAttachImage] = useState(attachImageByDefault);
  const [sending, setSending] = useState(false);
  const startDirect = trpc.messages.startDirect.useMutation();
  const send = trpc.messages.send.useMutation();

  useEffect(() => { if (open) { setQuery(""); setTerm(""); setSelectedConversations([]); setSelectedPeople([]); setNote(""); setAttachImage(attachImageByDefault); } }, [open, attachImageByDefault]);
  useEffect(() => { const timer = window.setTimeout(() => setTerm(query.trim()), 250); return () => window.clearTimeout(timer); }, [query]);

  const normalized = query.trim().toLowerCase();
  const targets = useMemo(() => (conversations.data ?? []).filter(item => item.canPost && (!normalized || item.title.toLowerCase().includes(normalized))), [conversations.data, normalized]);
  const directPeers = new Set((conversations.data ?? []).map(item => item.peer?.userId).filter(Boolean));
  const extraPeople = (people.data ?? []).filter(person => !directPeers.has(person.userId));
  const count = selectedConversations.length + selectedPeople.length;

  const share = async () => {
    setSending(true);
    try {
      let attachment: { name: string; dataUrl: string } | undefined;
      if (attachImage && buildImage) {
        const blob = await buildImage();
        const slug = post.title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "publication";
        attachment = { name: `serasera-${slug}.png`, dataUrl: await readFileAsDataUrl(new File([blob], `${slug}.png`, { type: blob.type || "image/png" })) };
      }
      const ids = [...selectedConversations];
      for (const person of selectedPeople) ids.push((await startDirect.mutateAsync({ userId: person.userId })).conversationId);
      const unique = Array.from(new Set(ids));
      for (const conversationId of unique) await send.mutateAsync({ conversationId, body: note.trim() || undefined, sharedPost: { kind: post.kind, id: post.id }, attachment });
      void utils.messages.conversations.invalidate();
      onOpenChange(false);
      const what = post.kind === "product" ? "Produit" : "Publication";
      toast.success(unique.length > 1 ? `${what} envoyé${post.kind === "product" ? "" : "e"} dans ${unique.length} discussions.` : `${what} envoyé${post.kind === "product" ? "" : "e"}.`, unique.length === 1 ? { action: { label: "Ouvrir", onClick: () => messaging.openPreview(unique[0]) } } : undefined);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Le partage n’a pas abouti.");
    } finally {
      setSending(false);
    }
  };

  const checkbox = (checked: boolean) => <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", checked ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{checked && <Check className="size-3" strokeWidth={3} />}</span>;

  return <Dialog open={open} onOpenChange={value => { if (!sending) onOpenChange(value); }}>
    <DialogContent data-testid="share-to-chat-dialog" className="max-h-[calc(100dvh-1.5rem)] gap-3 overflow-y-auto rounded-[22px] p-5 sm:max-w-md">
      <DialogTitle className="font-display text-xl font-extrabold tracking-[-.03em]"><AccentTitle text="Envoyer dans une discussion" /></DialogTitle>
      <DialogDescription className="line-clamp-2">« {post.title} »</DialogDescription>
      <label className="relative block">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input autoFocus type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Discussion, canal ou membre…" aria-label="Rechercher une discussion ou un membre" className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      </label>
      <ul className="max-h-[min(40dvh,300px)] min-h-[110px] overflow-y-auto">
        {conversations.isLoading ? <li className="flex justify-center py-6"><Loader2 className="size-5 animate-spin text-muted-foreground" /></li> : <>
          {targets.map(item => {
            const checked = selectedConversations.includes(item.id);
            return <li key={item.id}><button type="button" role="checkbox" aria-checked={checked} onClick={() => setSelectedConversations(current => checked ? current.filter(id => id !== item.id) : [...current, item.id])} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-secondary/70">
              <ChatAvatar kind={item.kind === "direct" ? "direct" : item.kind} name={item.title} photoUrl={item.photoUrl} color={item.avatarColor} size={38} />
              <span className="min-w-0 flex-1">{item.peer ? <PersonName person={item.peer} nameClassName="text-sm font-bold" /> : <span className="block truncate text-sm font-bold">{item.title}</span>}<span className="block truncate text-xs text-muted-foreground">{item.kind === "channel" ? `Canal · ${item.memberCount} membres` : item.subtitle || "Discussion privée"}</span></span>
              {checkbox(checked)}
            </button></li>;
          })}
          {extraPeople.length > 0 && <li className="px-2 pb-1 pt-2 text-[11px] font-extrabold uppercase tracking-[.1em] text-muted-foreground">Autres membres</li>}
          {extraPeople.map(person => {
            const checked = selectedPeople.some(item => item.userId === person.userId);
            return <li key={`person-${person.userId}`}><button type="button" role="checkbox" aria-checked={checked} onClick={() => setSelectedPeople(current => checked ? current.filter(item => item.userId !== person.userId) : [...current, person])} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-secondary/70">
              <ChatAvatar kind="person" name={person.name} photoUrl={person.photoUrl} online={person.online} size={38} />
              <span className="min-w-0 flex-1"><PersonName person={person} nameClassName="text-sm font-bold" /><span className="block truncate text-xs text-muted-foreground">{person.kind === "company" ? "Entreprise" : "Candidat"}{person.subtitle ? ` · ${person.subtitle}` : ""}</span></span>
              {checkbox(checked)}
            </button></li>;
          })}
          {!targets.length && !extraPeople.length && <li className="py-6 text-center text-xs text-muted-foreground">{normalized ? "Aucune discussion ni membre trouvé." : "Aucune discussion : recherchez un membre."}</li>}
        </>}
      </ul>
      <textarea value={note} maxLength={MESSAGE_MAX_LENGTH} onChange={event => setNote(event.target.value)} rows={2} placeholder="Ajouter un message (facultatif)" aria-label="Message accompagnant la publication" className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
      {buildImage && <label className="flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-xs"><span className="flex items-center gap-2.5"><ImageIcon className="size-4 text-primary" /><span><span className="block font-bold text-foreground">Joindre l’image de la publication</span><span className="text-muted-foreground">La carte telle qu’elle s’affiche, en image.</span></span></span><Switch checked={attachImage} onCheckedChange={setAttachImage} /></label>}
      <Button type="button" disabled={!count || sending} onClick={() => void share()} className="h-10 rounded-xl font-bold">{sending ? <Loader2 className="mr-1.5 size-4 animate-spin" /> : <Send className="mr-1.5 size-4" />}Envoyer{count > 0 && <span key={count} className="check-pop font-numeric ml-2 [--title-accent:currentColor] grid h-6 min-w-6 place-items-center rounded-full bg-primary-foreground/20 px-1.5 text-[14px] leading-none">{count}</span>}</Button>
    </DialogContent>
  </Dialog>;
}
