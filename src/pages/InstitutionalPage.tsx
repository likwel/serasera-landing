import { ArrowLeft, ArrowUpRight, BadgeCheck, Building2, CalendarClock, Check, Clock, Download, Info, ListOrdered, Megaphone, MessageSquareText, Printer, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { generalTermsHighlights, generalTermsSections, LEGAL_LAST_UPDATED, legalNoticeSections, privacyHighlights, privacyPolicySections, type LegalSection } from "@/lib/legal-content";
import { Link, useLocation } from "wouter";
import { HeroChip, PageHero } from "@/components/PageHero";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type InstitutionalPageContent = {
  eyebrow: string;
  title: string;
  summary: string;
  icon: typeof Sparkles;
  sections: LegalSection[];
  note?: string;
  legalKind?: "terms" | "notice" | "privacy";
  /** L’essentiel de la page, en quelques points (pages juridiques). */
  highlights?: string[];
};

export const institutionalLinks = [
  { href: "/a-propos", label: "À propos" },
  { href: "/aide", label: "Aide" },
  { href: "/faq", label: "FAQ" },
  { href: "/accessibilite", label: "Accessibilité" },
  { href: "/conditions-generales", label: "Conditions générales" },
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/politique-confidentialite", label: "Politique de confidentialité" },
  { href: "/preferences-publicitaires", label: "Préférences Pubs" },
  { href: "/tarification", label: "Tarification" },
  { href: "/publicite", label: "Publicité" },
  { href: "/services-entreprises", label: "Services aux entreprises" },
  { href: "/telecharger-serasera", label: "Téléchargez l’appli Serasera" },
] as const;

const pageContents: Record<string, InstitutionalPageContent> = {
  "/a-propos": {
    eyebrow: "Serasera",
    title: "Des opportunités, ensemble",
    summary: "Serasera rapproche les talents, les entreprises et les organisations autour d’opportunités professionnelles utiles et accessibles.",
    icon: Sparkles,
    sections: [
      { title: "Notre mission", body: "Créer un espace de confiance où chaque publication peut devenir une rencontre professionnelle, une candidature ou une collaboration concrète." },
      { title: "Le Réseau", body: "Le fil réunit des emplois, stages, événements, formations et services pour rendre les parcours plus visibles et les échanges plus directs." },
      { title: "Une communauté responsable", body: "Nous encourageons des informations claires, des échanges respectueux et des opportunités présentées avec transparence." },
    ],
  },
  "/accessibilite": {
    eyebrow: "Engagement",
    title: "Accessibilité",
    summary: "Nous faisons évoluer Serasera pour que chacun puisse découvrir les opportunités et utiliser les fonctionnalités essentielles avec le moins de barrières possible.",
    icon: BadgeCheck,
    sections: [
      { title: "Conception inclusive", body: "Les parcours privilégient des contrastes lisibles, une structure cohérente, des libellés explicites et une navigation utilisable au clavier." },
      { title: "Expérience mobile", body: "Les pages principales sont conçues pour s’adapter aux petits écrans, afin de faciliter la consultation et la publication depuis un téléphone." },
      { title: "Nous signaler un obstacle", body: "Si un élément ne vous est pas accessible, contactez l’équipe Serasera avec la page concernée et une description du blocage rencontré." },
    ],
  },
  "/conditions-generales": {
    eyebrow: "Cadre d’utilisation",
    title: "Conditions générales d’utilisation",
    summary: "Les règles qui encadrent l’accès à Serasera, les comptes, les publications, les candidatures et la vie de la communauté.",
    icon: Scale,
    note: "Projet à relire avant usage juridique : les coordonnées complètes de l’éditeur, du responsable de publication, de l’hébergeur et du contact relatif aux données personnelles doivent être renseignées et validées par un professionnel du droit.",
    sections: generalTermsSections,
    legalKind: "terms",
    highlights: generalTermsHighlights,
  },
  "/mentions-legales": {
    eyebrow: "Identification de l’éditeur",
    title: "Mentions légales",
    summary: "Les informations d’identification de Serasera, de son responsable de publication, de son hébergement et de ses canaux de contact.",
    icon: Building2,
    note: "Les informations d’identification signalées dans cette page doivent être complétées et validées par l’éditeur avec un professionnel du droit avant toute version juridique définitive.",
    sections: legalNoticeSections,
    legalKind: "notice",
  },
  "/politique-confidentialite": {
    eyebrow: "Données personnelles",
    title: "Politique de confidentialité",
    summary: "La manière dont Serasera traite les données de compte, de profil, de candidature et de navigation pour fournir et sécuriser le service.",
    icon: ShieldCheck,
    note: "Projet à relire avant usage juridique : le responsable de traitement, les coordonnées de contact et les règles de conservation doivent être complétés et validés avant la version définitive.",
    sections: privacyPolicySections,
    legalKind: "privacy",
    highlights: privacyHighlights,
  },
  "/preferences-publicitaires": {
    eyebrow: "Votre expérience",
    title: "Préférences Pubs",
    summary: "Les contenus promotionnels Serasera sont pensés pour mettre en avant des opportunités ou des services professionnels pertinents sans perturber la lecture du Réseau.",
    icon: Scale,
    sections: [
      { title: "Ce que vous voyez", body: "Les espaces sponsorisés sont identifiés clairement afin de les distinguer des publications organiques du Réseau." },
      { title: "Vos préférences", body: "Les réglages de personnalisation publicitaire seront proposés depuis les paramètres de compte lorsque cette fonctionnalité sera disponible." },
      { title: "Une publicité responsable", body: "Nous privilégions des messages utiles pour l’emploi, la formation, les services et la visibilité des entreprises de la communauté." },
    ],
  },
  "/publicite": {
    eyebrow: "Visibilité",
    title: "Publicité sur Serasera",
    summary: "Présentez votre entreprise, une campagne de recrutement ou un service professionnel auprès d’une communauté engagée autour des opportunités.",
    icon: Megaphone,
    sections: [
      { title: "Formats identifiés", body: "Les emplacements sponsorisés permettent de présenter une offre ou une marque employeur dans un cadre clairement signalé aux utilisateurs." },
      { title: "Des messages pertinents", body: "Une campagne efficace met en avant une opportunité concrète, une information utile et une action simple pour les talents concernés." },
      { title: "Préparer votre campagne", body: "Rassemblez votre objectif, votre cible, votre message et l’opportunité à promouvoir avant de contacter l’équipe Serasera." },
    ],
  },
  "/services-entreprises": {
    eyebrow: "Partenaires",
    title: "Services aux entreprises",
    summary: "Serasera aide les organisations à publier leurs opportunités, rendre leur marque employeur visible et échanger avec des talents qualifiés.",
    icon: Building2,
    sections: [
      { title: "Publier et recruter", body: "Créez des offres d’emploi, stages, événements, formations ou services, puis suivez les candidatures depuis votre espace partenaire." },
      { title: "Valoriser votre présence", body: "Votre fiche entreprise, vos publications et les espaces de visibilité vous aident à expliquer votre activité et vos besoins." },
      { title: "Garder le lien", body: "Les outils de suivi permettent de repérer les candidatures, d’actualiser les opportunités et de maintenir une communication claire." },
    ],
  },
  "/telecharger-serasera": {
    eyebrow: "Mobile",
    title: "Téléchargez l’appli Serasera",
    summary: "Serasera est déjà conçu pour une utilisation fluide sur mobile : consultez les opportunités, gérez votre profil et réagissez au Réseau depuis votre navigateur.",
    icon: Download,
    sections: [
      { title: "Une expérience pensée pour le téléphone", body: "La navigation mobile, les formulaires et les fiches d’opportunité s’adaptent à votre écran pour vous accompagner partout." },
      { title: "Restez connecté", body: "Ajoutez Serasera à l’écran d’accueil de votre téléphone depuis les options de votre navigateur pour retrouver la plateforme plus rapidement." },
      { title: "Application native", body: "Une application mobile native pourra être annoncée ici lorsqu’elle sera disponible. En attendant, la version web mobile reste le point d’accès officiel." },
    ],
  },
};

export function InstitutionalLinks() {
  return (
    <section aria-label="Liens institutionnels Serasera" className="rounded-[20px] border border-border/70 bg-card/70 px-4 py-4 text-xs shadow-[0_10px_24px_-24px_rgb(15_23_42_/_0.8)] sm:px-5">
      <div className="flex flex-wrap gap-x-3 gap-y-2 leading-5">
        {institutionalLinks.map(link => <Link key={link.href} href={link.href} className="font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{link.label}</Link>)}
      </div>
      <p className="mt-3 border-t border-border/70 pt-3 font-medium text-muted-foreground">Serasera Corporation © {new Date().getFullYear()}</p>
    </section>
  );
}

const LEGAL_PAGES = [
  { href: "/conditions-generales", label: "Conditions générales", kind: "terms" },
  { href: "/mentions-legales", label: "Mentions légales", kind: "notice" },
  { href: "/politique-confidentialite", label: "Confidentialité", kind: "privacy" },
] as const;

export default function InstitutionalPage() {
  const [location] = useLocation();
  const content = pageContents[location] ?? pageContents["/a-propos"];
  if (content.legalKind) return <LegalDocument content={content} />;
  const Icon = content.icon;

  return (
    <main className="container max-w-[900px] py-4">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="size-4" />Retour au Réseau</Link>
      <PageHero data-testid="institutional-hero" className="mt-4" icon={Icon} eyebrow={content.eyebrow} title={content.title} description={content.summary} />
      <article className="mt-4 overflow-hidden rounded-[22px] border border-border/80 bg-card shadow-[0_18px_46px_-32px_rgb(15_23_42_/_0.62)]">
        <div className="space-y-6 px-5 py-7 sm:px-8 sm:py-9">
          {content.sections.map((section, index) => <section key={section.title} className="grid gap-3 sm:grid-cols-[42px_minmax(0,1fr)] sm:gap-4"><span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-xs font-extrabold text-primary sm:size-10">{String(index + 1).padStart(2, "0")}</span><div><h2 className="text-lg font-extrabold tracking-[-.025em] text-foreground">{section.title}</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">{section.body}</p></div></section>)}
          <div className="border-t border-border/70 pt-6"><InstitutionalLinks /></div>
        </div>
      </article>
      <Link href="/" className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Explorer le Réseau <ArrowUpRight className="size-4" /></Link>
    </main>
  );
}

/**
 * Page juridique (CGU, mentions légales, confidentialité) : lecture confortable avec sommaire
 * latéral (section en cours surlignée), l’essentiel en bref, date de mise à jour et impression.
 */
function LegalDocument({ content }: { content: InstitutionalPageContent }) {
  const Icon = content.icon;
  const [activeSection, setActiveSection] = useState(0);
  const words = content.sections.reduce((total, section) => total + `${section.body} ${(section.points ?? []).join(" ")}`.split(/\s+/).length, 0);
  const readingMinutes = Math.max(1, Math.round(words / 220));

  // Sommaire : la section visible au tiers supérieur de l’écran est mise en évidence.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const nodes = content.sections.map((_, index) => document.getElementById(`section-${index + 1}`)).filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveSection(Number(visible.target.id.replace("section-", "")) - 1);
    }, { rootMargin: "-20% 0px -65% 0px" });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [content]);

  const toc = (onPick?: () => void) => <ol className="space-y-0.5">{content.sections.map((section, index) => <li key={section.title}><a href={`#section-${index + 1}`} onClick={onPick} aria-current={activeSection === index ? "location" : undefined} className={cn("flex gap-2 rounded-lg px-2.5 py-1.5 text-[13px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", activeSection === index ? "bg-primary/10 font-bold text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground")}><span className="w-4 shrink-0 text-right tabular-nums opacity-70">{index + 1}</span><span>{section.title}</span></a></li>)}</ol>;

  return (
    <main className="container max-w-[1080px] py-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft className="size-4" />Retour au Réseau</Link>
        <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Printer className="size-3.5" />Imprimer</button>
      </div>
      <PageHero data-testid="legal-hero" className="mt-4 print:hidden" icon={Icon} eyebrow={content.eyebrow} title={content.title} description={content.summary}
        aside={<><HeroChip icon={CalendarClock}>Mise à jour le {LEGAL_LAST_UPDATED}</HeroChip><HeroChip icon={Clock}>Lecture ≈ {readingMinutes} min</HeroChip><HeroChip icon={ListOrdered}>{content.sections.length} sections</HeroChip></>}>
        <nav aria-label="Pages juridiques Serasera" className="flex flex-wrap gap-1">{LEGAL_PAGES.map(page => <Link key={page.href} href={page.href} aria-current={page.kind === content.legalKind ? "page" : undefined} className={cn("rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", page.kind === content.legalKind ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground")}>{page.label}</Link>)}</nav>
      </PageHero>
      <article className="mt-4 overflow-hidden rounded-[22px] border border-border/80 bg-card shadow-xs">
        <header className="hidden border-b border-border/70 px-8 py-6 print:block">
          <p className="text-xs font-extrabold uppercase tracking-[.14em]">{content.eyebrow}</p>
          <p className="mt-1 font-display text-2xl font-extrabold">{content.title}</p>
          <p className="mt-2 text-xs">Mise à jour le {LEGAL_LAST_UPDATED}</p>
        </header>
        <div className="grid lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden border-r border-border/70 lg:block print:hidden">
            <nav aria-label="Sommaire" className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto px-3 py-6">
              <p className="mb-2 px-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-muted-foreground">Sommaire</p>
              {toc()}
            </nav>
          </aside>
          <div className="min-w-0 px-5 py-6 sm:px-8 sm:py-8">
            {content.highlights && <section aria-label="L’essentiel en bref" className="rounded-xl border border-primary/15 bg-primary/[.04] p-4 sm:p-5">
              <h2 className="text-sm font-extrabold text-foreground">L’essentiel en bref</h2>
              <ul className="mt-2.5 space-y-2">{content.highlights.map(item => <li key={item} className="flex gap-2.5 text-sm leading-6 text-foreground/85"><Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>)}</ul>
            </section>}
            {content.note && <aside className="mt-4 flex gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[.07] px-4 py-3 text-[13px] leading-6 text-amber-950 dark:text-amber-100 print:hidden"><Info className="mt-1 size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />{content.note}</aside>}
            <details className="mt-4 rounded-xl border border-border/70 lg:hidden print:hidden">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-foreground">Sommaire · {content.sections.length} sections</summary>
              <div className="border-t border-border/70 p-2">{toc()}</div>
            </details>
            <div className="mt-2 divide-y divide-border/70">
              {content.sections.map((section, index) => <section key={section.title} id={`section-${index + 1}`} className="scroll-mt-24 py-7 last:pb-2">
                <h2 className="flex items-baseline gap-3 text-lg font-extrabold tracking-[-.02em] text-foreground sm:text-xl"><span className="font-numeric text-base text-primary">{String(index + 1).padStart(2, "0")}</span>{section.title}</h2>
                <p className="mt-2.5 max-w-[68ch] text-[15px] leading-7 text-foreground/80">{section.body}</p>
                {section.points?.length ? <ul className="mt-3 max-w-[68ch] space-y-2">{section.points.map(point => <li key={point} className="flex gap-3 text-[15px] leading-7 text-foreground/80"><span aria-hidden="true" className="mt-[11px] size-1.5 shrink-0 rounded-full bg-primary" />{point}</li>)}</ul> : null}
              </section>)}
            </div>
            <section className="mt-6 flex flex-col gap-3 rounded-xl border border-border/70 bg-secondary/40 p-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
              <p className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"><MessageSquareText className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />Une question sur ce document ou une demande relative à vos données ? Contactez l’éditeur par le canal indiqué dans les mentions légales.</p>
              <Link href="/mentions-legales" className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-primary hover:underline">Mentions légales<ArrowUpRight className="size-3.5" /></Link>
            </section>
            <div className="mt-6 border-t border-border/70 pt-6 print:hidden"><InstitutionalLinks /></div>
          </div>
        </div>
      </article>
    </main>
  );
}
