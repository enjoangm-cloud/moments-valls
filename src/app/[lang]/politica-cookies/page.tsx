import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";
import { CookiesBody, cookiesMeta } from "@/content/legal/politica-cookies";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";

const PATH = "/politica-cookies";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const m = cookiesMeta[lang];
  return pageMetadata({ locale: lang, path: PATH, title: m.title, description: m.description });
}

export default async function CookiesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = cookiesMeta[lang];
  return (
    <>
      <LegalPage locale={lang} title={m.page} lead={m.lead}>
        <CookiesBody locale={lang} />
      </LegalPage>
      <JsonLd data={websiteJsonLd(lang)} />
      <JsonLd
        data={webPageJsonLd({
          locale: lang,
          path: PATH,
          name: m.title,
          description: m.description,
          crumbs: [
            { name: getDictionary(lang).legalPage.home, path: "/" },
            { name: m.page, path: PATH },
          ],
        })}
      />
    </>
  );
}
