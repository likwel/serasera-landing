import { Helmet } from "react-helmet-async";
import { useLocation } from "wouter";

export const SITE_URL = "https://serasera.net";
const DEFAULT_TITLE = "Serasera · Offres d’emploi et opportunités";
const DEFAULT_DESCRIPTION =
  "Serasera relie les talents, les entreprises et les opportunités qui comptent.";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

type SeoProps = {
  title?: string;
  description?: string;
  image?: string;
  /** Chemin canonique ; par défaut, le chemin courant */
  path?: string;
  noindex?: boolean;
  type?: "website" | "article";
  /** Données structurées JSON-LD supplémentaires */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

export function Seo({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
  path,
  noindex = false,
  type = "website",
  jsonLd,
}: SeoProps) {
  const [location] = useLocation();
  const canonical = `${SITE_URL}${path ?? location}`.replace(/\/+$/, "") || SITE_URL;
  const url = canonical === SITE_URL ? `${SITE_URL}/` : canonical;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta
        name="robots"
        content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}
      />

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="Serasera" />
      <meta property="og:locale" content="fr_FR" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}