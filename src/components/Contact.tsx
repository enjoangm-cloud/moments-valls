"use client";

/* eslint-disable @next/next/no-img-element -- el segell és un SVG propi de mida fixa */
import { ScrollText } from "@/components/ScrollText";
import { useEffect, useRef, useState } from "react";
import { business, telHref } from "@/data/business";
import { RetolLinia } from "@/components/art/Art";
import { ArrowButton } from "@/components/Buttons";
import { getDictionary } from "@/content/ca";
import type { CSSProperties } from "react";

export function Contact() {
  const t = getDictionary();
  const a = business.address;
  const box = useRef<HTMLDivElement>(null);
  const [mount, setMount] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="contacte" className="field field--paper contact">
      <div className="container contact__grid">
        <div className="contact__text">
          <h2 className="contact__title">
            <span>
              <ScrollText text={a.street} />
            </span>
            <span className="contact__city">
              <ScrollText text={`${a.postalCode} ${a.city}`} delay={90} />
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
          <div ref={box} className="map" data-loaded={loaded}>
            <div className="map__facade">
              <RetolLinia aria-hidden="true" style={{ "--accent": "var(--c-terra)" } as CSSProperties} />
              <p className="map__loading">{t.contact.mapLoading}</p>
              <a className="link-tija" href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer">
                {t.contact.mapOpen}
              </a>
            </div>
            {mount ? <iframe className="map__frame" title={t.contact.mapTitle} src={business.maps.embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" onLoad={() => setLoaded(true)} /> : null}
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
