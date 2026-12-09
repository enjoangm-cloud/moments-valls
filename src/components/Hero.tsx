import { Fragment } from "react";
import { business } from "@/data/business";
import { Photo } from "@/components/Photo";
import { CountUp } from "@/components/CountUp";
import { ArrowButton } from "@/components/Buttons";
import type { Dictionary } from "@/content/ca";
import { localePath, type Locale } from "@/lib/i18n";

/**
 * Hero cinematogràfic: la terrassa de Moments (foto real) a pantalla completa i el titular a sobre, en gran.
 * Sense animacions es veu igual: tot el contingut és a l'HTML.
 */
export function Hero({ t }: { t: Dictionary }) {
  const value = t.locale === "en" ? business.rating.value.toString() : business.rating.value.toString().replace(".", ",");
  return (
    <section id="inici" className="field field--paper hero">
      <div className="hero__stage">
        <div className="hero__photo">
          <Photo slug="clavells-terrassa" sizes="100vw" priority alt="" position="50% 38%" />
        </div>
        <div className="hero__scrim" aria-hidden="true" />
        <div className="container hero__inner">
          <h1 className="hero__title" data-locale={t.locale}>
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
            <ArrowButton href={localePath(t.locale as Locale, "/floristeria")}>{t.hero.primary}</ArrowButton>
            <a className="link-tija" href={localePath(t.locale as Locale, "/carta")}>
              {t.hero.secondary}
            </a>
          </div>
        </div>
        <a className="hero-rating" href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer">
          <span className="visually-hidden">{t.hero.ratingLabel(value, business.rating.count)}</span>
          <span className="hero-rating__value num" aria-hidden="true">
            <CountUp value={business.rating.value} decimal={t.locale === "en" ? "." : ","} start="mount" delay={0.75} duration={1} />
          </span>
          <span className="hero-rating__text" aria-hidden="true">
            <span>{t.hero.ratingOf}</span>
            <span className="num">
              {business.rating.count} {t.hero.ratingCountWord}
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
