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
        isPartOf: { "@type": "WebSite", url: business.siteUrl, name: business.name },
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
