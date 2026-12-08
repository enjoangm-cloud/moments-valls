import { Fact } from "@/components/LegalPage";
import { business } from "@/data/business";
import { legal } from "@/data/legal";
import type { Locale } from "@/lib/i18n";

export const avisLegalMeta: Record<Locale, { title: string; page: string; lead: string; description: string }> = {
  ca: {
    title: "Avís legal | Moments Floristeria Cafeteria",
    page: "Avís legal",
    lead: "Qui som, per a què serveix aquest web i quines condicions té.",
    description: "Avís legal i condicions d'ús del web de Moments Floristeria Cafeteria, a Valls: qui n'és el titular i com fer servir el web.",
  },
  es: {
    title: "Aviso legal | Moments Floristería Cafetería",
    page: "Aviso legal",
    lead: "Quiénes somos, para qué sirve esta web y qué condiciones tiene.",
    description: "Aviso legal y condiciones de uso de la web de Moments Floristería Cafetería, en Valls: quién es el titular y cómo usar la web.",
  },
  en: {
    title: "Legal notice | Moments Florist & Café",
    page: "Legal notice",
    lead: "Who we are, what this website is for and the terms that apply to it.",
    description: "Legal notice and terms of use for the Moments Florist & Café website in Valls: who the owner is and how to use the site.",
  },
};

