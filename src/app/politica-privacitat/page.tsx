import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";
import { LegalPage, Fact } from "@/components/LegalPage";
import { business } from "@/data/business";
import { legal } from "@/data/legal";

const title = "Política de privacitat | Moments Floristeria Cafeteria";
const description = "Política de privacitat de Moments, a Valls: quines dades personals tracta, per a què, durant quant de temps i quins drets tens.";

export const metadata: Metadata = pageMetadata({ path: "/politica-privacitat", title, description });

export default function PrivacitatPage() {
  return (
    <>
      <LegalPage
        title="Política de privacitat"
        lead="Quines dades tractem, per a què, i com pots exercir els teus drets. Sense lletra petita."
      >
        <h2>1. Responsable del tractament</h2>
        <dl>
          <dt>Responsable</dt>
          <dd>
            <Fact value={legal.holderName} label="nom o denominació social del titular" /> ({business.name}), NIF/CIF{" "}
            <Fact value={legal.taxId} label="NIF o CIF" />
          </dd>
          <dt>Adreça</dt>
          <dd>
            {business.address.street}, {business.address.postalCode} {business.address.city}
          </dd>
          <dt>Contacte</dt>
          <dd>
            {business.phone.display} · <Fact value={legal.email} label="correu electrònic de contacte" />
          </dd>
        </dl>
  
        <h2>2. Dades que tractem i per a què</h2>
        <p>Aquest web no té formularis, comptes d&apos;usuari, newsletter, analítica ni publicitat. Només es tracten dades en aquests casos:</p>
        <table className="legal__table">
          <caption className="visually-hidden">Dades que tractem, per a què i amb quina base jurídica</caption>
          <thead>
            <tr>
              <th scope="col">Situació</th>
              <th scope="col">Dades</th>
              <th scope="col">Finalitat i base jurídica</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Visites al web</td>
              <td>Adreça IP, data i hora, navegador i pàgina sol·licitada (registres tècnics del servidor).</td>
              <td>Mostrar el web i mantenir-ne la seguretat. Interès legítim.</td>
            </tr>
            <tr>
              <td>Escrius o truques per WhatsApp o telèfon (consulta o encàrrec)</td>
              <td>Nom, telèfon i el contingut del missatge (què vols encarregar, data, etc.).</td>
              <td>Atendre la teva consulta o gestionar l&apos;encàrrec. Mesures precontractuals i execució del contracte.</td>
            </tr>
            <tr>
              <td>Carregues el mapa</td>
              <td>Adreça IP i dades del navegador, que reben Google i els seus servidors.</td>
              <td>Mostrar-te el mapa. Només passa quan prems &laquo;Carrega el mapa&raquo;. Consentiment.</td>
            </tr>
          </tbody>
        </table>
        <p>
          No fem perfils, no prenem decisions automatitzades, no enviem publicitat i no venem dades. No és obligatori donar-nos
          cap dada, però sense nom i telèfon no podem gestionar un encàrrec.
        </p>
  
        <h2>3. Destinataris i proveïdors</h2>
        <ul>
          <li>
            <strong>Allotjament del web:</strong> Vercel Inc. (Estats Units), que actua com a encarregat del tractament dels
            registres tècnics, amb les garanties de transferència internacional que acredita (clàusules contractuals tipus i/o
            Marc de Privacitat de Dades UE-EUA).
          </li>
          <li>
            <strong>WhatsApp (Meta):</strong> si ens escrius per aquí, el missatge passa pel seu servei i es regeix també per la
            seva política de privacitat.
          </li>
          <li>
            <strong>Google Maps (Google LLC):</strong> només si carregues el mapa.
          </li>
          <li>
            <strong>Administracions públiques</strong>, només si una llei ens ho exigeix.
          </li>
        </ul>
        <p>Instagram i Facebook només reben dades teves si hi fas clic i hi navegues; el web no hi incrusta cap contingut.</p>
  
        <h2>4. Quant de temps les guardem</h2>
        <p>
          Els registres tècnics, el temps mínim que necessita l&apos;allotjament per funcionar amb seguretat. Les dades d&apos;una
          consulta o encàrrec, mentre calgui per atendre&apos;l i, després, bloquejades durant els terminis en què es poden exigir
          responsabilitats legals o fiscals. Passat aquest temps s&apos;eliminen.
        </p>
  
        <h2>5. Els teus drets</h2>
        <p>
          Pots demanar l&apos;accés a les teves dades, la rectificació, la supressió, l&apos;oposició, la limitació del tractament i
          la portabilitat. Si el tractament es basa en el teu consentiment, el pots retirar quan vulguis sense que això afecti el
          que s&apos;ha fet abans. Per exercir-los, escriu a <Fact value={legal.email} label="correu electrònic de contacte" /> o
          pregunta-ho al local, indicant quin dret vols exercir i identificant-te.
        </p>
        <p>
          Si creus que no hem tractat bé les teves dades, pots reclamar davant l&apos;Agència Espanyola de Protecció de Dades
          (<a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>).
        </p>
  
        <h2>6. Menors</h2>
        <p>El web no s&apos;adreça a menors de 14 anys. Si ets menor, demana que un adult faci els encàrrecs.</p>
  
        <h2>7. Seguretat i canvis</h2>
        <p>
          Apliquem mesures tècniques i organitzatives raonables per protegir les dades. Si activem funcions noves (per exemple
          un formulari d&apos;encàrrec), actualitzarem aquesta política abans de recollir cap dada nova.
        </p>
      </LegalPage>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={webPageJsonLd({ path: "/politica-privacitat", name: title, description, crumbs: [{ name: "Inici", path: "/" }, { name: "Política de privacitat", path: "/politica-privacitat" }] })} />
    </>
  );
}
