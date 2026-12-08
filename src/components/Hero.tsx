import { ScrollParallaxScene } from "@/components/Botanica";
import { heroScene } from "@/components/botanica-config";
import { Fragment } from "react";
import { business } from "@/data/business";
import { Margarida, TassaFloreix } from "@/components/art/Art";
import { Frame } from "@/components/Frame";
import { CountUp } from "@/components/CountUp";
import { ArrowButton } from "@/components/Buttons";
import type { Dictionary } from "@/content/ca";
import { localePath, type Locale } from "@/lib/i18n";

export function Hero({ t }: { t: Dictionary }) {
  const value = (t.locale === "en" ? business.rating.value.toString() : business.rating.value.toString().replace(".", ","));
  return (
    <section id="inici" className="field field--paper hero">
      <ScrollParallaxScene items={heroScene} />
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 className="hero__title">
            {t.hero.title.map((line, i) => (
              <Fragment key={line}>
                <span className="mask-line" data-line={i}>
                  <span className="mask-line__in" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
                    {line}
                  </span>
                </span>
                {i < t.hero.title.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h1>
          <p className="hero__lead">{t.hero.lead}</p>
          <div className="hero__actions">
            <ArrowButton href="#cataleg">{t.hero.primary}</ArrowButton>
            <a className="link-tija" href={localePath(t.locale as Locale, "/carta")}>
              {t.hero.secondary}
            </a>
          </div>
        </div>

        <div className="hero__scene">
          <div className="hero__cup" aria-hidden="true">
            <TassaFloreix className="tassa-art" style={{ "--accent": "var(--c-clavell)" } as React.CSSProperties} />
          </div>
          <div className="hero__flora" aria-hidden="true">
            <Margarida className="flora flora--1" />
            <Margarida className="flora flora--2" />
            <Margarida className="flora flora--3" />
          </div>
          <div className="hero__facana">
            <Frame slug="facana" sizes="(min-width: 1024px) 520px, 64vw" ratio="4 / 5" priority alt={undefined} />
            <div className="hero__clavells" aria-hidden="true">
              <Frame slug="clavells-terrassa" sizes="150px" mask="test" ratio="1 / 1" alt="" eager />
            </div>
          </div>
          <div className="hero__roses" aria-hidden="true">
            <Frame slug="roses" sizes="190px" mask="test" ratio="1 / 1" alt="" eager />
          </div>
          <a className="rating-tag" href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer">
            <span className="visually-hidden">{t.hero.ratingLabel(value, business.rating.count)}</span>
            <span className="rating-tag__thread" aria-hidden="true" />
            <span className="rating-tag__card" aria-hidden="true">
              <span className="rating-tag__value num">
                <CountUp value={business.rating.value} decimal={t.locale === "en" ? "." : ","} start="mount" delay={0.75} duration={1} />
              </span>
              <span className="rating-tag__line">{t.hero.ratingOf}</span>
              <span className="rating-tag__line num">
                {business.rating.count} {t.hero.ratingCountWord}
              </span>
              <span className="rating-tag__date">{t.hero.ratingDate}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
