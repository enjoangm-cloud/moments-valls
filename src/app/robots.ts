import type { MetadataRoute } from "next";
import { business } from "@/data/business";

export default function robots(): MetadataRoute.Robots {
  // Demostració: tot bloquejat. Amb NEXT_PUBLIC_INDEXABLE=true s'obre i s'anuncia el sitemap.
  if (process.env.NEXT_PUBLIC_INDEXABLE !== "true") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${business.siteUrl}/sitemap.xml` };
}
