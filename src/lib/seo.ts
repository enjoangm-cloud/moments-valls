import type { Metadata } from "next";
import { business } from "@/data/business";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";

/** Identificador estable del negoci: totes les pàgines hi apunten, així Google ho entén com una sola entitat. */
export const businessId = `${business.siteUrl}/#negoci`;

const SCHEMA_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** Agrupa els dies amb el mateix horari: dilluns–dimarts, dimecres–divendres, dissabte. El diumenge (tancat) no hi surt. */
function openingHoursSpecification() {
  const groups = new Map<string, { days: string[]; opens: string; closes: string }>();
  for (const row of business.hours) {
    if (row.time === null || row.time === "closed") continue;
    const pad = (t: string) => t.padStart(5, "0");
    const key = `${row.time.open}-${row.time.close}`;
    const g = groups.get(key) ?? { days: [], opens: pad(row.time.open), closes: pad(row.time.close) };
    g.days.push(SCHEMA_DAYS[row.weekday]);
    groups.set(key, g);
  }
  return [...groups.values()].map((g) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: g.days, opens: g.opens, closes: g.closes }));
}

/**
 * Dades estructurades del negoci, només amb informació verificada: nom, adreça, telèfon, enllaços i carta.
 * L'horari ve de `business.hours` (confirmat pel propietari). Deliberadament NO hi ha coordenades, valoració ni preus:
 * no els tenim confirmats (vegeu docs/SEO.md).
 */
export function localBusinessJsonLd(locale: Locale = "ca") {
  return {
    "@context": "https://schema.org",
    "@type": ["Florist", "CafeOrCoffeeShop"],
    "@id": businessId,
    name: business.name,
    url: business.siteUrl,
    image: `${business.siteUrl}/opengraph-image.jpg`,
    telephone: business.phone.e164,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      postalCode: business.address.postalCode,
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      addressCountry: business.address.country,
    },
    openingHoursSpecification: openingHoursSpecification(),
    hasMenu: `${business.siteUrl}${localePath(locale, "/carta")}`,
    sameAs: [business.social.instagram.url, business.social.facebook.url],
  };
}

/** Identificador del web (WebSite): les pàgines hi pertanyen via isPartOf. */
export const websiteIdFor = (locale: Locale) => `${business.siteUrl}${localePath(locale, "/")}#web`;

export function websiteJsonLd(locale: Locale = "ca") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteIdFor(locale),
    url: `${business.siteUrl}${localePath(locale, "/")}`,
    name: business.name,
    inLanguage: htmlLang[locale],
    publisher: { "@id": businessId },
  };
}

/**
 * Metadades d'una pàgina interior: canònica, Open Graph i Twitter amb la mateixa URL i la imatge compartida.
 * (Sense això, openGraph de la pàgina substitueix el del layout i es perd la imatge i la URL correcta.)
 */
export function pageMetadata(opts: { locale: Locale; path: string; title: string; description: string }): Metadata {
  const url = localePath(opts.locale, opts.path);
  const image = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: business.name };
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url, languages: languageAlternates(opts.path) },
    openGraph: {
      type: "website",
      locale: ogLocale[opts.locale],
      siteName: business.name,
      title: opts.title,
      description: opts.description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image.url] },
  };
}

export function webPageJsonLd(opts: { locale: Locale; path: string; name: string; description: string; crumbs: { name: string; path: string }[] }) {
  const url = `${business.siteUrl}${localePath(opts.locale, opts.path)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#pagina`,
        url,
        name: opts.name,
        description: opts.description,
        inLanguage: htmlLang[opts.locale],
        about: { "@id": businessId },
        isPartOf: { "@id": websiteIdFor(opts.locale) },
        breadcrumb: { "@id": `${url}#molletes` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#molletes`,
        itemListElement: opts.crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          item: `${business.siteUrl}${localePath(opts.locale, c.path)}`,
        })),
      },
    ],
  };
}
