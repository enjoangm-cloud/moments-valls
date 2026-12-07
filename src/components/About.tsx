import { PhotoFigure } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { business } from "@/data/business";
import type { Dictionary } from "@/content/ca";

export function About({ t }: { t: Dictionary }) {
  return (
    <section id="qui-som" className="section about" aria-labelledby="about-title">
      <div className="container about__grid">
        <div className="about__text">
          <h2 id="about-title" className="section-title">
            {t.about.title}
          </h2>
          <p className="body-lg">{t.about.body}</p>
          <h3 className="visually-hidden">{t.about.servicesTitle}</h3>
          <ul className="services" aria-label={t.about.servicesTitle}>
            {business.services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="about__photos">
          <Reveal className="about__photo about__photo--a">
            <PhotoFigure slug="taulell-narcisos" sizes="(min-width: 960px) 30vw, 70vw" />
          </Reveal>
          <Reveal className="about__photo about__photo--b">
            <PhotoFigure slug="vermut-olives-terrassa" sizes="(min-width: 960px) 24vw, 60vw" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
