import { ScrollParallaxScene } from "@/components/Botanica";
import { heroScene } from "@/components/botanica-config";
import { Fragment } from "react";
import { business } from "@/data/business";
import { Photo } from "@/components/Photo";
import { CountUp } from "@/components/CountUp";
import { ArrowButton } from "@/components/Buttons";
import type { Dictionary } from "@/content/ca";
import { localePath, type Locale } from "@/lib/i18n";

/**
 * Hero: la terrassa de Moments (foto real) a sang, i el titular dins d'un rètol llima —com el de la façana—
 * que travessa la vora de la foto. Les peces botàniques (talls fotogràfics) entren pels marges, a diferents profunditats.
 * Sense animacions es veu igual: tot el contingut és a l'HTML i les peces tenen la posició de repòs.
 */
export function Hero({ t }: { t: Dictionary }) {
  const value = t.locale === "en" ? business.rating.value.toString() : business.rating.value.toString().replace(".", ",");
  return (
    <section id="inici" className="field field--paper hero">
      <ScrollParallaxScene items={heroScene} />
      <div className="hero__stage">
        <div className="hero__photo">
          <Photo slug="vermut-olives-terrassa" sizes="(min-width: 1024px) 56vw, 100vw" priority position="50% 30%" />
        </div>
        <div className="container hero__inner">
          <div className="hero__plate field--lime" data-locale={t.locale}>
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
          </div>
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
