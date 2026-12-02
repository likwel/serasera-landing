import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { trpc } from "@/lib/trpc";
import { APPLICATION_DOCUMENT_MAX_BYTES, APPLICATION_FILE_MIME_TYPES, DEFAULT_JOB_REQUIRED_DOCUMENTS, applicationDocumentLabel, isApplicationFileMimeType, type JobRequiredDocumentKind } from "@shared/application-files";
import { cn } from "@/lib/utils";
import { AccentTitle, HERO_TEXT_CLASS, HERO_TITLE_CLASS, HeroBand } from "@/components/HeroBand";
import { ArrowRight, Check, FileCheck2, Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import React, { ChangeEvent, useEffect, useId, useState } from "react";
import { toast } from "sonner";

type SelectedDocument = { originalName: string; dataUrl: string };
type ApplicationTarget = { id: number; title: string; requiredDocuments?: JobRequiredDocumentKind[]; requiresSalaryExpectation?: boolean };

const MAX_FILE_LABEL = "5 Mo";
const DOCUMENT_HELP: Record<JobRequiredDocumentKind, string> = {
  cv: "Présentez votre parcours et vos expériences.",
  cover_letter: "Joignez votre lettre de motivation en fichier.",
  cin: "Ajoutez une copie lisible de votre CIN ou pièce d’identité.",
  diploma: "Ajoutez le diplôme demandé par l’entreprise.",
  certificate: "Ajoutez le certificat demandé par l’entreprise.",
  attestation: "Ajoutez l’attestation demandée par l’entreprise.",
  other: "Ajoutez le document complémentaire demandé par l’entreprise.",
};

function toDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire ce fichier."));
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Impossible de lire ce fichier."));
    reader.readAsDataURL(file);
  });
}

async function readDocument(file: File): Promise<SelectedDocument> {
  if (!isApplicationFileMimeType(file.type)) throw new Error("Format non pris en charge. Utilisez PDF, Word, PNG, JPEG ou WebP.");
  if (!file.size || file.size > APPLICATION_DOCUMENT_MAX_BYTES) throw new Error(`Chaque fichier doit peser au maximum ${MAX_FILE_LABEL}.`);
  return { originalName: file.name.slice(0, 260), dataUrl: await toDataUrl(file) };
}

function DocumentRow({ document, label, onRemove }: { document: SelectedDocument; label: string; onRemove: () => void }) {
  return <div className="flex min-w-0 items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[.07] px-3 py-2.5"><span className="check-pop grid size-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-3.5" strokeWidth={3} /></span><p className="min-w-0 flex-1 truncate text-xs font-bold" title={document.originalName}>{label} · {document.originalName}</p><Button type="button" variant="ghost" size="icon" onClick={onRemove} className="size-7 shrink-0 rounded-lg text-muted-foreground hover:text-destructive" aria-label={`Retirer ${label}`}><Trash2 className="size-3.5" /></Button></div>;
}

