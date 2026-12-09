# Catàleg floral immersiu i encàrrecs

La secció `#cataleg` de la pàgina d'inici és el protagonista de la web: un **arc de rams** (centre gran, veïns més petits,
caiguts i inclinats) que s'arrossega en temps real, amb el fons que canvia de color amb un revelat circular des del ram central,
elements flotants (flors, fulles, pètals) del ram actiu i el nom que entra lletra a lletra. No és una botiga: no hi ha cistella ni pagaments.
Substitueix la secció «Flors per regalar, plantes per tenir a casa», que s'ha eliminat.

## Com està fet

| Peça | Fitxer |
| --- | --- |
| Dades i configuració visual de cada ram (color, elements flotants) | `src/data/cataleg.ts` |
| Carrusel, arrossegament, color, nom animat, fitxa | `src/components/Cataleg.tsx` |
| Estils (`.cs*`) | `src/app/site.css`, bloc «catàleg floral immersiu» |
| Textos | `src/content/ca.ts`, `cataleg` |
| Enllaç d'encàrrec per WhatsApp | `src/lib/orders.ts` (sense canvis) |
| Retalls transparents dels 8 rams | `scripts/process-cataleg.py` → `public/cataleg/*.webp`, `src/data/cataleg.manifest.json` |
| Elements flotants (flors, fulles, pètals) | `scripts/process-cataleg-floats.py` → `public/cataleg/float/*.webp`, `src/data/cataleg-floats.manifest.json` |

- **Motion** (`motion/react`) per a l'arrossegament, la inèrcia (ajust al ram més proper, 500 ms) i les transformacions; CSS per al
  moviment orgànic dels elements flotants, el nom i el revelat de color (`clip-path` amb Web Animations API, 620 ms). Sense GSAP ni Three.js.
- Geometria de l'arc: el ram central és escala 1; els veïns, ~0,46 (escriptori) o ~0,52 (mòbil, tauleta i escriptori amb fitxa
  lateral, on només «assomen»); la resta, amagats (taules `SCALE`, `TILT`, `DROP`, `SPREAD_*`, `FADE_*` a `Cataleg.tsx`). La profunditat és
  només escala, posició i una opacitat moderada: cap desenfocament. S'interpolen, de manera que un ram arrossegat passa de manera contínua.
- **Composició** (tots els amples): el ram actiu és el protagonista, **centrat i gran**; a sota, només el nom, el preu («Des de …», amb la marca
  «Preu orientatiu»), el botó «Encarregar aquest ram» i un accés discret «Detalls del ram»; al final, comptador i miniatures i una nota breu
  («Imatges i preus de mostra, pendents de confirmar per Moments»). Res més a la vista per defecte (**divulgació progressiva**).
  En escriptori (≥ 1024 px) hi ha un veí a cada costat, més petits (~0,46) i semitransparents, i un tercer només si hi cap. En tauleta i mòbil els veïns només assomen.
  La mida `S` del ram es calcula a `measure()` perquè la fitxa (nom + preu + botó) quedi a la vista en 1366×768 i 1440×900.
- **Detalls del ram** (`Panel` a `Cataleg.tsx`, classes `.cs__dtrigger` / `.cs__dbody`): botó amb `aria-expanded` i `aria-controls` que desplega una regió
  (`role="region"`) amb la descripció, la composició («A la foto de mostra» mentre sigui una mostra), la disponibilitat si es coneix, la foto
  de referència real si n'hi ha i les condicions (imatge i preu de mostra, pendents de confirmar). Comença tancat; es tanca en canviar de ram i amb Escape (des de qualsevol element de la fitxa, tornant el focus al botó).
  Es plega amb una graella (`grid-template-rows` 0fr → 1fr, 280 ms) i res per sobre del botó es mou. El contingut és sempre a l'HTML (tancat: `inert` +
  `visibility: hidden`), de manera que els cercadors el llegeixen. No hi ha cap personalització ni servei afegit que el propietari no hagi confirmat: quan en
  confirmi, s'afegeix al camp corresponent de `cataleg.ts` i es mostra aquí. L'etiqueta del botó depèn de la categoria (`detailsLabel`).
- **Enquadrament normalitzat:** cada retall ocupa una àrea visual comparable (`frame()` a `Cataleg.tsx`: àrea constant sense estirar la
  imatge, amb límit d'amplada i d'alçada). Un ram ample queda més baix que un d'alt, però mai minúscul.
- **Base:** només una ombra de contacte molt suau sota el ram (`.cs__obj::after`, darrere de la imatge); cap disc, marc ni degradat sobre el producte.
  Les mostres d'Unsplash tenen un tall pla a la part baixa; amb fotos reals desapareix.
- **Elements flotants:** retirats de la vista a petició del client (res de flors, fulles ni pètals al voltant del ram). Les dades `floatingElements` de `cataleg.ts` i els fitxers de `public/cataleg/float/` es conserven per si es volen recuperar; ara no es mostren.
- Interacció: arrossegar (ratolí i tàctil, el moviment vertical de la pàgina no es bloqueja: `touch-action: pan-y`), fletxes que
  s'enganxen al ram actiu (segueixen la seva amplada), clic en un ram del costat, fletxes de teclat, Inici/Fi, miniatures grans amb
  indicador actiu (anell + escala) i comptador `01 / 08`. La indicació «Arrossega per descobrir els rams» és una càpsula discreta que
  desapareix en interactuar, i en entrar a la secció els rams es mouen un instant i tornen (una sola vegada, no en moviment reduït). No hi ha autoplay ni captura del scroll.
