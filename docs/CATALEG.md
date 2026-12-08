# Catàleg floral interactiu i encàrrecs

La segona secció de la floristeria de la pàgina d'inici (`#cataleg`) és un catàleg visual: un carrusel amb profunditat
(arrossegar, fletxes del teclat, botons o triar per nom) on cada targeta és **un producte**, i sota hi ha la fitxa del
producte actiu amb el botó **Encarregar per WhatsApp**. No és una botiga: no hi ha cistella ni pagaments.

## Què hi ha ara (demo)

- **8 productes d'EXEMPLE** a `src/data/cataleg.ts`: ram de roses vermelles, de lliris blancs, de tulipes, de flors de temporada,
  de peònies, detall floral a mida, plantes d'interior i orquídies.
- **Cap preu ni disponibilitat inventats.** Sense preu es mostra «Consulta el preu i la disponibilitat»; sense disponibilitat
  no es mostra res. Quan el propietari en confirmi, s'omplen `priceCents` i `availability`.
- **Fotos provisionals** a `public/improva/` (Unsplash, llicència Unsplash: ús comercial permès, sense atribució obligatòria).
  Cada targeta mostra l'etiqueta «Foto de mostra» i el peu de la secció avisa que no són rams de Moments.
- **Encàrrec per WhatsApp** (opció A, activa): obre `wa.me/34666698708` amb un missatge ja escrit amb el nom del producte i
  espais per a la data, el pressupost i detalls. El client el veu i el pot canviar abans d'enviar: no s'envia res automàticament.
  El propietari ha confirmat que el número té WhatsApp. Si un dia no fos així, es posa `business.whatsapp.confirmed = false`
  (`src/data/business.ts`) i el botó passa a «Truca per encarregar».
- **Formulari web (opció B): preparat a la base de dades, NO activat a la web.** Vegeu més avall.

## Fotos de mostra: quines esborrar quan hi hagi les reals

Tot el que és provisional s'identifica pel nom `improva`:

| Element | Què és |
| --- | --- |
| `public/improva/` | les 24 imatges WebP de prova |
| `src/data/improva.manifest.json` | origen, autor i llicència de cada foto |
| `scripts/process-improva.py` | descarrega i converteix les fotos de mostra |
| `sample(...)` a `src/data/cataleg.ts` | cada producte que encara usa una foto de mostra |

