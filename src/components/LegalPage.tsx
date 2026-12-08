import Link from "next/link";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/MobileBar";
import { getDictionary } from "@/content/ca";
import { legal } from "@/data/legal";

const t = getDictionary("ca");

/** Dada del titular que encara no s'ha facilitat: es veu clarament a la pàgina i a docs/LEGAL.md. */
export function Pending({ children }: { children: string }) {
  return <span className="legal__pending">pendent: {children}</span>;
}

/** Mostra la dada si existeix, o el marcador de pendent. */
export function Fact({ value, label }: { value: string | null; label: string }) {
  return value ? <>{value}</> : <Pending>{label}</Pending>;
}

export function LegalPage({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <>
      <Nav nav={t.nav} />
      <main id="contingut">
        <section className="field field--paper2 legal__head">
          <div className="container fpage__headgrid">
            <nav className="fpage__crumbs" aria-label="Camí de navegació">
              <ol>
                <li>
                  <Link href="/">Inici</Link>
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
            <p className="legal__note">
              Darrera actualització: {legal.updatedOn}. Text base preparat per al projecte i pendent de revisió pel titular
              (o el seu assessor) abans de publicar la web de manera definitiva.
            </p>
          </div>
        </section>
      </main>
      <Footer t={t} />
      <MobileBar />
    </>
  );
}
