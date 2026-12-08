# Documentació legal: estat i pendents

Pàgines: `/avis-legal`, `/politica-privacitat`, `/politica-cookies` (enllaçades al peu de totes les pàgines).
Dades del titular: `src/data/legal.ts`. Tot el que és `null` surt a la web com a marcador rosa "pendent: …".

> Són textos base redactats per a aquest projecte, no assessorament jurídic. Cal que el titular (o el seu gestor/assessor)
> els revisi abans de posar la web en producció definitiva. Quan es faci, treure la frase de revisió de `LegalPage.tsx`.

## Dades que ha de facilitar el propietari
- Nom i cognoms (autònom) o denominació social (societat) del titular
- NIF/CIF
- Domicili fiscal (si no és el del local)
- Correu electrònic de contacte per a temes legals i drets de protecció de dades
- Registre Mercantil (només si és societat inscrita)

## Què diu la política i per què
- **Cap cookie pròpia ni de tercers per defecte.** El web no té analítica ni publicitat; per això no hi ha bàner de cookies.
- **Mapa de Google amb dos passos:** es carrega només si la persona prem "Carrega el mapa" (consentiment explícit), perquè
  Google rep la IP i pot desar cookies. La preferència es guarda a `localStorage` (`moments-map-consent`) i es retira a
  `/politica-cookies`. Per tornar a la càrrega automàtica caldria afegir un bàner de consentiment: no ho recomano.
- **Sense formularis:** els encàrrecs van per WhatsApp o telèfon. Les dades queden a WhatsApp/Meta i al telèfon del titular.
- **Allotjament:** Vercel (EUA). Verificar a Vercel que el DPA i les clàusules contractuals tipus estan actius al compte.

## Cal actualitzar-ho si…
- s'activa el formulari d'encàrrecs (`order_requests`) o l'àrea privada amb Supabase: nova finalitat, conservació,
  encarregat (Supabase), registre d'activitats i, probablement, contracte d'encàrrec;
- s'afegeix analítica, Pixel, newsletter o ressenyes incrustades: bàner de cookies amb "Rebutjar" tan visible com "Acceptar";
- es publica la web de manera definitiva (`NEXT_PUBLIC_INDEXABLE=true`): les dades del titular han d'estar completes.

## Per verificar amb el titular/assessor
- Que el local té el full de queixa, reclamació i denúncia (l'avís legal ho esmenta).
- Termini de conservació de les consultes i encàrrecs.
- Drets d'imatge/propietat de les fotos pròpies (vegeu `docs/FOTOS.md` si existeix) i del logotip.
