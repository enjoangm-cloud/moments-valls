import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Terrace } from "@/components/Terrace";
import { Kitchen } from "@/components/Kitchen";
import { CartaTaste } from "@/components/CartaTaste";
import { Flowers } from "@/components/Flowers";
import { Aparador } from "@/components/Aparador";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { business } from "@/data/business";
import { getDictionary } from "@/content/ca";

/** Dades estructurades basades només en informació verificada (sense valoració: és una dada facilitada, no verificable). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["Florist", "CafeOrCoffeeShop"],
  name: business.name,
  url: business.siteUrl,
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

export default function Home() {
  const t = getDictionary("ca");
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut">
        <Hero t={t} />
        <Flowers />
        <Aparador />
        <Terrace t={t} />
        <Kitchen t={t} />
        <CartaTaste />
        <Reviews />
        <Contact />
      </main>
      <Footer t={t} />
      <MobileBar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
