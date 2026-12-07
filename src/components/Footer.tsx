import Link from "next/link";
import { business, telHref } from "@/data/business";
import type { Dictionary } from "@/content/ca";

export function Footer({ t }: { t: Dictionary }) {
  const { address, social } = business;
  return (
    <footer className="footer field-olive2">
      <div className="container footer__grid">
        <div className="footer__brand">
          <p className="footer__wordmark">{business.shortName}</p>
          <p className="footer__blurb">{t.footer.blurb}</p>
        </div>

        <nav aria-label={t.footer.navTitle} className="footer__col">
          <h2 className="footer__title">{t.footer.navTitle}</h2>
          <ul>
            {t.nav.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <h2 className="footer__title">{t.footer.contactTitle}</h2>
          <address>
            {address.street}
            <br />
            {address.postalCode} {address.city}
          </address>
          <p>
            <a href={telHref} className="num">
              {business.phone.display}
            </a>
          </p>
          <p>
            <a href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
              {t.contact.directions}
            </a>
          </p>
        </div>

        <div className="footer__col">
          <h2 className="footer__title">{t.footer.socialTitle}</h2>
          <ul>
            <li>
              <a href={social.instagram.url} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href={social.facebook.url} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
