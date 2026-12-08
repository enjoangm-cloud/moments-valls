# Moments Floristeria Cafeteria, web de demostració

Web i carta digital (`/carta`) per a **Moments Floristeria Cafeteria** (Carrer Vapor de Maó, 13, Valls).
És una **demostració**: no indexa als cercadors, no té domini oficial i no modifica la fitxa de Google Maps.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 (només per a la càrrega base; els estils
propis són a `src/app/*.css` amb tokens), Motion i React Bits (`BlurText`), Lucide. Fonts autoallotjades
(`@fontsource/gloock`, `@fontsource-variable/geist`).

## Executar-la

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
npm run lint
npm run typecheck
```

## Estructura

```
src/app/[lang]/     layout i pàgines per idioma; robots, sitemap, icones, imatge Open Graph
src/proxy.ts        el català va sense prefix (/) i es reescriu internament a /ca
src/app/tokens.css  colors, tipografia, espais, ritmes (tot el disseny parteix d'aquí)
src/app/site.css    estils de components, amb tokens
src/components/     seccions de la home i components de /carta
src/content/        ca.ts (font), es.ts, en.ts: textos de la interfície; legal/: pàgines legals en 3 idiomes
src/data/           business.ts (dades del negoci), carta.ts, cataleg.ts, reviews.ts, photos.ts
public/img/         fotografies optimitzades (WebP, diverses mides)
public/improva/     fotos de MOSTRA provisionals del catàleg (Unsplash): s'esborren quan hi hagi les reals
scripts/            process-images.py (fotos de Moments), process-improva.py (fotos de mostra)
```

## Actualitzar la carta

**Només s'edita `src/data/carta.ts`.** Cap component s'ha de tocar.

- Categories → grups → plats. Cada plat té `id` únic, `name`, `price` (nombre en euros) o `sizes` (diverses mides),
  `description` i `badge` opcionals.
- L'ordre del fitxer és l'ordre a la pantalla i a les pastilles de categories.
- `allergens` existeix al model i la interfície el mostra, però **encara no s'ha omplert**: cal que el negoci
  confirmi els al·lèrgens de cada plat.
- Cada categoria té un enllaç directe: `/carta#vermuts`, `/carta#tapes`, etc. (l'`id` de la categoria).
- Després d'editar: `npm run build` (o fer commit i Vercel desplega sol).
- El model està preparat per llegir-se d'un CMS en el futur: n'hi ha prou amb substituir la constant `carta`
  per una funció que retorni el mateix tipus (`Carta`). No hi ha panell d'administració.

La carta actual és una **transcripció de les captures de la carta publicada a Google Maps** i està pendent de
validar pel negoci (vegeu més avall).

## Actualitzar la web

- **Textos**: `src/content/ca.ts`.
- **Dades de contacte, telèfon, adreça, xarxes, serveis**: `src/data/business.ts`.
- **Ressenyes**: `src/data/reviews.ts` (textos literals de ressenyes de Google).
- **Valoració (4,4 sobre 5, 281 ressenyes)**: és una dada **estàtica facilitada** (`business.rating`, amb la
  data en què es va rebre). No és en temps real; cal actualitzar-la a mà o retirar-la.
- **Fotografies**: deixa els originals en una carpeta, ajusta `scripts/process-images.py` (nom, retall) i
  executa `npm run images`. Genera `public/img/*.webp` i `src/data/photos.manifest.json`. Els textos alternatius
  i peus de foto són a `src/data/photos.ts`.
- **Colors i tipografia**: `src/app/tokens.css`.

## Indexació, SEO i entorns

- Mentre sigui demo: `noindex` per metadades, capçalera `X-Robots-Tag` i `robots.txt` amb `Disallow: /`.
- Quan el negoci autoritzi publicar-la, defineix `NEXT_PUBLIC_INDEXABLE=true` i `NEXT_PUBLIC_SITE_URL` amb el
  domini definitiu (a Vercel: Settings → Environment Variables) i torna a desplegar. Això obre `robots.txt`
  i `sitemap.xml`. Revisa abans les dades estructurades de `src/app/page.tsx`.
- Les dades estructurades (JSON-LD) només usen informació verificada; **no** inclouen valoració agregada.
- No hi ha cap clau, token ni secret al repositori. `.env.example` només documenta les variables.

## Idiomes (català, castellà i anglès)

La web és en tres idiomes: català a l'arrel (`/`), castellà a `/es` i anglès a `/en`. Tot és a `docs/IDIOMES.md`
(com funciona, on es canvia cada text i què falta revisar). Resum: els textos són a `src/content/{ca,es,en}.ts`
(el català és la font i defineix el tipus), el catàleg, la carta i les fotos tenen la seva traducció a
`src/data/{cataleg,carta,photos}.i18n.ts`, i les pàgines legals a `src/content/legal/`.

## Fotografies i drets

Les fotografies són les facilitades pel negoci. Abans de publicar-les comercialment cal **confirmar els drets d'ús**
(i el consentiment de la persona que apareix a la fotografia de la façana). La imatge de la façana havia estat
retocada amb IA; s'ha retallat per sobre del cartell de pissarra, que quedava il·legible.

## Pendent de confirmar amb el propietari

- Carta: preus, productes, descripcions i disponibilitat; al·lèrgens; preu del suplement de pa amb tomàquet;
  preus de tes (a la captura no s'assignen a cada ítem); text "Platet estrella" i "T'ho recomanem: Volcà".
- Horari (no es mostra cap; es diu "Per consultar l'horari, truca'ns").
- WhatsApp: el propietari ha confirmat que 666 69 87 08 té WhatsApp (desembre de 2026); el botó "Encarregar" del catàleg l'usa.
- Catàleg: productes, preus, disponibilitat i fotos reals (ara són d'exemple; vegeu docs/CATALEG.md).
- Drets d'ús de les fotografies; consentiment de la persona de la foto de façana; instal·lació "BAR" de caixes.
- Logotip original (vectorial) per substituir el retall que s'usa com a icona.
- "A uns 650 m de l'estació de tren": dada d'un directori públic, pendent de confirmar.
- Número de l'adreça (13; una pàgina antiga deia 11) i enllaços oficials de xarxes socials.
- Valoració 4,4 / 281 ressenyes: dada de desembre de 2026.
- No s'han fet servir afirmacions sense confirmar (anys d'història, casaments, comunions…).
- A la ressenya de Laia Buixens no s'ha corregit res; a la de Silvia Fort Baz s'ha corregit una errada
  tipogràfica evident ("excel·lelnt" per "excel·lent").
