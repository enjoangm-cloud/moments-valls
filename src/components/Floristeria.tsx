import BlurText from "@/components/react-bits/BlurText/BlurText";
import { PhotoFigure } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { business, telHref } from "@/data/business";
import type { Dictionary } from "@/content/ca";

export function Floristeria({ t }: { t: Dictionary }) {
  return (
    <section id="floristeria" className="section field-olive flowers" aria-labelledby="flowers-title">
      <div className="container">
        <div className="flowers__grid">
          <Reveal className="flowers__lead-photo">
            <PhotoFigure slug="roses" sizes="(min-width: 960px) 46vw, 92vw" />
          </Reveal>

          <div className="flowers__text">
            <h2 id="flowers-title" className="section-title" data-blur>
              <BlurText text={t.flowers.title} delay={80} stepDuration={0.3} blur={8} distance={20} direction="bottom" />
            </h2>
            <p className="body-lg">{t.flowers.lead}</p>

            <dl className="flowers__list">
              {t.flowers.items.map((item) => (
                <div key={item.name} className="flowers__row">
                  <dt>{item.name}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>

            <div className="flowers__call">
              <p>{t.flowers.callPrompt}</p>
              <a href={telHref} className="btn btn--lime">
                {t.flowers.callCta(business.phone.display)}
              </a>
            </div>
          </div>
        </div>

        <div className="flowers__strip">
          <Reveal className="flowers__strip-a">
            <PhotoFigure slug="clavells-terrassa" sizes="(min-width: 960px) 52vw, 92vw" />
          </Reveal>
          <Reveal className="flowers__strip-b">
            <PhotoFigure slug="plantes-entrada" sizes="(min-width: 960px) 28vw, 70vw" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