export function ApplicationSheet({ job, onOpenChange }: { job: ApplicationTarget | null; onOpenChange: (open: boolean) => void }) {
  const [documents, setDocuments] = useState<Partial<Record<JobRequiredDocumentKind, SelectedDocument>>>({});
  const [message, setMessage] = useState("");
  const [salaryExpectation, setSalaryExpectation] = useState("");
  const inputPrefix = useId();
  const requiredDocuments = job?.requiredDocuments ?? DEFAULT_JOB_REQUIRED_DOCUMENTS;
  const missingDocuments = requiredDocuments.filter(kind => !documents[kind]);
  const addedCount = requiredDocuments.length - missingDocuments.length;
  const progress = requiredDocuments.length ? Math.round((addedCount / requiredDocuments.length) * 100) : 100;
  const [dragKind, setDragKind] = useState<JobRequiredDocumentKind | null>(null);
  const apply = trpc.jobs.applyToJob.useMutation({
    onSuccess: result => {
      const delivery = result.emailDeliveryDetails;
      if (result.emailDelivery === "sent") toast.success("Le relais e-mail a accepté votre candidature et votre copie. Vérifiez vos indésirables si nécessaire.");
      else if (delivery?.recruiter === "accepted") toast.warning("Votre candidature est enregistrée et acceptée par le relais pour le recruteur, mais votre copie n’a pas été acceptée. Vérifiez vos indésirables ou contactez l’entreprise.");
      else if (delivery?.candidate === "accepted") toast.warning("Votre candidature est enregistrée et votre copie a été acceptée par le relais, mais l’e-mail du recruteur n’a pas été accepté. Contactez l’entreprise par un autre moyen.");
      else toast.warning("Votre candidature est enregistrée. Le relais e-mail n’a confirmé aucun des deux envois pour le moment.");
      onOpenChange(false);
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => { setDocuments({}); setMessage(""); setSalaryExpectation(""); }, [job?.id]);
  const open = Boolean(job);
  const processOne = async (kind: JobRequiredDocumentKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    await addFile(kind, file);
  };
  const addFile = async (kind: JobRequiredDocumentKind, file: File) => {
    try {
      const document = await readDocument(file);
      setDocuments(current => ({ ...current, [kind]: document }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Fichier invalide.");
    }
  };
  const submit = () => {
    if (!job) return;
    if (missingDocuments.length) return toast.error(`Dossier incomplet : ${missingDocuments.map(applicationDocumentLabel).join(", ")} requis.`);
    const normalizedSalaryExpectation = salaryExpectation.trim() ? Number(salaryExpectation) : undefined;
    if (job.requiresSalaryExpectation && (!Number.isFinite(normalizedSalaryExpectation) || normalizedSalaryExpectation! < 0)) return toast.error("Indiquez votre prétention salariale pour cette offre.");
    const supplementaryKinds = ["diploma", "certificate", "attestation", "other"] as const;
    apply.mutate({
      jobId: job.id,
      cv: documents.cv,
      message: message.trim() || undefined,
      coverLetterFile: documents.cover_letter,
      attachments: supplementaryKinds.flatMap(kind => documents[kind] ? [{ kind, document: documents[kind]! }] : []),
      salaryExpectation: normalizedSalaryExpectation,
    });
  };

  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="sheet-close-light flex max-h-[92dvh] flex-col gap-0 overflow-hidden rounded-t-[28px] border-border bg-card p-0 sm:inset-y-5 sm:right-5 sm:left-auto sm:max-h-none sm:w-[580px] sm:rounded-[28px] sm:border">
      <SheetHeader className="shrink-0 gap-0 p-0 text-left">
        <HeroBand eyebrow="Candidature directe" className="pb-5 pr-12 sm:pb-6 sm:pr-14">
        <SheetTitle className={cn(HERO_TITLE_CLASS, "break-words text-xl sm:text-2xl")}><AccentTitle text={`Postuler à ${job?.title ?? "cette offre"}`} accent={job?.title} /></SheetTitle>
        <SheetDescription className={HERO_TEXT_CLASS}>Joignez toutes les pièces demandées par l’entreprise avant d’envoyer votre candidature.</SheetDescription>
        {requiredDocuments.length > 0 && <div className="mt-3" aria-label={`Dossier : ${addedCount} pièce${addedCount > 1 ? "s" : ""} sur ${requiredDocuments.length}`}>
          <div className="flex items-end justify-between text-[11px] font-extrabold text-white/90"><span>Dossier</span><span><span className="font-numeric text-[22px] leading-none [--title-accent:#fff]">{addedCount}</span><span className="mx-1 text-white/70">sur</span><span className="font-numeric text-sm [--title-accent:rgb(255_255_255_/_0.8)]">{requiredDocuments.length}</span></span></div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ width: `${progress}%` }} /></div>
        </div>}
        </HeroBand>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
        <section className="rounded-2xl border border-primary/15 bg-primary/[.025] p-3.5">
          <div className="grid gap-1.5"><p className="text-sm font-extrabold">Dossier exigé <span className="text-primary">*</span></p><p className="text-sm leading-5 text-muted-foreground">Cette offre requiert les pièces suivantes. Toutes doivent être jointes pour envoyer votre candidature.</p><p className="text-xs leading-4 font-bold text-muted-foreground">Formats acceptés : PDF, Word ou image · {MAX_FILE_LABEL} maximum par fichier.</p></div>
          {requiredDocuments.length === 0 ? <p className="mt-3 rounded-xl border border-border/75 bg-background/70 px-3 py-2.5 text-xs leading-5 text-muted-foreground">Aucune pièce n’est obligatoire pour cette offre. Vous pouvez envoyer votre candidature avec votre message.</p> : <div className="mt-3 space-y-2.5">{requiredDocuments.map(kind => {
            const document = documents[kind];
            const label = applicationDocumentLabel(kind);
            const inputId = `${inputPrefix}-${kind}`;
            return <article key={kind} className={cn("rounded-xl border p-3 transition-colors duration-300", document ? "border-emerald-500/30 bg-emerald-500/[.03]" : "border-border/80 bg-background/75")}><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-extrabold">{label} <span className="text-primary">*</span></p><p className="mt-0.5 text-xs leading-5 text-muted-foreground">{DOCUMENT_HELP[kind]}</p></div>{document ? <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">Ajouté</span> : <span className="rounded-full bg-amber-500/10 px-2 py-1 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">Requis</span>}</div>{document ? <div className="mt-2"><DocumentRow document={document} label={label} onRemove={() => setDocuments(current => ({ ...current, [kind]: undefined }))} /></div> : <label htmlFor={inputId}
              onDragOver={event => { event.preventDefault(); setDragKind(kind); }} onDragLeave={() => setDragKind(current => current === kind ? null : current)}
              onDrop={event => { event.preventDefault(); setDragKind(null); const file = event.dataTransfer.files?.[0]; if (file) void addFile(kind, file); }}
              className={cn("group mt-2 flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed px-3 py-3.5 text-xs font-bold text-primary transition-[background-color,border-color,transform] duration-200 hover:-translate-y-px hover:bg-primary/[.08]", dragKind === kind ? "scale-[1.01] border-primary bg-primary/[.1]" : "border-primary/35 bg-primary/[.025]")}>
              <span className="grid size-8 place-items-center rounded-full bg-primary/10 transition-transform duration-200 group-hover:-translate-y-0.5"><Upload className="size-3.5" /></span>
              <span>Importer {label.toLocaleLowerCase("fr-FR")}<span className="block text-[10.5px] font-semibold text-muted-foreground">ou glissez le fichier ici</span></span>
              <input id={inputId} type="file" accept={APPLICATION_FILE_MIME_TYPES.join(",")} className="sr-only" onChange={event => void processOne(kind, event)} />
            </label>}</article>;
          })}</div>}
        </section>

        {job?.requiresSalaryExpectation && <section className="rounded-2xl border border-primary/15 bg-primary/[.025] p-3.5"><label htmlFor={`${inputPrefix}-salary`} className="text-sm font-extrabold">Prétention salariale <span className="text-primary">*</span></label><p className="mt-1 text-xs leading-5 text-muted-foreground">L’entreprise demande cette information pour étudier votre candidature. Indiquez votre montant attendu en ariary (MGA).</p><div className="relative mt-3"><input id={`${inputPrefix}-salary`} type="number" min="0" step="1" inputMode="numeric" value={salaryExpectation} onChange={event => setSalaryExpectation(event.target.value)} placeholder="Ex. 1 500 000" className="h-11 w-full rounded-xl border border-input bg-background px-3 pr-14 text-sm font-bold outline-none placeholder:font-normal placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" /><span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-xs font-extrabold text-muted-foreground">MGA</span></div></section>}

        <section><label className="text-sm font-extrabold">Message de candidature <span className="font-medium text-muted-foreground">(facultatif)</span></label><textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={3000} placeholder="Écrivez quelques lignes pour accompagner votre candidature…" className="mt-2 min-h-28 w-full resize-y rounded-2xl border border-input bg-background px-3 py-3 text-sm leading-6 outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15" /><p className="mt-1.5 flex items-start justify-between gap-3 text-xs leading-5 text-muted-foreground"><span>Un message complète votre dossier, mais ne remplace pas une lettre de motivation demandée en fichier.</span><span aria-live="polite" className={cn("shrink-0", message.length > 2800 && "text-amber-700 dark:text-amber-300")}><span className="font-numeric text-[13px]">{message.length.toLocaleString("fr-FR")}</span> / 3 000</span></p></section>

        <div className="rounded-xl bg-secondary/70 p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mr-1.5 inline size-3.5 text-primary" />Les documents sont transmis directement par e-mail à l’entreprise qui a publié cette offre. Vous recevrez une copie de votre candidature.</div>
      </div>

      <div className="shrink-0 border-t border-border/70 bg-card/95 px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-6">
        {missingDocuments.length > 0 && <p className="mb-2 text-xs font-bold text-amber-700 dark:text-amber-300">Dossier incomplet : {missingDocuments.map(applicationDocumentLabel).join(", ")} requis.</p>}
        <Button type="button" onClick={submit} disabled={missingDocuments.length > 0 || (job?.requiresSalaryExpectation === true && (!salaryExpectation.trim() || !Number.isFinite(Number(salaryExpectation)) || Number(salaryExpectation) < 0)) || apply.isPending} className="h-12 w-full rounded-xl font-bold">{apply.isPending ? <><Loader2 className="mr-2 size-4 animate-spin" />Envoi sécurisé…</> : <><FileCheck2 className="mr-2 size-4" />Envoyer ma candidature<ArrowRight className="ml-1 size-4" /></>}</Button>
      </div>
    </SheetContent>
  </Sheet>;
}
