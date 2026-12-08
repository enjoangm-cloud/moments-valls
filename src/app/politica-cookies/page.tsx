import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";
import { MapConsentReset } from "@/components/MapConsentReset";
import { MAP_CONSENT_KEY } from "@/data/legal";

const title = "Política de cookies | Moments Floristeria Cafeteria";
const description = "Aquest web no fa servir cookies de seguiment. Només el mapa de Google, i només si el carregues tu. Aquí t'ho expliquem al detall.";

export const metadata: Metadata = pageMetadata({ path: "/politica-cookies", title, description });

export default function CookiesPage() {
  return (
    <>
      <LegalPage title="Política de cookies" lead="Aquest web no et segueix. Només el mapa de Google pot instal·lar cookies, i només si el carregues tu.">
        <h2>1. Què són les cookies</h2>
        <p>
          Són petits fitxers que un web desa al teu navegador. Les tècniques són necessàries perquè el web funcioni; les d&apos;analítica
          o publicitat serveixen per mesurar o seguir l&apos;activitat i exigeixen el teu consentiment previ.
        </p>
  
        <h2>2. Què fa aquest web</h2>
        <ul>
          <li>No fa servir cookies d&apos;analítica, publicitat ni xarxes socials.</li>
          <li>No instal·la cookies pròpies.</li>
          <li>
            Desa una única preferència al teu navegador (<code>{MAP_CONSENT_KEY}</code>, a l&apos;emmagatzematge local) quan prems
            &laquo;Carrega el mapa&raquo;, per no tornar-te-ho a preguntar. No conté dades personals i només la crea una acció teva.
          </li>
        </ul>
  
        <h2>3. El mapa de Google</h2>
        <p>
          El mapa de la secció de contacte és de Google Maps. No es carrega fins que tu ho demanes. Quan ho fas, Google rep la teva
          adreça IP i dades del navegador i pot instal·lar-hi les seves cookies. Aquesta part és responsabilitat de Google; en tens
          la informació a la seva{" "}
          <a href="https://policies.google.com/technologies/cookies?hl=ca" target="_blank" rel="noopener noreferrer">
            política de cookies
          </a>
          . Sense carregar-lo, pots obrir la ubicació directament a Google Maps amb l&apos;enllaç &laquo;Obre a Google Maps&raquo;.
        </p>
        <table className="legal__table">
          <caption className="visually-hidden">Tecnologies que fa servir el web i què en fem</caption>
          <thead>
            <tr>
              <th scope="col">Qui</th>
              <th scope="col">Per a què</th>
              <th scope="col">Quan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Google LLC</td>
              <td>Mostrar el mapa incrustat (tercers).</td>
              <td>Només si prems &laquo;Carrega el mapa&raquo;.</td>
            </tr>
            <tr>
              <td>Aquest web</td>
              <td>Recordar que has permès el mapa (emmagatzematge local, sense dades personals).</td>
              <td>Fins que el retiris o esborris les dades del navegador.</td>
            </tr>
          </tbody>
        </table>
  
        <h2>4. Com retirar el consentiment</h2>
        <p>Pots esborrar la preferència aquí, o des de la configuració del teu navegador (esborrar dades del lloc).</p>
        <MapConsentReset />
  
        <h2>5. Canvis</h2>
        <p>
          Si en el futur s&apos;hi afegeix analítica o un altre servei de tercers, es farà demanant abans el teu consentiment i
          s&apos;actualitzarà aquesta pàgina.
        </p>
      </LegalPage>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={webPageJsonLd({ path: "/politica-cookies", name: title, description, crumbs: [{ name: "Inici", path: "/" }, { name: "Política de cookies", path: "/politica-cookies" }] })} />
    </>
  );
}
