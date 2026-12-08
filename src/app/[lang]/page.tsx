import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Terrace } from "@/components/Terrace";
import { Kitchen } from "@/components/Kitchen";
import { CartaTaste } from "@/components/CartaTaste";
import { Cataleg } from "@/components/Cataleg";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { JsonLd } from "@/components/JsonLd";
import { localBusinessJsonLd, websiteJsonLd } from "@/lib/seo";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut">
        <Hero t={t} />
        <Cataleg />
        <Terrace t={t} />
        <Kitchen t={t} />
        <CartaTaste />
        <Reviews />
        <Contact />
      </main>
      <Footer t={t} />
      <MobileBar />
      <JsonLd data={localBusinessJsonLd(lang)} />
      <JsonLd data={websiteJsonLd(lang)} />
    </>
  );
}
