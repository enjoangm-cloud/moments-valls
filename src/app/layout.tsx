import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/instrument-sans/standard.css";
import "./globals.css";
import "./type.css";
import { business } from "@/data/business";
import { ca } from "@/content/ca";

const indexable = process.env.NEXT_PUBLIC_INDEXABLE === "true";

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title: { default: ca.meta.title, template: "%s" },
  description: ca.meta.description,
  applicationName: business.name,
  alternates: { canonical: "/" },
  // Fase de demostració: noindex fins que el negoci autoritzi la web (vegeu README).
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
  openGraph: {
    type: "website",
    locale: "ca_ES",
    siteName: business.name,
    title: ca.meta.title,
    description: ca.meta.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: ca.meta.title, description: ca.meta.description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#d4d546",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ca">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <noscript>
          {/* Sense JavaScript, els titulars animats es mostren tal qual. */}
          <style>{`[data-blur] span[aria-hidden="true"]{opacity:1!important;filter:none!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
