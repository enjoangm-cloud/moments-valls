import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Terrace } from "@/components/Terrace";
import { Kitchen } from "@/components/Kitchen";
import { CartaTaste } from "@/components/CartaTaste";
import { Flowers } from "@/components/Flowers";
import { Cataleg } from "@/components/Cataleg";
import { Reviews } from "@/components/Reviews";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { JsonLd } from "@/components/JsonLd";
import { localBusinessJsonLd } from "@/lib/seo";
import { getDictionary } from "@/content/ca";
import { ScrollParallaxSeam } from "@/components/Botanica";
import { seamHeroFlowers, seamFlowersCataleg, seamCatalegTerrace, seamTerraceKitchen, seamContactFooter } from "@/components/botanica-config";

export default function Home() {
  const t = getDictionary("ca");
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut">
        <Hero t={t} />
        <ScrollParallaxSeam items={seamHeroFlowers} />
        <Flowers />
        <ScrollParallaxSeam items={seamFlowersCataleg} />
        <Cataleg />
        <ScrollParallaxSeam items={seamCatalegTerrace} />
        <Terrace t={t} />
        <ScrollParallaxSeam items={seamTerraceKitchen} />
        <Kitchen t={t} />
        <CartaTaste />
        <Reviews />
        <Contact />
        <ScrollParallaxSeam items={seamContactFooter} />
      </main>
      <Footer t={t} />
      <MobileBar />
      <JsonLd data={localBusinessJsonLd()} />
    </>
  );
}