Per canviar-les: afegeix la foto real del producte a `scripts/process-images.py` (com la resta de fotos de Moments), crea la
imatge del producte a `cataleg.ts` amb el seu `alt` real i `sample: false` (l'etiqueta «Foto de mostra» desapareix sola) i, quan
no quedi cap `sample(...)`, esborra els tres fitxers/carpetes de la taula i l'import de `improva.manifest.json`.

| Producte | Autor de la foto de mostra | Pàgina |
| --- | --- | --- |
| Roses vermelles | Tatiana Reusche | unsplash.com/photos/0qdoRy8KwRg |
| Lliris blancs | Jerry Wang | unsplash.com/photos/HKaX84_IMmA |
| Tulipes | Grigorii Shcheglov | unsplash.com/photos/vr8kXY3KWM8 |
| Flors de temporada | Niklas Ohlrogge | unsplash.com/photos/74QmIJDTD-c |
| Peònies | Volodymyr Lymariev | unsplash.com/photos/_DqCZ23ly7s |
| Detall floral | Volodymyr Lymariev | unsplash.com/photos/cpYD2MQ1DMI |
| Plantes d'interior | feey | unsplash.com/photos/bwsTJMnhcwE |
| Orquídies | Pawel Czerwinski | unsplash.com/photos/LLBHaRrsA2Y |

## Base de dades (Supabase)

Migració `supabase/migrations/20261208100000_catalog_orders.sql` (a aplicar a Supabase com les dues anteriors):

- `floral_products` rep `availability` (`available`, `limited`, `on-request` o buida), `featured` (destacat de temporada) i
  `is_sample` (fitxa de demostració). Són lectura pública només per als productes publicats.
- `order_requests` guarda les **sol·licituds** d'encàrrec (no són compres): producte (amb còpia del nom), nom, telèfon, data
  desitjada, pressupost opcional, missatge, canal, estat (`pendent`, `contactat`, `confirmat`, `en_preparacio`, `completat`,
  `cancellat`), consentiment, notes internes, `contacted_at` i `notified_at` (per a avisos futurs).
- **Accés: només l'administrador.** Els visitants no tenen cap permís (ni llegir, ni crear, ni editar). L'administrador pot
  veure-les, registrar-ne una rebuda per telèfon, canviar-ne l'estat i les notes, i esborrar-les; **no** pot editar les dades que
  ha donat el client (permís per columnes).
- **Retenció:** `private.purge_old_order_requests(12)` esborra les sol·licituds acabades amb més de 12 mesos i qualsevol altra amb
  més de 24. No s'executa sola: es programarà amb l'àrea privada. Cal publicar-ho a la política de privacitat.
- Proves: `supabase/tests/03_orders.test.sql` (dins de `npm run test:db`). S'ha validat provocant 6 errors expressos als permisos
  i a la neteja; tots s'han detectat.

## Activar el formulari (no fer-ho encara)

El formulari web només s'ha d'activar quan es compleixi tot això, tal com demana el projecte:

1. L'àrea privada permet veure i gestionar els encàrrecs (llistar, canviar l'estat, contactar el client), amb accés segur d'administrador.
2. Hi ha recepció: el propietari rep un avís de cada encàrrec nou. `notified_at` està pensat per a això.
3. El formulari envia a un **Route Handler de Next.js** que valida al servidor (longituds, telèfon, data, camp trampa, límit de
   freqüència i/o Cloudflare Turnstile) abans de desar res. La base de dades és l'última barrera, no l'única.
4. Hi ha política de privacitat publicada (qui tracta les dades, per a què, quant de temps, com esborrar-les) i el client l'accepta (`consent_at`).
5. Llavors s'aplica `supabase/drafts/order_form_public_insert.sql`: el visitant només pot **crear** una sol·licitud pendent pel canal
   web; mai llegir-la (ni la seva), editar-la o esborrar-la. La confirmació al client només es mostra un cop desada.

Camps del formulari: producte (preseleccionat des del catàleg), nom, telèfon, data desitjada, pressupost orientatiu (opcional),
missatge (opcional). Sense registre, sense pagaments. Ha de dir clarament que és una **sol·licitud pendent de confirmació**.

## Futur: àrea privada i agent d'IA (preparat, no implementat)

- Àrea privada: crear/editar/ocultar productes, pujar fotos (bucket `public-media`), preus i disponibilitat, destacar rams de
  temporada, veure encàrrecs i els seus estats, contactar el client. Tot amb les polítiques d'administrador ja provades.
- Agent d'IA (vegeu `docs/AREA-PRIVADA-IA.md`): podrà **proposar** textos o destacats a partir dels productes; sempre amb aprovació
  humana abans de publicar i sense accés a les dades personals dels encàrrecs.

## SEO i accessibilitat

- HTML semàntic: `section` amb encapçalament, un `article` per producte (tots al DOM, els inactius amb `hidden`), llista de botons
  amb el nom de cada producte, text alternatiu descriptiu a cada foto.
- **Sense dades estructurades de producte** (`Product`/`Offer`) i **sense pàgines per producte**: no hi ha preus ni estoc reals,
  i crear-les seria contingut artificial. Es faran només per a productes reals amb prou contingut.
- La web segueix `noindex` durant la demo.
- Teclat: fletxes dreta/esquerra al carrusel, botons Anterior/Següent, llista de productes per accedir-hi directament. Amb
  `prefers-reduced-motion` no hi ha animació.
