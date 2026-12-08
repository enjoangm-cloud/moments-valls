import type { MetadataRoute } from "next";
import { business } from "@/data/business";
import { htmlLang, locales, localePath } from "@/lib/i18n";

const pages = [
  { path: "/", changeFrequency: "monthly", priority: 1 },
  { path: "/floristeria", changeFrequency: "monthly", priority: 0.9 },
  { path: "/carta", changeFrequency: "weekly", priority: 0.9 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  // El sitemap es genera en construir la web: la data és la de l'últim desplegament.
  const lastModified = new Date();
  const abs = (locale: (typeof locales)[number], path: string) => {
    const p = localePath(locale, path);
    return p === "/" ? business.siteUrl : `${business.siteUrl}${p}`;
  };
  // Una entrada per idioma, cadascuna amb les alternatives (hreflang) de totes les versions.
  return pages.flatMap((p) =>
    locales.map((l) => ({
      url: abs(l, p.path),
      lastModified,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [htmlLang[x], abs(x, p.path)])) },
    })),
  );
}
