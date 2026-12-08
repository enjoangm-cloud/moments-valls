import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/instrument-sans/standard.css";
import "../globals.css";
import "../type.css";
import { business } from "@/data/business";
import { notFound } from "next/navigation";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getDictionary } from "@/content";
import { htmlLang, isLocale, languageAlternates, localePath, locales, ogLocale } from "@/lib/i18n";

const indexable = process.env.NEXT_PUBLIC_INDEXABLE === "true";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  const url = localePath(lang, "/");
  return {
    metadataBase: new URL(business.siteUrl),
    title: { default: t.meta.title, template: "%s" },
    description: t.meta.description,
    applicationName: business.name,
    alternates: { canonical: url, languages: languageAlternates("/") },
    // Fase de demostració: noindex fins que el negoci autoritzi la web (vegeu README).
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
    openGraph: {
      type: "website",
      locale: ogLocale[lang],
      siteName: business.name,
      title: t.meta.title,
      description: t.meta.description,
      url,
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#d4d546",
};

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={htmlLang[lang]}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <noscript>
          {/* Sense JavaScript, els titulars animats es mostren tal qual. */}
          <style>{`[data-blur] span[aria-hidden="true"]{opacity:1!important;filter:none!important;transform:none!important}`}</style>
        </noscript>
        <LocaleProvider locale={lang}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
