# Revisió integral: auditoria, tipografia nova i poliment (desembre 2026)

Branca de treball: `revisio-integral` (fusionada a `main` quan build, lint, TypeScript, proves i QA van passar).

## 1. Auditoria inicial (abans de modificar)
Entorn: build de producció local (`next start`); la URL de Vercel no és accessible des de l'entorn de desenvolupament (proxy 403), de manera que el desplegament es comprova des de Vercel un cop publicat. Base: commit `a1ad053`.

| Prioritat | Troballa | Estat |
|---|---|---|
| P0 | Cap error crític: totes les rutes 200, 404 correcte, sense desbordament horitzontal, sense errors d'hidratació | — |
| P2 | Avís de consola «preload no usat» a `/`, `/floristeria` (preload de la imatge del primer pla amb `srcset`) | Corregit (s'ha tret el preload manual; `fetchPriority=high` + eager ja prioritza) |
| P2 | Tipografia Caprasimo + Bricolage: massa arrodonida/gruixuda/retro | Substituïda (vegeu §2) |
| P2 | Groc de marca com a superfície gran (hero, carta, peu, escrims) | Reduït (vegeu §3) |
| P2 | Fletxes del carrusel tapaven el nom del producte en mòbil | Corregit |
| P2 | Titular tallat a 320 px amb Bodoni | Corregit |
| P2 | Objectius tàctils < 24 px (breadcrumb, telèfon, marca de /carta) | Corregit |
| P3 | Dades pendents del propietari | Vegeu §7 |

## 2. Tipografia: tres propostes comparades
Aplicades al mateix hero i a la secció del catàleg (captures a Playwright, escriptori i mòbil):
- **A. Editorial botànica**: Cormorant Garamond + Manrope. Elegant però massa lleugera en mòbil; sobre la foto del local el titular quedava tímid; molt vista.
- **B. Mediterrània contemporània**: Fraunces (SOFT 0) + DM Sans. Molt llegible i la millor en mòbil, però és una tipografia gairebé de «plantilla editorial moderna».
- **C. Retro refinat**: Bodoni Moda + Instrument Sans. Contrast alt, to de botiga amb gust, la cursiva de *floreixen.* és el moment més fort.

Una revisió independent (agent distint, sense haver vist el treball) va triar **C**, amb ajustos. Decisió final: **C**.
Ajustos aplicats: eix òptic fix `opsz 11` (a mida gran, Bodoni és una fulla de rasoir; amb opsz baix els traços fins aguanten), pes 560 (600 en mòbil), cursiva només a l'última paraula del titular, text i UI petita en Instrument Sans (Bodoni només a ≥24 px), interlletratge 0 en mòbil, titular reduït a 320 px.
Autoallotjades (fontsource, WOFF2 amb subconjunts latin / latin-ext: cobreix à è é í ò ó ú ç ï ü l·l). Llicència: SIL OFL 1.1 (ús comercial lliure). Fitxer: `src/app/type.css` + tokens a `tokens.css`. Caprasimo, Bricolage i les fonts candidates ja no són al projecte.

## 3. Paleta
Es manté la identitat (crema `#F6F3E9`, verd botànic `#203125`, groc Moments `#D4D65C`, salvia, rosa de clavell). El groc passa a **accent** (fila d'avui de l'horari, ressalts, botons inversos, línia del peu), i deixa de ser fons de: hero, «La carta, sempre a mà», peu (ara verd profund), escrim del hero de /floristeria, capçalera de /carta i legals (ara crema/crema-2).

## 4. Catàleg: preus de demostració
- Font única: `src/data/prices.ts`, amb estat per producte `none | demo | confirmed` i `from` («Des de»). Imports en cèntims, igual que `price_cents` de la base de dades. Cap preu als components.
- Es mostra «Des de 29,90 €» + «Preu orientatiu de demostració.»; sense etiquetes d'ecommerce.
- **Barrera**: un preu `demo` no es mostra mai quan la web és indexable (`NEXT_PUBLIC_INDEXABLE=true`); només `confirmed` es pot veure en producció. Prova: `scripts/test-prices.ts` (`npm test`).
- Cap preu a JSON-LD (no hi ha Product/Offer).
- Per posar els preus reals: canviar `status` a `confirmed` i `cents`.
- Missatge de WhatsApp per producte (sense preu): «Hola! He vist el ram de roses vermelles al catàleg de Moments i m'agradaria encarregar-ne un. Em podríeu confirmar el preu i la disponibilitat? Gràcies!» (gènere i quantitat per producte). La disponibilitat queda «per confirmar»; no s'ha enviat cap missatge real en proves.
- Noms alineats amb la llista: Planta d'interior, Orquídia, Detall floral personalitzat.

## 5. Fotos reals
- (Actualitzat 9-12-2026: el propietari confirma que totes són fotos reals de Moments i s’ha tret l’etiqueta «mostra».) Les 5 fotos reals de rams (`ram-*`) i les 5 de «mostra» (`mostra-*`, noms d'imatge generada: possiblement retocades) són a `src/data/photos.ts`; les de mostra porten `sample: true` i l'etiqueta «mostra» + nota global. No s'ha pogut comparar amb els originals (no disponibles): **pendent**.
- Prova de retall de la foto real de tulipes: no és viable (primer pla sense subjecte aïllat; el model només en treu un borró). No es retalla ni s'altera cap foto real.
- Al catàleg, els productes que tenen un ram de referència real (tulipes, flors de temporada) mostren la foto real amb la llegenda «Foto real de la botiga, d'un ram semblant. No vol dir que estigui disponible.» Distinció: foto real / producte de referència / disponibilitat no confirmada / preu de demostració.
- Els retalls del carrusel continuen sent d'Unsplash (llicència Unsplash, ús comercial) i provisionals.

## 6. Verificació
- `npm run build`, `npx tsc --noEmit`, `npx eslint .`, `npm test`: OK.
- Playwright a 320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, 2560×1440 i 844×390 sobre `/`, `/floristeria`, `/carta`, `/politica-privacitat`: sense desbordament horitzontal i sense avisos de consola.
- axe-core (WCAG 2.0/2.1/2.2 A i AA + best-practice), mòbil i escriptori, 4 pàgines: 0 violacions. (Les proves automàtiques no demostren conformitat: la revisió manual de teclat, lector de pantalla i zoom de text continua recomanada.)
- Seguretat: `npm audit --omit=dev` 0 vulnerabilitats (sense `--force`); cap secret al codi ni a l'historial (només noms de rols a les migracions); capçaleres de producció verificades (CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, X-Robots-Tag noindex). No s'ha tocat Supabase, cap migració ni cap política.
- SEO: continua `noindex` durant la demo; la configuració de producció (`NEXT_PUBLIC_INDEXABLE=true`) obre robots, indexació i canonicals alhora; vegeu `docs/SEO.md`.
- Revisió independent de direcció creativa (agent distint): tipografia millor de manera clara; queda constància dels punts oberts (§8).

## 7. Pendent del propietari
- ~~Horari del dimarts~~: confirmat el 8 de desembre de 2026, igual que el dilluns (8:30–14:00).
- Confirmar que el número 666 69 87 08 té **WhatsApp** i que se'n vol fer ús comercial.
- **Preus reals** i disponibilitat del catàleg; fotos reals de cada producte; confirmar quines fotos «mostra» són reals.
- Carta: validar noms transcrits de captures de baixa resolució: ~~«Te negre xai» i «Xai latte»~~ (confirmat: *chai*), «Pernil país», «Cafè Brasilia» (marca), preus de te/infusions (la carta no els assigna) i les etiquetes «Ecològic». No s'ha canviat cap nom ni preu.
- Dades legals: titular, NIF/CIF, adreça fiscal, correu (`src/data/legal.ts`).
- Decisions d'infraestructura: Vercel Hobby (ús no comercial) vs pla de pagament; repositori privat després de la demo; migració `20261208100000_catalog_orders.sql` no aplicada; esborrar les novetats «Prova%».

## 8. Punts oberts de la revisió creativa (no fets per abast/risc)
- Els retalls del carrusel (fragments de fulla i base difuminada) són provisionals; es resolen amb les fotos reals del negoci.
- El hero encara combina local + cafeteria: es pot reorientar a un ram real quan hi hagi una foto de producte aïllable.
- Pantalles ≥ 2560 px: el contingut queda centrat en 1320 px (decisió de composició; es pot ampliar `--container`).
