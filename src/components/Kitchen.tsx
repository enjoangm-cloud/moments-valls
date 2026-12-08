import { ScrollParallaxScene } from "@/components/Botanica";
import { kitchenScene } from "@/components/botanica-config";
import { Frame } from "@/components/Frame";
import { DrawIn } from "@/components/DrawIn";
import { BrancaOlivera } from "@/components/art/Art";
import { getPhoto } from "@/data/photos";
import type { Dictionary } from "@/content/ca";

export function Kitchen({ t }: { t: Dictionary }) {
  const cap = (s: Parameters<typeof getPhoto>[0]) => getPhoto(s).caption;
  return (
    <section id="cuina" className="field field--ink kitchen">
      <ScrollParallaxScene items={kitchenScene} />
      <div className="container kitchen__grid">
        <h2 className="kitchen__title">{t.kitchen.title}</h2>
        <p className="kitchen__lead">{t.kitchen.lead}</p>

        <div className="kitchen__a">
          <Frame slug="esmorzar-entrepans" sizes="(min-width: 1024px) 760px, 100vw" ratio="3 / 2" zoom caption={cap("esmorzar-entrepans")} />
        </div>
        <div className="kitchen__b">
          <Frame slug="patates-braves-aperol" sizes="(min-width: 1024px) 380px, 58vw" mask="tassa" ratio="3 / 4" zoom caption={cap("patates-braves-aperol")} />
        </div>
        <DrawIn className="kitchen__branch">
          <BrancaOlivera aria-hidden="true" />
        </DrawIn>
        <div className="kitchen__shelf">
          <a className="link-tija link-tija--lime" href="#carta">
            {t.kitchen.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
