import { Fact } from "@/components/LegalPage";
import { business } from "@/data/business";
import { legal } from "@/data/legal";
import type { Locale } from "@/lib/i18n";

export const privacitatMeta: Record<Locale, { title: string; page: string; lead: string; description: string }> = {
  ca: {
    title: "Política de privacitat | Moments Floristeria Cafeteria",
    page: "Política de privacitat",
    lead: "Quines dades tractem, per a què, i com pots exercir els teus drets. Sense lletra petita.",
    description: "Política de privacitat de Moments, a Valls: quines dades personals tracta, per a què, durant quant de temps i quins drets tens.",
  },
  es: {
    title: "Política de privacidad | Moments Floristería Cafetería",
    page: "Política de privacidad",
    lead: "Qué datos tratamos, para qué, y cómo puedes ejercer tus derechos. Sin letra pequeña.",
    description: "Política de privacidad de Moments, en Valls: qué datos personales trata, para qué, durante cuánto tiempo y qué derechos tienes.",
  },
  en: {
    title: "Privacy policy | Moments Florist & Café",
    page: "Privacy policy",
    lead: "What data we process, why, and how you can exercise your rights. No small print.",
    description: "Privacy policy of Moments in Valls: what personal data it processes, why, for how long and what rights you have.",
  },
};