export function AvisLegalBody({ locale }: { locale: Locale }) {
  const a = business.address;
  if (locale === "es") {
    return (
      <>
        <h2>1. Titular de la web</h2>
        <p>En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de que:</p>
        <dl>
          <dt>Titular</dt>
          <dd>
            <Fact locale="es" value={legal.holderName} label="nombre o denominación social del titular" />
          </dd>
          <dt>NIF/CIF</dt>
          <dd>
            <Fact locale="es" value={legal.taxId} label="NIF o CIF" />
          </dd>
          <dt>Nombre comercial</dt>
          <dd>{business.name}</dd>
          <dt>Establecimiento</dt>
          <dd>
            {a.street}, {a.postalCode} {a.city} ({a.region})
          </dd>
          <dt>Domicilio fiscal</dt>
          <dd>
            <Fact locale="es" value={legal.registeredAddress} label="domicilio fiscal, si es distinto del establecimiento" />
          </dd>
          <dt>Teléfono</dt>
          <dd>{business.phone.display}</dd>
          <dt>Correo electrónico</dt>
          <dd>
            <Fact locale="es" value={legal.email} label="correo electrónico de contacto" />
          </dd>
          {legal.commercialRegistry ? (
            <>
              <dt>Registro Mercantil</dt>
              <dd>{legal.commercialRegistry}</dd>
            </>
          ) : null}
        </dl>

        <h2>2. Objeto y uso de la web</h2>
        <p>
          Esta web presenta la floristería y cafetería Moments: sus productos y servicios, la carta, la ubicación y las formas de
          contactar. El acceso es gratuito. Quien la usa se compromete a hacerlo de forma lícita, sin dañarla ni intentar acceder a
          partes que no son públicas.
        </p>

        <h2>3. Información, precios y encargos</h2>
        <p>
          La información de la web es orientativa. Los precios de la carta y la disponibilidad de flores y plantas pueden cambiar sin
          previo aviso. Las fotografías de los ramos del catálogo son imágenes de muestra y no son necesariamente el ramo que se
          entregará.
        </p>
        <p>
          La web no permite comprar ni pagar en línea. Los encargos se hacen por WhatsApp o por teléfono, y son válidos solo cuando
          Moments los confirma (precio, disponibilidad y fecha de recogida o entrega).
        </p>

        <h2>4. Propiedad intelectual e industrial</h2>
        <p>
          Los textos, el diseño, el logotipo y el resto de elementos de la web pertenecen a Moments o se usan con autorización o con
          licencia. Algunas imágenes decorativas de flores y plantas provienen de la licencia de Unsplash. No se puede reproducir,
          distribuir ni transformar el contenido sin permiso, salvo los usos que permita la ley.
        </p>

        <h2>5. Enlaces a terceros</h2>
        <p>
          La web enlaza con servicios externos (Google Maps, Instagram, Facebook, WhatsApp). Estos servicios tienen sus propios
          términos y políticas de privacidad, y Moments no responde de ellos. El enlace no implica ninguna relación más allá de la
          informativa.
        </p>

        <h2>6. Responsabilidad</h2>
        <p>
          Moments procura que la información sea correcta y actual, pero no garantiza la ausencia de errores ni que la web esté
          siempre disponible. No se hace responsable de los daños derivados de un uso inadecuado ni de las interrupciones del
          servicio.
        </p>

        <h2>7. Reclamaciones</h2>
        <p>
          Las personas consumidoras pueden pedir en el local la hoja de queja, reclamación y denuncia, o escribir a la dirección de
          correo del titular indicada arriba.
        </p>

        <h2>8. Legislación aplicable</h2>
        <p>
          Este aviso se rige por la legislación española. Para resolver cualquier conflicto se aplicarán los juzgados y tribunales
          que correspondan según la normativa vigente; en el caso de personas consumidoras, los de su domicilio cuando así lo
          establezca la ley.
        </p>
      </>
    );
  }
  if (locale === "en") {
    return (
      <>
        <h2>1. Website owner</h2>
        <p>
          In compliance with Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), you are informed
          that:
        </p>
        <dl>
          <dt>Owner</dt>
          <dd>
            <Fact locale="en" value={legal.holderName} label="owner's name or company name" />
          </dd>
          <dt>Tax ID (NIF/CIF)</dt>
          <dd>
            <Fact locale="en" value={legal.taxId} label="NIF or CIF" />
          </dd>
          <dt>Trading name</dt>
          <dd>{business.name}</dd>
          <dt>Premises</dt>
          <dd>
            {a.street}, {a.postalCode} {a.city} ({a.region})
          </dd>
          <dt>Registered address</dt>
          <dd>
            <Fact locale="en" value={legal.registeredAddress} label="registered address, if different from the premises" />
          </dd>
          <dt>Phone</dt>
          <dd>{business.phone.display}</dd>
          <dt>Email</dt>
          <dd>
            <Fact locale="en" value={legal.email} label="contact email" />
          </dd>
          {legal.commercialRegistry ? (
            <>
              <dt>Commercial Register</dt>
              <dd>{legal.commercialRegistry}</dd>
            </>
          ) : null}
        </dl>

        <h2>2. Purpose and use of the website</h2>
        <p>
          This website presents the Moments florist and café: its products and services, the menu, the location and how to get in
          touch. Access is free of charge. Anyone using it agrees to do so lawfully, without damaging it or trying to reach parts
          that are not public.
        </p>

        <h2>3. Information, prices and orders</h2>
        <p>
          The information on the website is indicative. Menu prices and the availability of flowers and plants may change without
          notice. The photographs of the bouquets in the catalogue are sample images and are not necessarily the bouquet that will be
          delivered.
        </p>
        <p>
          The website does not allow you to buy or pay online. Orders are placed by WhatsApp or phone, and are valid only once Moments
          confirms them (price, availability and collection or delivery date).
        </p>

        <h2>4. Intellectual and industrial property</h2>
        <p>
          The texts, design, logo and other elements of the website belong to Moments or are used with permission or under licence.
          Some decorative images of flowers and plants come from the Unsplash licence. The content may not be reproduced, distributed
          or transformed without permission, except for the uses the law allows.
        </p>

        <h2>5. Third-party links</h2>
        <p>
          The website links to external services (Google Maps, Instagram, Facebook, WhatsApp). These services have their own terms and
          privacy policies, and Moments is not responsible for them. A link implies no relationship beyond providing information.
        </p>

        <h2>6. Liability</h2>
        <p>
          Moments aims to keep the information correct and up to date but does not guarantee that it is free of errors or that the
          website will always be available. It is not liable for damage arising from improper use or from service interruptions.
        </p>

        <h2>7. Complaints</h2>
        <p>
          Consumers may ask at the premises for the official complaints form, or write to the owner&apos;s email address given above.
        </p>

        <h2>8. Applicable law</h2>
        <p>
          This notice is governed by Spanish law. Any dispute will be heard by the courts that have jurisdiction under the applicable
          rules; for consumers, the courts of their place of residence where the law so provides.
        </p>
      </>
    );
  }
  return (
    <>
      <h2>1. Titular del web</h2>
      <p>En compliment de la Llei 34/2002, de serveis de la societat de la informació i de comerç electrònic (LSSI-CE), s&apos;informa que:</p>
      <dl>
        <dt>Titular</dt>
        <dd>
          <Fact value={legal.holderName} label="nom o denominació social del titular" />
        </dd>
        <dt>NIF/CIF</dt>
        <dd>
          <Fact value={legal.taxId} label="NIF o CIF" />
        </dd>
        <dt>Nom comercial</dt>
        <dd>{business.name}</dd>
        <dt>Establiment</dt>
        <dd>
          {a.street}, {a.postalCode} {a.city} ({a.region})
        </dd>
        <dt>Domicili fiscal</dt>
        <dd>
          <Fact value={legal.registeredAddress} label="domicili fiscal, si és diferent de l'establiment" />
        </dd>
        <dt>Telèfon</dt>
        <dd>{business.phone.display}</dd>
        <dt>Correu electrònic</dt>
        <dd>
          <Fact value={legal.email} label="correu electrònic de contacte" />
        </dd>
        {legal.commercialRegistry ? (
          <>
            <dt>Registre Mercantil</dt>
            <dd>{legal.commercialRegistry}</dd>
          </>
        ) : null}
      </dl>

      <h2>2. Objecte i ús del web</h2>
      <p>
        Aquest web presenta la floristeria i cafeteria Moments: els seus productes i serveis, la carta, la ubicació i les
        maneres de contactar-hi. L&apos;accés és gratuït. Qui l&apos;usa es compromet a fer-ne un ús lícit, sense danyar-lo ni
        intentar accedir a parts que no són públiques.
      </p>

      <h2>3. Informació, preus i encàrrecs</h2>
      <p>
        La informació del web és orientativa. Els preus de la carta i la disponibilitat de flors i plantes poden canviar sense
        avís previ. Les fotografies dels rams del catàleg són imatges de mostra i no són necessàriament el ram que es lliurarà.
      </p>
      <p>
        El web no permet comprar ni pagar en línia. Els encàrrecs es fan per WhatsApp o per telèfon, i són vàlids només quan
        Moments els confirma (preu, disponibilitat i data de recollida o lliurament).
      </p>

      <h2>4. Propietat intel·lectual i industrial</h2>
      <p>
        Els textos, el disseny, el logotip i la resta d&apos;elements de la web pertanyen a Moments o s&apos;usen amb autorització o
        amb llicència. Algunes imatges decoratives de flors i plantes provenen de la llicència d&apos;Unsplash. No es pot
        reproduir, distribuir ni transformar el contingut sense permís, tret dels usos que permet la llei.
      </p>

      <h2>5. Enllaços a tercers</h2>
      <p>
        El web enllaça amb serveis externs (Google Maps, Instagram, Facebook, WhatsApp). Aquests serveis tenen els seus propis
        termes i polítiques de privacitat, i Moments no en respon. L&apos;enllaç no implica cap relació més enllà de la informativa.
      </p>

      <h2>6. Responsabilitat</h2>
      <p>
        Moments procura que la informació sigui correcta i actual, però no garanteix l&apos;absència d&apos;errors ni que el web estigui
        sempre disponible. No es fa responsable dels danys derivats d&apos;un ús inadequat ni de les interrupcions del servei.
      </p>

      <h2>7. Reclamacions</h2>
      <p>
        Les persones consumidores poden demanar al local el full de queixa, reclamació i denúncia, o escriure a
        l&apos;adreça de correu del titular indicada a dalt.
      </p>

      <h2>8. Legislació aplicable</h2>
      <p>
        Aquest avís es regeix per la legislació espanyola. Per resoldre qualsevol conflicte s&apos;aplicaran els jutjats i
        tribunals que corresponguin segons la normativa vigent; en el cas de persones consumidores, els del seu domicili quan
        així ho estableixi la llei.
      </p>
    </>
  );
}
