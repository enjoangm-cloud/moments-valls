import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { Photo } from "@/components/Photo";
import { ArrowButton } from "@/components/Buttons";
import { JsonLd } from "@/components/JsonLd";
import { business, telHref } from "@/data/business";
import { whatsappHref } from "@/lib/orders";
import { getPhoto, floristeriaGallery } from "@/data/photos";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale, localePath } from "@/lib/i18n";
import { localBusinessJsonLd, pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/floristeria", title: t.meta.floristeriaTitle, description: t.meta.floristeriaDescription });
}

export default async function FloristeriaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const f = t.floristeria;
  const a = business.address;
  const waLink = whatsappHref(t.contact.whatsappMessage);
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut" className="fpage">
        <section className="field field--lime fpage__head">
          <Photo slug="gerberes-fons" alt="" priority sizes="100vw" className="fpage__bg" />
          <div className="container fpage__headgrid">
            <nav className="fpage__crumbs" aria-label={f.crumbsLabel}>
              <ol>
                <li>
                  <Link href={localePath(lang, "/")}>{f.crumbHome}</Link>
                </li>
                <li aria-current="page">{f.crumbHere}</li>
              </ol>
            </nav>
            <h1 className="fpage__title">{f.title}</h1>
            <p className="lead-text fpage__lead">{f.lead}</p>
            <div className="fpage__actions">
              <ArrowButton href={telHref} variant="clavell">
                {f.call} {business.phone.display}
              </ArrowButton>
              <a className="link-tija" href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer">
                {f.directions}
              </a>
            </div>
          </div>
        </section>

        <section className="field field--paper fpage__block" aria-labelledby="que-hi-trobaras">
          <div className="container">
            <h2 id="que-hi-trobaras" className="fpage__h2">
              {f.whatTitle}
            </h2>
            <ul className="fpage__what">
              {f.what.map((it) => (
                <li key={it.name}>
                  <h3>{it.name}</h3>
                  <p>{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="field field--paper fpage__block fpage__photos" aria-labelledby="fotos-floristeria">
          <div className="container">
            <h2 id="fotos-floristeria" className="fpage__h2">
              {f.photosTitle}
            </h2>
            <div className="fpage__wall">
              {floristeriaGallery.map((slug) => {
                const p = getPhoto(slug, lang);
                return (
                  <figure key={slug}>
                    <div className="photo">
                      <Photo slug={slug} sizes="(min-width: 1024px) 384px, (min-width: 768px) 33vw, 50vw" />
                    </div>
                    {p.caption ? (
                      <figcaption>
                        {p.caption}
                        {p.sample ? <span className="fpage__sample">{f.sampleTag}</span> : null}
                      </figcaption>
                    ) : null}
                  </figure>
                );
              })}
            </div>
            {floristeriaGallery.some((slug) => getPhoto(slug, lang).sample) ? <p className="fpage__photonote">{f.photosNote}</p> : null}
            <div className="fpage__order">
              <h3 className="fpage__orderh">{f.orderTitle}</h3>
              <p className="fpage__orderp">{f.orderLead}</p>
              <div className="fpage__actions">
                <ArrowButton href={`${localePath(lang, "/")}#cataleg`} variant="clavell">
                  {f.orderCatalog}
                </ArrowButton>
                {waLink ? (
                  <a className="link-tija" href={waLink} target="_blank" rel="noopener noreferrer">
                    {t.contact.whatsapp}
                  </a>
                ) : (
                  <a className="link-tija" href={telHref}>
                    {f.call} {business.phone.display}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="field field--paper fpage__block" aria-labelledby="preguntes">
          <div className="container fpage__faqgrid">
            <h2 id="preguntes" className="fpage__h2">
              {f.faqTitle}
            </h2>
            <dl className="fpage__faq">
              {f.faq.map((it) => (
                <div key={it.q}>
                  <dt>{it.q}</dt>
                  <dd>{it.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="field field--ink fpage__block fpage__more" aria-labelledby="mes">
          <div className="container fpage__moregrid">
            <h2 id="mes" className="fpage__h2">
              {f.moreTitle}
            </h2>
            <address className="fpage__address">
              {business.name}
              <br />
              {a.street}
              <br />
              {a.postalCode} {a.city}
              <br />
              <a href={telHref}>{business.phone.display}</a>
            </address>
            <div className="fpage__links">
              <ArrowButton href={localePath(lang, "/carta")} variant="retol-inv">
                {f.cartaLink}
              </ArrowButton>
              <Link className="link-tija" href={localePath(lang, "/")}>
                {f.homeLink}
              </Link>
              <a className="link-tija" href={business.social.instagram.url} target="_blank" rel="noopener noreferrer">
                {f.instagram}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer t={t} />
      <MobileBar />
      <JsonLd data={localBusinessJsonLd(lang)} />
      <JsonLd data={websiteJsonLd(lang)} />
      <JsonLd
        data={webPageJsonLd({
          locale: lang,
          path: "/floristeria",
          name: t.meta.floristeriaTitle,
          description: t.meta.floristeriaDescription,
          crumbs: [
            { name: f.crumbHome, path: "/" },
            { name: f.crumbHere, path: "/floristeria" },
          ],
        })}
      />
    </>
  );
}
