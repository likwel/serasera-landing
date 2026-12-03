import { Seo } from "@/components/Seo";
import { Link } from "wouter";

export default function APropos() {
  return (
    <>
      <Seo
        title="À propos · Serasera"
        description="Découvrez la mission de Serasera : relier les talents, les entreprises et les opportunités qui comptent à Madagascar."
        path="/a-propos"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "À propos de Serasera",
          url: "https://serasera.net/apropos",
          inLanguage: "fr",
        }}
      />

      <main className="container mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-4xl font-semibold tracking-tight">À propos de Serasera</h1>

        <p className="mt-6 text-lg text-muted-foreground">
          Serasera relie les talents, les entreprises et les opportunités qui comptent.
        </p>

        <section className="mt-10 space-y-3">
          <h2 className="text-2xl font-semibold">Notre mission</h2>
          <p>
            Faciliter la rencontre entre les personnes qui cherchent un emploi et les
            entreprises qui recrutent, avec des offres claires, à jour et accessibles à tous.
          </p>
        </section>

        <section className="mt-10 space-y-3">
          <h2 className="text-2xl font-semibold">Ce que nous proposons</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Des offres d’emploi et opportunités centralisées.</li>
            <li>Une candidature simple et rapide.</li>
            <li>Un outil adapté aux recruteurs et aux entreprises.</li>
          </ul>
        </section>

        <section className="mt-10 space-y-3">
          <h2 className="text-2xl font-semibold">Nos valeurs</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Transparence</li>
            <li>Accessibilité</li>
            <li>Confiance entre candidats et entreprises</li>
          </ul>
        </section>

        <div className="mt-12">
          <Link
            href="/contact"
            className="inline-flex items-center rounded-md bg-primary px-5 py-2.5 text-primary-foreground hover:opacity-90"
          >
            Nous contacter
          </Link>
        </div>
      </main>
    </>
  );
}