export function PrivacitatBody({ locale }: { locale: Locale }) {
  const a = business.address;
  if (locale === "es") {
    return (
      <>
        <h2>1. Responsable del tratamiento</h2>
        <dl>
          <dt>Responsable</dt>
          <dd>
            <Fact locale="es" value={legal.holderName} label="nombre o denominación social del titular" /> ({business.name}), NIF/CIF{" "}
            <Fact locale="es" value={legal.taxId} label="NIF o CIF" />
          </dd>
          <dt>Dirección</dt>
          <dd>
            {a.street}, {a.postalCode} {a.city}
          </dd>
          <dt>Contacto</dt>
          <dd>
            {business.phone.display} · <Fact locale="es" value={legal.email} label="correo electrónico de contacto" />
          </dd>
        </dl>

        <h2>2. Datos que tratamos y para qué</h2>
        <p>Esta web no tiene formularios, cuentas de usuario, newsletter, analítica ni publicidad. Solo se tratan datos en estos casos:</p>
        <table className="legal__table">
          <caption className="visually-hidden">Datos que tratamos, para qué y con qué base jurídica</caption>
          <thead>
            <tr>
              <th scope="col">Situación</th>
              <th scope="col">Datos</th>
              <th scope="col">Finalidad y base jurídica</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Visitas a la web</td>
              <td>Dirección IP, fecha y hora, navegador y página solicitada (registros técnicos del servidor).</td>
              <td>Mostrar la web y mantener su seguridad. Interés legítimo.</td>
            </tr>
            <tr>
              <td>Escribes o llamas por WhatsApp o teléfono (consulta o encargo)</td>
              <td>Nombre, teléfono y el contenido del mensaje (qué quieres encargar, fecha, etc.).</td>
              <td>Atender tu consulta o gestionar el encargo. Medidas precontractuales y ejecución del contrato.</td>
            </tr>
            <tr>
              <td>Cargas el mapa</td>
              <td>Dirección IP y datos del navegador, que reciben Google y sus servidores.</td>
              <td>Mostrarte el mapa. Solo ocurre cuando pulsas &laquo;Cargar el mapa&raquo;. Consentimiento.</td>
            </tr>
          </tbody>
        </table>
        <p>
          No hacemos perfiles, no tomamos decisiones automatizadas, no enviamos publicidad y no vendemos datos. No es obligatorio
          darnos ningún dato, pero sin nombre y teléfono no podemos gestionar un encargo.
        </p>

        <h2>3. Destinatarios y proveedores</h2>
        <ul>
          <li>
            <strong>Alojamiento de la web:</strong> Vercel Inc. (Estados Unidos), que actúa como encargado del tratamiento de los
            registros técnicos, con las garantías de transferencia internacional que acredita (cláusulas contractuales tipo y/o Marco
            de Privacidad de Datos UE-EE. UU.).
          </li>
          <li>
            <strong>WhatsApp (Meta):</strong> si nos escribes por aquí, el mensaje pasa por su servicio y se rige también por su
            política de privacidad.
          </li>
          <li>
            <strong>Google Maps (Google LLC):</strong> solo si cargas el mapa.
          </li>
          <li>
            <strong>Administraciones públicas</strong>, solo si una ley nos lo exige.
          </li>
        </ul>
        <p>Instagram y Facebook solo reciben datos tuyos si haces clic y navegas por ellos; la web no incrusta ningún contenido suyo.</p>

        <h2>4. Cuánto tiempo los guardamos</h2>
        <p>
          Los registros técnicos, el tiempo mínimo que necesita el alojamiento para funcionar con seguridad. Los datos de una
          consulta o encargo, mientras haga falta para atenderlos y, después, bloqueados durante los plazos en que pueden exigirse
          responsabilidades legales o fiscales. Pasado este tiempo se eliminan.
        </p>

        <h2>5. Tus derechos</h2>
        <p>
          Puedes pedir el acceso a tus datos, la rectificación, la supresión, la oposición, la limitación del tratamiento y la
          portabilidad. Si el tratamiento se basa en tu consentimiento, puedes retirarlo cuando quieras sin que ello afecte a lo que
          se ha hecho antes. Para ejercerlos, escribe a <Fact locale="es" value={legal.email} label="correo electrónico de contacto" /> o
          pregúntalo en el local, indicando qué derecho quieres ejercer e identificándote.
        </p>
        <p>
          Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>).
        </p>

        <h2>6. Menores</h2>
        <p>La web no se dirige a menores de 14 años. Si eres menor, pide que un adulto haga los encargos.</p>

        <h2>7. Seguridad y cambios</h2>
        <p>
          Aplicamos medidas técnicas y organizativas razonables para proteger los datos. Si activamos funciones nuevas (por ejemplo
          un formulario de encargo), actualizaremos esta política antes de recoger ningún dato nuevo.
        </p>
      </>
    );
  }
  if (locale === "en") {
    return (
      <>
        <h2>1. Data controller</h2>
        <dl>
          <dt>Controller</dt>
          <dd>
            <Fact locale="en" value={legal.holderName} label="owner's name or company name" /> ({business.name}), tax ID (NIF/CIF){" "}
            <Fact locale="en" value={legal.taxId} label="NIF or CIF" />
          </dd>
          <dt>Address</dt>
          <dd>
            {a.street}, {a.postalCode} {a.city}
          </dd>
          <dt>Contact</dt>
          <dd>
            {business.phone.display} · <Fact locale="en" value={legal.email} label="contact email" />
          </dd>
        </dl>

        <h2>2. Data we process and why</h2>
        <p>This website has no forms, user accounts, newsletter, analytics or advertising. Data is processed only in these cases:</p>
        <table className="legal__table">
          <caption className="visually-hidden">Data we process, why, and on what legal basis</caption>
          <thead>
            <tr>
              <th scope="col">Situation</th>
              <th scope="col">Data</th>
              <th scope="col">Purpose and legal basis</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Visits to the website</td>
              <td>IP address, date and time, browser and page requested (technical server logs).</td>
              <td>Showing the website and keeping it secure. Legitimate interest.</td>
            </tr>
            <tr>
              <td>You write or call by WhatsApp or phone (enquiry or order)</td>
              <td>Name, phone number and the content of the message (what you want to order, date, etc.).</td>
              <td>Answering your enquiry or handling the order. Pre-contractual measures and performance of the contract.</td>
            </tr>
            <tr>
              <td>You load the map</td>
              <td>IP address and browser data, which Google and its servers receive.</td>
              <td>Showing you the map. This only happens when you press &ldquo;Load the map&rdquo;. Consent.</td>
            </tr>
          </tbody>
        </table>
        <p>
          We do not build profiles, make automated decisions, send advertising or sell data. You are not obliged to give us any
          data, but without a name and phone number we cannot handle an order.
        </p>

        <h2>3. Recipients and providers</h2>
        <ul>
          <li>
            <strong>Website hosting:</strong> Vercel Inc. (United States), acting as processor of the technical logs, with the
            international-transfer safeguards it can demonstrate (standard contractual clauses and/or the EU-US Data Privacy
            Framework).
          </li>
          <li>
            <strong>WhatsApp (Meta):</strong> if you write to us there, the message passes through its service and is also governed by
            its privacy policy.
          </li>
          <li>
            <strong>Google Maps (Google LLC):</strong> only if you load the map.
          </li>
          <li>
            <strong>Public authorities</strong>, only where the law requires it.
          </li>
        </ul>
        <p>Instagram and Facebook only receive data about you if you click through and browse there; the website embeds none of their content.</p>

        <h2>4. How long we keep it</h2>
        <p>
          Technical logs, for the minimum time the host needs to operate securely. Data from an enquiry or order, for as long as is
          needed to deal with it and then blocked for the periods in which legal or tax liabilities may be claimed. After that it is
          deleted.
        </p>

        <h2>5. Your rights</h2>
        <p>
          You can ask for access to your data, rectification, erasure, objection, restriction of processing and portability. If
          processing is based on your consent, you can withdraw it at any time without affecting what was done before. To exercise
          them, write to <Fact locale="en" value={legal.email} label="contact email" /> or ask at the premises, stating which right you
          want to exercise and identifying yourself.
        </p>
        <p>
          If you believe we have not handled your data properly, you can complain to the Spanish Data Protection Agency (
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">www.aepd.es</a>).
        </p>

        <h2>6. Minors</h2>
        <p>The website is not aimed at children under 14. If you are a minor, ask an adult to place orders.</p>

        <h2>7. Security and changes</h2>
        <p>
          We apply reasonable technical and organisational measures to protect the data. If we switch on new features (for example an
          order form), we will update this policy before collecting any new data.
        </p>
      </>
    );
  }
  return (
    <>
      <h2>1. Responsable del tractament</h2>
      <dl>
        <dt>Responsable</dt>
        <dd>
          <Fact value={legal.holderName} label="nom o denominació social del titular" /> ({business.name}), NIF/CIF{" "}
          <Fact value={legal.taxId} label="NIF o CIF" />
        </dd>
        <dt>Adreça</dt>
        <dd>
          {a.street}, {a.postalCode} {a.city}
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
    </>
  );
}
