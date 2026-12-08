/* eslint-disable @next/next/no-img-element -- el segell és un SVG propi de mida fixa */
import { business, telHref } from "@/data/business";
import { RetolLinia } from "@/components/art/Art";
import { FooterWordmark } from "@/components/FooterWordmark";
import type { Dictionary } from "@/content/ca";
import { localePath, type Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function Footer({ t }: { t: Dictionary }) {
  const a = business.address;
  const loc = t.locale as Locale;
  return (
    <footer className="field field--bosc footer">
      <div className="container">
        <div className="footer__top">
          <img className="footer__segell" src="/art/segell-tinta.svg" alt="" width={140} height={140} />
          <RetolLinia className="footer__retol" aria-hidden="true" style={{ "--accent": "var(--c-terra)" } as React.CSSProperties} />
        </div>
        <div className="footer__shelf" />
        <div className="footer__row">
          <div className="footer__group">
            <p className="footer__tagline">{t.footer.blurb}</p>
            <address className="footer__address">
              {a.street}
              <br />
              {a.postalCode} {a.city}
            </address>
          </div>
          <nav className="footer__nav" aria-label={t.footer.navTitle}>
            {t.nav.links.map((l) => (
              <a key={l.href} href={localePath(loc, l.href)}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="footer__group footer__social">
            <a href={telHref}>{business.phone.display}</a>
            <a href={business.social.instagram.url} target="_blank" rel="noopener noreferrer">
              Instagram {business.social.instagram.handle}
            </a>
            <a href={business.social.facebook.url} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
          </div>
        </div>
        <nav className="footer__legal" aria-label={t.footer.legalTitle}>
          {t.footer.legal.map((l) => (
            <a key={l.href} href={localePath(loc, l.href)}>
              {l.label}
            </a>
          ))}
          <LanguageSwitcher className="footer__lang" />
        </nav>
      </div>
      <FooterWordmark text={business.shortName} />
    </footer>
  );
}
