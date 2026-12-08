import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata, webPageJsonLd, websiteJsonLd } from "@/lib/seo";
import { LegalPage, Fact } from "@/components/LegalPage";
import { business } from "@/data/business";
import { legal } from "@/data/legal";

const title = "Avís legal | Moments Floristeria Cafeteria";
const description = "Avís legal i condicions d'ús del web de Moments Floristeria Cafeteria, a Valls: qui n'és el titular i com fer servir el web.";

export const metadata: Metadata = pageMetadata({ path: "/avis-legal", title, description });

export default function AvisLegalPage() {
  const a = business.address;
  return (
    <>
      <LegalPage title="Avís legal" lead="Qui som, per a què serveix aquest web i quines condicions té.">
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
      </LegalPage>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={webPageJsonLd({ path: "/avis-legal", name: title, description, crumbs: [{ name: "Inici", path: "/" }, { name: "Avís legal", path: "/avis-legal" }] })} />
    </>
  );
}
