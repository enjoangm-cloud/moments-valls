import type { Metadata } from "next";
import { CartaApp } from "@/components/carta/CartaApp";
import { JsonLd } from "@/components/JsonLd";
import { ca } from "@/content/ca";
import { localBusinessJsonLd, pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ path: "/carta", title: ca.meta.cartaTitle, description: ca.meta.cartaDescription });

export default function CartaPage() {
  return (
    <>
      <CartaApp />
      <JsonLd data={localBusinessJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd
        data={webPageJsonLd({
          path: "/carta",
          name: ca.meta.cartaTitle,
          description: ca.meta.cartaDescription,
          crumbs: [
            { name: "Inici", path: "/" },
            { name: "Carta", path: "/carta" },
          ],
        })}
      />
    </>
  );
}
