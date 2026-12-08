import { MapConsentReset } from "@/components/MapConsentReset";
import { MAP_CONSENT_KEY } from "@/data/legal";
import type { Locale } from "@/lib/i18n";

export const cookiesMeta: Record<Locale, { title: string; page: string; lead: string; description: string }> = {
  ca: {
    title: "Política de cookies | Moments Floristeria Cafeteria",
    page: "Política de cookies",
    lead: "Aquest web no et segueix. Només el mapa de Google pot instal·lar cookies, i només si el carregues tu.",
    description: "Aquest web no fa servir cookies de seguiment. Només el mapa de Google, i només si el carregues tu. Aquí t'ho expliquem al detall.",
  },
  es: {
    title: "Política de cookies | Moments Floristería Cafetería",
    page: "Política de cookies",
    lead: "Esta web no te sigue. Solo el mapa de Google puede instalar cookies, y solo si lo cargas tú.",
    description: "Esta web no usa cookies de seguimiento. Solo el mapa de Google, y solo si lo cargas tú. Aquí te lo explicamos al detalle.",
  },
  en: {
    title: "Cookie policy | Moments Florist & Café",
    page: "Cookie policy",
    lead: "This website does not track you. Only the Google map can set cookies, and only if you load it yourself.",
    description: "This website uses no tracking cookies. Only the Google map, and only if you load it yourself. Here is the detail.",
  },
};

export function CookiesBody({ locale }: { locale: Locale }) {
  if (locale === "es") {
    return (
      <>
        <h2>1. Qué son las cookies</h2>
        <p>
          Son pequeños archivos que una web guarda en tu navegador. Las técnicas son necesarias para que la web funcione; las de
          analítica o publicidad sirven para medir o seguir la actividad y exigen tu consentimiento previo.
        </p>

        <h2>2. Qué hace esta web</h2>
        <ul>
          <li>No usa cookies de analítica, publicidad ni redes sociales.</li>
          <li>No instala cookies propias.</li>
          <li>
            Guarda una única preferencia en tu navegador (<code>{MAP_CONSENT_KEY}</code>, en el almacenamiento local) cuando pulsas
            &laquo;Cargar el mapa&raquo;, para no volver a preguntártelo. No contiene datos personales y solo la crea una acción tuya.
          </li>
        </ul>

        <h2>3. El mapa de Google</h2>
        <p>
          El mapa de la sección de contacto es de Google Maps. No se carga hasta que tú lo pides. Cuando lo haces, Google recibe tu
          dirección IP y datos del navegador y puede instalar sus cookies. Esta parte es responsabilidad de Google; tienes la
          información en su{" "}
          <a href="https://policies.google.com/technologies/cookies?hl=es" target="_blank" rel="noopener noreferrer">
            política de cookies
          </a>
          . Sin cargarlo, puedes abrir la ubicación directamente en Google Maps con el enlace &laquo;Abrir en Google Maps&raquo;.
        </p>
        <table className="legal__table">
          <caption className="visually-hidden">Tecnologías que usa la web y qué hacemos con ellas</caption>
          <thead>
            <tr>
              <th scope="col">Quién</th>
              <th scope="col">Para qué</th>
              <th scope="col">Cuándo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Google LLC</td>
              <td>Mostrar el mapa incrustado (terceros).</td>
              <td>Solo si pulsas &laquo;Cargar el mapa&raquo;.</td>
            </tr>
            <tr>
              <td>Esta web</td>
              <td>Recordar que has permitido el mapa (almacenamiento local, sin datos personales).</td>
              <td>Hasta que lo retires o borres los datos del navegador.</td>
            </tr>
          </tbody>
        </table>

        <h2>4. Cómo retirar el consentimiento</h2>
        <p>Puedes borrar la preferencia aquí, o desde la configuración de tu navegador (borrar datos del sitio).</p>
        <MapConsentReset />

        <h2>5. Cambios</h2>
        <p>
          Si en el futuro se añade analítica u otro servicio de terceros, se hará pidiendo antes tu consentimiento y se actualizará
          esta página.
        </p>
      </>
    );
  }
  if (locale === "en") {
    return (
      <>
        <h2>1. What cookies are</h2>
        <p>
          They are small files that a website stores in your browser. Technical ones are needed for the website to work; analytics or
          advertising ones measure or track activity and require your prior consent.
        </p>

        <h2>2. What this website does</h2>
        <ul>
          <li>It does not use analytics, advertising or social-media cookies.</li>
          <li>It does not set any cookies of its own.</li>
          <li>
            It stores a single preference in your browser (<code>{MAP_CONSENT_KEY}</code>, in local storage) when you press
            &ldquo;Load the map&rdquo;, so it does not ask you again. It holds no personal data and is only created by an action of
            yours.
          </li>
        </ul>

        <h2>3. The Google map</h2>
        <p>
          The map in the contact section is from Google Maps. It does not load until you ask for it. When you do, Google receives your
          IP address and browser data and may set its own cookies. That part is Google&apos;s responsibility; you can find the
          information in its{" "}
          <a href="https://policies.google.com/technologies/cookies?hl=en" target="_blank" rel="noopener noreferrer">
            cookie policy
          </a>
          . Without loading it, you can open the location directly in Google Maps with the &ldquo;Open in Google Maps&rdquo; link.
        </p>
        <table className="legal__table">
          <caption className="visually-hidden">Technologies used by the website and what we do with them</caption>
          <thead>
            <tr>
              <th scope="col">Who</th>
              <th scope="col">What for</th>
              <th scope="col">When</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Google LLC</td>
              <td>Showing the embedded map (third party).</td>
              <td>Only if you press &ldquo;Load the map&rdquo;.</td>
            </tr>
            <tr>
              <td>This website</td>
              <td>Remembering that you allowed the map (local storage, no personal data).</td>
              <td>Until you withdraw it or clear your browser data.</td>
            </tr>
          </tbody>
        </table>

        <h2>4. How to withdraw consent</h2>
        <p>You can delete the preference here, or from your browser settings (clear site data).</p>
        <MapConsentReset />

        <h2>5. Changes</h2>
        <p>
          If analytics or another third-party service is added in the future, it will be done by asking for your consent first and
          this page will be updated.
        </p>
      </>
    );
  }
  return (
    <>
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
    </>
  );
}