- Colors de fons (text `#203125`, contrast ≥ 7.8:1; text secundari ≥ 5:1): roses rosa empolvorat, lliris crema, tulipes préssec,
  temporada groc mantega, peònies rosa pàl·lid, detall lavanda, plantes verd salvia, orquídies malva.
- Accessibilitat: el contingut és HTML real (un `article` per producte, els inactius amb `hidden`); el nom animat és decoratiu
  (`aria-hidden`) i el títol accessible és a la fitxa; zona `role="status"` anuncia el ram actiu; elements flotants decoratius
  (`aria-hidden`, sense clic); amb `prefers-reduced-motion` no hi ha moviment (el color canvia directament).
- Rendiment: es pausen els moviments quan la secció no és visible; es precarreguen els elements flotants dels veïns; el primer ram
  té prioritat i la resta es carreguen en lazy.

## Substituir els rams de mostra pels reals

Tots els productes porten `isDemo: true` (les imatges són retalls d'Unsplash, no rams de Moments; la fitxa diu «A la foto de mostra»
i hi ha una nota a peu de secció). Per posar-hi un ram real:

1. Fes una foto del ram sobre fons net i neutre, bona llum, sense reflexos.
2. Afegeix-la a `SRC` de `scripts/process-cataleg.py` (retall transparent) i executa'l, o col·loca directament un WebP amb transparència a `public/cataleg/`.
   Perquè quedin bé, el retall ha de conservar flors, fulles, tiges, embolcall i test sencers, sense màscares ni degradats a la base.
   **Mai** apliquis un `fade_bottom` ni cap màscara per amagar un tall: millor una foto amb el ram sencer.
3. Si vols elements flotants propis (flors soltes, pètals, fulles del mateix ram), afegeix-los a `SPEC` de `scripts/process-cataleg-floats.py`.
4. A `src/data/cataleg.ts`: canvia `image` (amb el seu `alt` real), `floralComposition` (només el que es confirmi), `floatingElements`,
   `themeColor` si cal, i posa `isDemo: false`. El carrusel no es toca.
5. Quan no quedi cap producte de mostra, la nota desapareix sola. Esborra `public/improva/`, `src/data/improva.manifest.json` i
   `scripts/process-improva.py` (són de la versió anterior i ja no s'usen).

Preus i disponibilitat: omple `priceCents` i `availability` quan el propietari els confirmi. Si no, es mostra «Consulta el preu i la disponibilitat.».

**Memòria cau:** les imatges es serveixen amb 24 h de memòria cau; per això els manifests porten `?v=<hash>` al final de cada `src` (el calculen els
scripts). Si canvies una foto i tornes a executar els scripts, el hash canvia i tothom veu la nova immediatament.

## Fonts i llicències de les imatges de mostra

Fotos d'Unsplash (llicència Unsplash: ús comercial permès, sense atribució obligatòria), retallades i tractades per a la demo.
Cap és de Moments. Els elements flotants es treuen dels mateixos retalls (no hi ha fonts addicionals), excepte l'eucaliptus, la rosa
sola i la camamilla, que reutilitzen retalls de `public/botanica/` (també Unsplash; vegeu `docs/BOTANICA.md`).

**Origen de la difuminació antiga:** `process-cataleg.py` aplicava un `fade_bottom` que deixava transparent la part baixa de les roses, les
peònies i el detall floral. S'ha tret (ara cap ram porta degradat) i la foto antiga de les roses (un ram tallat pel marc, amb malla blanca) es va substituir per un ram rodó complet i net de fons.

| Producte | Autor de la foto de mostra | Pàgina |
| --- | --- | --- |
| Roses vermelles | Nick Karvounis | images.unsplash.com/photo-1512056495345-913a0c261dc8 |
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


## Fitxa del ram (composició final, desembre 2026)

Jerarquia: ram → nom → preu → encàrrec → detalls opcionals → navegació.

- **Nom** en tipografia editorial; **preu** discret just a sota («Des de 29,90 €» amb «Des de» en cursiva i la nota «Preu orientatiu» separada per un fil fi). Els imports són de demostració i no van a les dades estructurades.
- **Una sola acció:** «Encarregar el ram» (planta: «Encarregar la planta»; detall: «Encarregar el detall»), botó de contorn fi (1,5 px, cantonada gairebé recta) que s'omple en passar-hi per sobre; WhatsApp amb el missatge del producte actiu.
- **Detalls:** enllaç subordinat amb «+» (es gira a «×» en obrir-lo); tancat per defecte i es tanca en canviar de ram.
- **Navegació:** comptador i miniatures uniformes (mateixa mida i fons, anell només a la seleccionada). A escriptori només es veuen els dos rams veïns, més recognoscibles; els següents s'amaguen.
- Es van comparar dues variants (A: columna centrada; B: preu i encàrrec en una filera entre fils). Va guanyar A: respira millor i funciona igual a mòbil.
