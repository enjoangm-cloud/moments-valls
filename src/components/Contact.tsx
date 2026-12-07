import Link from "next/link";
import { MapPin, Phone, UtensilsCrossed } from "lucide-react";
import { business, telHref } from "@/data/business";
import type { Dictionary } from "@/content/ca";

export function Contact({ t }: { t: Dictionary }) {
  const { address } = business;
  return (
    <section id="contacte" className="section field-paper2 contact" aria-labelledby="contact-title">
      <div className="container contact__grid">
        <div className="contact__info">
          <h2 id="contact-title" className="section-title">
            {t.contact.title}
          </h2>

          <dl className="contact__list">
            <div>
              <dt>{t.contact.addressLabel}</dt>
              <dd>
                <address>
                  {address.street}
                  <br />
                  {address.postalCode} {address.city}, {address.region}
                </address>
              </dd>
            </div>
            <div>
              <dt>{t.contact.phoneLabel}</dt>
              <dd>
                <a href={telHref} className="contact__phone num">
                  {business.phone.display}
                </a>
              </dd>
            </div>
            <div>
              <dt>{t.contact.hoursLabel}</dt>
              <dd>{t.contact.hoursText}</dd>
            </div>
            <div>
              <dt>{t.contact.servicesLabel}</dt>
              <dd>{business.services.map((s, i) => (i === 0 ? s : s.charAt(0).toLowerCase() + s.slice(1))).join(", ")}.</dd>
            </div>
          </dl>

          <div className="actions">
            <a href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
              <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
              {t.contact.directions}
            </a>
            <a href={telHref} className="btn btn--secondary btn--sm">
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
              {t.contact.call}
            </a>
            <Link href="/carta" className="btn btn--secondary btn--sm">
              <UtensilsCrossed size={18} strokeWidth={1.75} aria-hidden="true" />
              {t.contact.menu}
            </Link>
          </div>
        </div>

        <div className="contact__map">
          <iframe
            title={t.contact.mapTitle}
            src={business.maps.embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a href={business.maps.placeUrl} target="_blank" rel="noopener noreferrer" className="text-link contact__map-link">
            {t.contact.mapFallback}
          </a>
        </div>
      </div>
    </section>
  );
}
