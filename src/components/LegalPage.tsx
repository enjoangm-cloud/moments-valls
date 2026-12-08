import Link from "next/link";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { getDictionary } from "@/content";
import { localePath, type Locale } from "@/lib/i18n";

/** Dada del titular que encara no s'ha facilitat: es veu clarament a la pàgina i a docs/LEGAL.md. */
export function Pending({ children, locale = "ca" }: { children: string; locale?: Locale }) {
  return (
    <span className="legal__pending">
      {getDictionary(locale).legalPage.pending}: {children}
    </span>
  );
}

/** Mostra la dada si existeix, o el marcador de pendent. */
export function Fact({ value, label, locale = "ca" }: { value: string | null; label: string; locale?: Locale }) {
  return value ? <>{value}</> : <Pending locale={locale}>{label}</Pending>;
}

export function LegalPage({ locale, title, lead, children }: { locale: Locale; title: string; lead: string; children: ReactNode }) {
  const t = getDictionary(locale);
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut">
        <section className="field field--paper2 legal__head">
          <div className="container fpage__headgrid">
            <nav className="fpage__crumbs" aria-label={t.floristeria.crumbsLabel}>
              <ol>
                <li>
                  <Link href={localePath(locale, "/")}>{t.legalPage.home}</Link>
                </li>
                <li aria-current="page">{title}</li>
              </ol>
            </nav>
            <h1 className="legal__title">{title}</h1>
            <p className="lead-text">{lead}</p>
          </div>
        </section>
        <section className="field field--paper legal__body">
          <div className="container">
            <div className="legal__prose">{children}</div>
            <p className="legal__note">{t.legalPage.updated(t.legalPage.updatedOn)}</p>
          </div>
        </section>
      </main>
      <Footer t={t} />
      <MobileBar />
    </>
  );
}
