import type { Metadata } from "next";
import { business } from "@/data/business";

/** Identificador estable del negoci: totes les pàgines hi apunten, així Google ho entén com una sola entitat. */
export const businessId = `${business.siteUrl}/#negoci`;

/**
 * Dades estructurades del negoci, només amb informació verificada: nom, adreça, telèfon, enllaços i carta.
 * Deliberadament NO hi ha horari, coordenades, valoració ni preus: no els tenim confirmats (vegeu docs/SEO.md).
 */
export function localBusinessJsonLd() {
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
    hasMenu: `${business.siteUrl}/carta`,
    sameAs: [business.social.instagram.url, business.social.facebook.url],
  };
}

/** Identificador del web (WebSite): les pàgines hi pertanyen via isPartOf. */
export const websiteId = `${business.siteUrl}/#web`;

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: business.siteUrl,
    name: business.name,
    inLanguage: "ca",
    publisher: { "@id": businessId },
  };
}

/**
 * Metadades d'una pàgina interior: canònica, Open Graph i Twitter amb la mateixa URL i la imatge compartida.
 * (Sense això, openGraph de la pàgina substitueix el del layout i es perd la imatge i la URL correcta.)
 */
export function pageMetadata(opts: { path: string; title: string; description: string }): Metadata {
  const image = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: business.name };
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: "website",
      locale: "ca_ES",
      siteName: business.name,
      title: opts.title,
      description: opts.description,
      url: opts.path,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image.url] },
  };
}

export function webPageJsonLd(opts: { path: string; name: string; description: string; crumbs: { name: string; path: string }[] }) {
  const url = `${business.siteUrl}${opts.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#pagina`,
        url,
        name: opts.name,
        description: opts.description,
        inLanguage: "ca",
        about: { "@id": businessId },
        isPartOf: { "@id": websiteId },
        breadcrumb: { "@id": `${url}#molletes` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#molletes`,
        itemListElement: opts.crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          item: `${business.siteUrl}${c.path}`,
        })),
      },
    ],
  };
}
