"use client";

/* eslint-disable @next/next/no-img-element -- el segell és un SVG propi de mida fixa */
import { useState } from "react";
import { business, telHref } from "@/data/business";
import { RetolLinia } from "@/components/art/Art";
import { ArrowButton } from "@/components/Buttons";
import { getDictionary } from "@/content/ca";
import { useMapConsent } from "@/lib/map-consent";
import type { CSSProperties } from "react";

export function Contact() {
  const t = getDictionary();
  const a = business.address;
  const { consent, grant } = useMapConsent();
  const [loaded, setLoaded] = useState(false);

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
          <p className="contact__hours">{t.contact.hours}</p>
          <p className="contact__services">{t.contact.services}</p>
          <div className="contact__actions">
            <ArrowButton href={business.maps.directionsUrl}>
              {t.contact.directions}
            </ArrowButton>
            <ArrowButton href={telHref} variant="ghost">
              {t.contact.call}
            </ArrowButton>
            <a className="link-tija" href="/carta">
              {t.contact.menu}
            </a>
          </div>
        </div>

        <div className="contact__map">
          <img className="contact__segell" src="/art/segell-tinta.svg" alt="" width={112} height={112} />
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
                  <a className="link-tija" href="/politica-cookies">
                    {t.contact.mapMore}
                  </a>
                </>
              )}
            </div>
            {consent ? <iframe className="map__frame" title={t.contact.mapTitle} src={business.maps.embedUrl} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" onLoad={() => setLoaded(true)} /> : null}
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
