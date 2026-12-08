import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartaApp } from "@/components/carta/CartaApp";
import { JsonLd } from "@/components/JsonLd";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";
import { localBusinessJsonLd, pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/carta", title: t.meta.cartaTitle, description: t.meta.cartaDescription });
}

export default async function CartaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <CartaApp />
      <JsonLd data={localBusinessJsonLd(lang)} />
      <JsonLd data={websiteJsonLd(lang)} />
      <JsonLd
        data={webPageJsonLd({
          locale: lang,
          path: "/carta",
          name: t.meta.cartaTitle,
          description: t.meta.cartaDescription,
          crumbs: [
            { name: t.legalPage.home, path: "/" },
            { name: t.carta.title, path: "/carta" },
          ],
        })}
      />
    </>
  );
}
