# SEO, SEO local, AEO i GEO de Moments

Fonts consultades (Google Search Central, desembre 2026): *Dades estructurades de negoci local* i *Contingut útil i centrat en les persones*.
Cap d'aquestes pàgines garanteix posicions: el SEO és un procés de mesos i **no es promet cap posició** a Google ni cap
recomanació dels assistents d'IA.

## Què hi ha fet a la web

| Element | Estat |
|---|---|
| Metadata pròpia per pàgina (títol, descripció, canònica, Open Graph) | `/`, `/floristeria`, `/carta` |
| Pàgina `/floristeria` amb contingut original (què hi trobaràs, fotos, preguntes freqüents, adreça, telèfon) | Feta |
| JSON-LD del negoci (`Florist` + `CafeOrCoffeeShop`, amb `@id` únic) a `/` i `/floristeria`; `WebPage` + `BreadcrumbList` a `/floristeria` | Fet |
| Enllaços interns: nav → `/floristeria`; la secció de la home → `/floristeria`; `/floristeria` → `/carta` i `/` | Fets |
| `sitemap.xml` (`/`, `/floristeria`, `/carta`) i `robots.txt` | Fets; **bloquejats mentre sigui demo** |
| Nom, adreça i telèfon idèntics a tot arreu (`src/data/business.ts` és l'única font) | Fet |
| Imatges optimitzades (WebP, `srcset`, dimensions, `alt` descriptiu), HTML estàtic, una sola `h1` per pàgina | Fet |

**Deliberadament no inclòs, perquè no ho tenim confirmat:** horari, coordenades, valoració, preus, servei de flors a domicili.
Quan el propietari ho confirmi, s'afegeix a `src/lib/seo.ts` (`openingHoursSpecification`, `geo` amb 5 decimals) i es mostra a la web.
`FAQPage` no s'ha marcat: Google només en mostra resultats enriquits a webs d'organismes públics i de salut. Les preguntes són a la pàgina com a text visible, útil per a persones i per a assistents d'IA.

### Cerques que es treballen (sense repetir paraules artificialment)
Floristeria a Valls, rams de flors a Valls, flors i plantes a Valls, detalls florals a Valls, Moments Floristeria Cafeteria.
Estan a títol, `h1`, subtítols i text de `/floristeria`, escrits per a una persona. Google desaconsella el contingut fet per a cercadors.

### AEO i GEO (respostes d'IA)
No hi ha cap truc tècnic garantit. El que ajuda i no costa res:
- Respondre en text pla i concret les preguntes reals (on és, horari, com consultar flors, si es pot prendre un cafè).
- Dades coherents entre web, fitxa de Google, Instagram i Facebook (mateix nom, adreça i telèfon).
- Contingut renderitzat al servidor (ja ho és) i `robots.txt` que permeti el rastreig quan s'autoritzi la publicació.
- No inventar res: els assistents penalitzen les contradiccions entre fonts.

## Per publicar (quan el propietari ho autoritzi)
1. Domini definitiu a Vercel i `NEXT_PUBLIC_SITE_URL=https://<domini>`.
2. `NEXT_PUBLIC_INDEXABLE=true` (treu el `noindex`, obre `robots.txt` i anuncia el sitemap). Tornar a desplegar.
3. Search Console: propietat de domini, verificar per DNS, enviar `sitemap.xml`, demanar indexació de `/`, `/floristeria`, `/carta`.
4. Comprovar a "Inspecció d'URL" que Google veu la pàgina amb contingut i les dades estructurades sense errors.

## Seguiment mensual (30–45 min)

1. **Search Console → Rendiment:** anota clics, impressions, CTR i posició mitjana dels últims 28 dies i compara amb el mes anterior.
2. **Consultes:** quines paraules porten impressions? Hi ha alguna de local ("floristeria Valls", noms de flors) sense pàgina o resposta pròpia? Apunta-les.
3. **Indexació:** informe "Pàgines". Cap pàgina important en "Exclosa" o "Descoberta, sense indexar". Si n'hi ha, mira el motiu i corregeix.
4. **Pàgines amb marge:** les que tenen moltes impressions i poc CTR (revisa títol i descripció) o posició 8–20 (afegeix informació útil).
5. **Contingut:** actualitza les novetats de temporada (San Valentí, Mare de Déu, Tots Sants, Nadal, etc.), fotos noves i canvis d'horari o de carta.
6. **Tècnic:** build correcte, `Core Web Vitals` a Search Console, enllaços trencats, certificat HTTPS, `sitemap.xml` i `robots.txt` correctes.
7. **Fitxa de Google:** nombre de ressenyes i valoració, preguntes noves, publicacions i fotos del mes.
8. **Resultat:** omple la plantilla de sota i decideix les 3 accions del mes següent.

### Plantilla d'informe mensual
(Només dades reals de Search Console i de la fitxa de Google; si una dada no està disponible, s'escriu "no disponible", mai s'estima.)

```
Informe SEO de Moments. Mes: ______  Preparat per: ______

1. Resum en una frase: ______________________________________

2. Search Console (últims 28 dies)         Aquest mes   Mes anterior   Canvi
   Clics                                   ____         ____           ____
   Impressions                             ____         ____           ____
   CTR                                     ____         ____           ____
   Posició mitjana                         ____         ____           ____

3. Consultes principals (5): ____  ____  ____  ____  ____
   Consultes noves rellevants: ______________________________

4. Indexació: pàgines indexades ____  amb problemes ____  detall: ______

5. Fitxa de Google: ressenyes totals ____  valoració ____  fotos noves ____  publicacions ____

6. Canvis fets aquest mes: ______________________________

7. Problemes tècnics detectats: __________________________

8. Tres accions per al mes vinent: 1) ______ 2) ______ 3) ______
```

## Checklist de la fitxa de Google (Business Profile)
No es modifica res sense autorització del propietari ni abans de tenir accés.

- [ ] Accés de gestor concedit al nostre compte (Propietaris i gestors → Afegir).
- [ ] Nom exacte, sense paraules afegides de cerca: Moments Floristeria Cafeteria.
- [ ] Categoria principal: **Floristeria**; secundàries: **Cafeteria** i les que apliquin (confirmar-les amb el propietari).
- [ ] Adreça i telèfon idèntics als de la web (Carrer Vapor de Maó, 13, 43800 Valls; 666 69 87 08).
- [ ] Horari complet i reals, i horaris especials de festius.
- [ ] Enllaç web: el domini definitiu (i enllaç a la carta, si la fitxa ho permet).
- [ ] Serveis i atributs reals: a taula, per emportar, a domicili, terrassa, sala interior, LGBTQ+ friendly.
- [ ] Descripció honesta (no més de 750 caràcters) que expliqui floristeria i cafeteria.
- [ ] Fotografies pròpies i bones: façana, interior, flors i plantes, terrassa, carta. Un parell de fotos noves al mes.
- [ ] Productes o serveis: només els que es poden confirmar.
- [ ] Ressenyes: demanar-ne amb l'enllaç curt de la fitxa, sense incentius ni respostes copiades; contestar-les totes.
- [ ] Publicacions: una o dues al mes amb novetats de temporada, amb foto real.
- [ ] Enllaços a Instagram i Facebook coincidents amb els de la web.

## Auditoria tècnica (8 de desembre de 2026)
Passada amb SEOmator (398 regles) sobre la versió de producció en local, amb `--crawl --cwv --staging`: de 89 a 90/100 (B → A) i de 83 a 71 errors. Què es va arreglar i què queda com a decisió:

- **Fet:** metadades de cada pàgina amb `pageMetadata()` (`src/lib/seo.ts`: canònica, `og:url` igual a la canònica, imatge Open Graph); `WebSite` i `BreadcrumbList` a totes les pàgines; títol i descripcions dins l'amplada de resultat de Google (≈ 920 px, uns 130 caràcters); enllaç «Catàleg» de la barra mòbil vàlid a totes les pàgines; imatges de la primera pantalla amb càrrega immediata i la resta en `lazy`; alts de menys de 125 caràcters; `<caption>` a les taules legals; `lastmod` al sitemap; `Cache-Control` d'un dia (+ revalidació d'una setmana) per a `/img`, `/cataleg`, `/art` i `/botanica`.
- **No es toca a propòsit (demo):** `noindex`, `robots.txt` que bloqueja tot i bots d'IA bloquejats. Es reverteixen en publicar (`NEXT_PUBLIC_INDEXABLE=true`).
- **Només passa en local:** HTTP en lloc d'HTTPS, HSTS/SSL, domini del sitemap, enllaços «localhost», canònica https. Repetir l'auditoria sobre el domini real un cop publicat.
- **Pendent / decisió:** CSP amb `'unsafe-inline'` als scripts (cal renderitzar al servidor per a un nonce; vegeu `docs/SEGURETAT.md`); 420 KiB de JS no usat a la càrrega; cutouts del catàleg més grans del que es mostren (~1 MB); contrast reforçat AAA (7:1) en 13 elements; horari fora de les dades estructurades fins confirmar el dimarts.


## Multiidioma (8 de desembre de 2026)

La web té versió en català (`/`), castellà (`/es`) i anglès (`/en`). Cada pàgina té canònica pròpia, `hreflang`
creuat (ca, es, en, x-default → català) i entrades pròpies al sitemap amb les alternatives. Vegeu `docs/IDIOMES.md`.
Per a Google, l'idioma principal continua sent el català (`x-default`).
