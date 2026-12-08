"use client";

/* eslint-disable @next/next/no-img-element -- el segell és un SVG propi de mida fixa */
import { useState, useSyncExternalStore } from "react";
import { MessageCircle } from "lucide-react";
import { business, telHref } from "@/data/business";
import { whatsappHref } from "@/lib/orders";
import { RetolLinia } from "@/components/art/Art";
import { ArrowButton } from "@/components/Buttons";
import { useDict, useLocale } from "@/components/LocaleProvider";
import { localePath } from "@/lib/i18n";
import { useMapConsent } from "@/lib/map-consent";
import type { CSSProperties } from "react";

/** Dia de la setmana a Madrid (0 = diumenge), calculat al navegador un cop hidratat per no desquadrar el HTML estàtic. */
function madridWeekday(): number {
  const name = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Madrid" }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(name);
}

const noopSubscribe = () => () => {};

export function Contact() {
  const t = useDict();
  const locale = useLocale();
  const a = business.address;
  const { consent, grant } = useMapConsent();
  const [loaded, setLoaded] = useState(false);
  // Al servidor (HTML estàtic) no se sap quin dia és: queda null i, un cop al navegador, s'ressalta el d'avui.
  const today = useSyncExternalStore(noopSubscribe, madridWeekday, () => null);
  const wa = whatsappHref(t.contact.whatsappMessage);

  return (
    <section id="contacte" className="field field--paper contact">
      <div className="container contact__grid">
        <div className="contact__text">
          <h2 className="contact__title">
            <span>{a.street}</span>
            <span className="contact__city">
              {a.postalCode} {a.city}
            </span>
          </h2>
          <a className="contact__phone" href={telHref}>
            {business.phone.display}
          </a>
          <section className="hours" aria-labelledby="horari-titol">
            <h3 id="horari-titol" className="hours__title">
              {t.contact.hoursTitle}
            </h3>
            <dl className="hours__list">
              {business.hours.map((row) => {
                const isToday = today === row.weekday;
                return (
                  <div key={row.weekday} className="hours__row" data-today={isToday || undefined}>
                    <dt>
                      {t.contact.weekdays[row.weekday]}
                      {isToday ? <span className="hours__today">{t.contact.hoursToday}</span> : null}
                    </dt>
                    <dd>
                      {row.time === "closed" ? t.contact.hoursClosed : row.time === null ? t.contact.hoursUnknown : `${row.time.open}–${row.time.close}`}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="hours__note">{t.contact.hoursNote}</p>
          </section>
          <p className="contact__services">{t.contact.services}</p>
          <div className="contact__actions">
            <ArrowButton href={business.maps.directionsUrl}>
              {t.contact.directions}
            </ArrowButton>
            <ArrowButton href={telHref} variant="ghost">
              {t.contact.call}
            </ArrowButton>
            {wa ? (
              <ArrowButton href={wa} variant="ghost" icon={<MessageCircle aria-hidden="true" size={20} strokeWidth={2} />} ariaLabel={t.contact.whatsappAria}>
                {t.contact.whatsapp}
              </ArrowButton>
            ) : null}
            <a className="link-tija" href={localePath(locale, "/carta")}>
              {t.contact.menu}
            </a>
          </div>
        </div>

        <div className="contact__map">
          <img className="contact__segell" src="/art/segell-tinta.svg" alt="" loading="lazy" decoding="async" width={112} height={112} />
          <div className="map" data-loaded={consent && loaded}>
            <div className="map__facade">
              <RetolLinia aria-hidden="true" style={{ "--accent": "var(--c-terra)" } as CSSProperties} />
              {consent ? (
                <p className="map__loading">{t.contact.mapLoading}</p>
              ) : (
                <>
                  <p className="map__consent">{t.contact.mapConsent}</p>
                  <button type="button" className="btn map__load" onClick={grant}>
                    {t.contact.mapLoad}
                  </button>
                  <a className="link-tija" href={localePath(locale, "/politica-cookies")}>
                    {t.contact.mapMore}
                  </a>
                </>
              )}
            </div>
            {consent ? <iframe className="map__frame" title={t.contact.mapTitle} src={business.maps.embedUrl.replace("hl=ca", `hl=${locale}`)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" onLoad={() => setLoaded(true)} /> : null}
          </div>
          <div className="map__shelf" />
          <a className="link-tija map__open" href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer">
            {t.contact.mapOpen}
          </a>
        </div>
      </div>
    </section>
  );
}
