import type { MetadataRoute } from "next";
import { business } from "@/data/business";

export default function sitemap(): MetadataRoute.Sitemap {
  // El sitemap es genera en construir la web: la data és la de l'últim desplegament.
  const lastModified = new Date();
  return [
    { lastModified, url: business.siteUrl, changeFrequency: "monthly", priority: 1 },
    { lastModified, url: `${business.siteUrl}/floristeria`, changeFrequency: "monthly", priority: 0.9 },
    { lastModified, url: `${business.siteUrl}/carta`, changeFrequency: "weekly", priority: 0.9 },
  ];
}
