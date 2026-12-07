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
import { JsonLd } from "@/components/JsonLd";
import { localBusinessJsonLd } from "@/lib/seo";
import { getDictionary } from "@/content/ca";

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
      <JsonLd data={localBusinessJsonLd()} />
    </>
  );
}
