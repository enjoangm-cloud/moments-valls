import { Frame } from "@/components/Frame";
import { DrawIn } from "@/components/DrawIn";
import { ScrollText } from "@/components/ScrollText";
import { Reveal } from "@/components/Reveal";
import { BrancaOlivera } from "@/components/art/Art";
import { getPhoto } from "@/data/photos";
import type { Dictionary } from "@/content/ca";

export function Kitchen({ t }: { t: Dictionary }) {
  const cap = (s: Parameters<typeof getPhoto>[0]) => getPhoto(s).caption;
  return (
    <section id="cuina" className="field field--ink kitchen">
      <div className="container kitchen__grid">
        <h2 className="kitchen__title">
          <ScrollText text={t.kitchen.title} />
        </h2>
        <Reveal as="p" className="kitchen__lead" delay={200}>
          {t.kitchen.lead}
        </Reveal>

        <div className="kitchen__a">
          <Frame slug="taronja-fruits-secs" sizes="(min-width: 1024px) 760px, 100vw" ratio="3 / 2" reveal zoom caption={cap("taronja-fruits-secs")} />
        </div>
        <div className="kitchen__b">
          <Frame slug="cafe-galeta" sizes="(min-width: 1024px) 380px, 58vw" mask="tassa" ratio="3 / 4" reveal zoom caption={cap("cafe-galeta")} />
        </div>
        <DrawIn className="kitchen__branch">
          <BrancaOlivera aria-hidden="true" />
        </DrawIn>
        <div className="kitchen__c">
          <Frame slug="escalivada-anxoves" sizes="(min-width: 1024px) 440px, 72vw" ratio="1 / 1" reveal zoom caption={cap("escalivada-anxoves")} />
        </div>
        <div className="kitchen__d">
          <Frame slug="cava-torradetes" sizes="(min-width: 1024px) 300px, 38vw" ratio="2 / 3" reveal zoom caption={cap("cava-torradetes")} />
        </div>
        <div className="kitchen__e">
          <Frame slug="anxoves-vermut" sizes="220px" ratio="1 / 2" zoom caption={cap("anxoves-vermut")} />
        </div>
        <div className="kitchen__shelf">
          <a className="link-tija link-tija--lime" href="#carta">
            {t.kitchen.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
