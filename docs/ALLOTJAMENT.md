# Allotjament i domini: comparativa i recomanació

Data de la consulta: desembre 2026. Preus en dòlars tal com els publiquen els proveïdors, sense IVA; poden canviar.
Res d'això s'ha contractat ni migrat.

## El problema actual

La web és a **Vercel Hobby**. Els Termes de Vercel (secció 4) limiten el pla Hobby a ús **personal o no comercial**. Una web
d'un negoci que paga per tenir-la és ús comercial, així que **no s'hi pot deixar en producció**. Comprar el domini a
Cloudflare no canvia això: el domini només és el nom; les condicions les marca on s'allotja la web.
(Per a la demostració que s'ensenya al propietari, és un ús raonable; per a la web que ell paga, no.)

## Què necessita avui la web (comprovat)

- Totes les pàgines són **estàtiques** (`○` al build), sense rutes de servidor, sense base de dades obligatòria.
- Prova feta en una còpia temporal: amb `output: "export"` **compila i genera 5,9 MB de fitxers estàtics** (`/`, `/floristeria`, `/carta`,
  `robots.txt`, `sitemap.xml`). Només calen dos retocs: `export const dynamic = "force-static"` a `robots.ts` i `sitemap.ts`.
- Atenció: amb exportació estàtica **`headers()` de `next.config.ts` no s'aplica**; les capçaleres de seguretat i la CSP s'han
  de posar en un fitxer `_headers` (Cloudflare) o equivalent.
- Quan hi hagi àrea privada amb sessió i IA, caldran rutes de servidor: això deixa de ser un lloc estàtic.

## Alternatives

| | A. Vercel Pro + domini a Cloudflare | B. Cloudflare, exportació estàtica | C. Cloudflare Workers + OpenNext | D. Altres |
|---|---|---|---|---|
| Cost | **20 $/mes** (≈240 $/any); inclou 20 $ de consum i 1 seient; cada persona extra, 20 $/mes | **0 €** (els recursos estàtics a Workers són gratuïts i il·limitats; Pages: 500 builds/mes) | **0 $** al pla gratuït (100.000 peticions/dia) o **5 $/mes** (10 M peticions/mes) | No avaluat amb dades |
| Ús comercial | Sí (Pro) | **No verificat**: la pàgina de límits no ho diu; cal llegir les condicions de Cloudflare abans | Igual que B | — |
| Migració | Cap | Petita: `output: "export"`, `force-static`, fitxer `_headers`, perdem ISR | Mitjana: adaptador `@opennextjs/cloudflare`, configuració de Workers | — |
| Capçaleres i CSP | Funcionen tal com estan | Via `_headers` | Funcionen via Next | — |
| Next.js 16 | Natiu | N/A (HTML estàtic) | Next 16 suportat (SSG, ISR, SSR; `proxy.ts` experimental); optimització d'imatges requereix Cloudflare Images | — |
| Supabase | Sí | Sí, només des del navegador (lectura pública) | Sí, també al servidor | — |
| Àrea privada futura | Sí, sense canvis | **No**: caldria passar a C o A | Sí | — |
| Risc | Cost fix mensual | Migrar de nou quan arribi l'àrea privada | Adaptador més jove; límit de 3 MiB comprimit al pla gratuït (10 MiB al de pagament) | — |

D (Netlify, Render, Fly, servidor propi, GitHub Pages...) **no l'he consultat amb dades**; no el recomano ni el descarto.
GitHub Pages en concret no m'hi fiaria per a un negoci sense llegir-ne els termes d'ús comercial.

Nota sobre Cloudflare: per a Next.js, la seva pàgina actual recomana per defecte *vinext* (en beta) i deixa OpenNext per a
aplicacions existents amb incompatibilitats. No l'he avaluat; per a aquest projecte, OpenNext o l'exportació estàtica són
els camins realistes.

## Recomanació tècnica

1. **Ara (web sense àrea privada): B, Cloudflare amb exportació estàtica, 0 €**, un cop comprovat l'ús comercial de les
   seves condicions. És la web que s'ha venut (270 €), i no té sentit menjar-se'n el marge amb 240 $/any d'allotjament.
   El domini i el DNS queden al mateix lloc, sense configuració creuada.
2. **Quan es contracti el servei de 60 €/mes (àrea privada + IA): C (Workers + OpenNext, 5 $/mes) o A (Vercel Pro, 20 $/mes).**
   Decideix-ho aleshores amb dades reals: A és el camí amb menys feina i risc; C és més barat però demana més manteniment.
   Amb 60 €/mes d'ingrés, qualsevol de les dues és assumible.
3. **Si no vols arriscar-te ni un dia amb el tema de condicions de Cloudflare, ni migrar dues vegades:** A des del primer dia.
   És el camí més segur i més car (≈240 $/any); el pagaries tu o es repercutiria al preu.

La meva preferència: **1 → 2**, perquè el cost és zero fins que hi hagi ingressos recurrents. Només si les condicions de
Cloudflare no encaixen amb l'ús comercial, A.

## Preparació del domini (tot pendent de comprar)

1. **Compra:** al registrador de Cloudflare (preu de cost; comprova'l al moment de comprar). Tu o el propietari com a titular, mai nosaltres.
2. **DNS:** si l'allotjament és Cloudflare, el domini ja hi és. Si és Vercel (opció A), a Cloudflare crea el registre
   que indiqui Vercel (CNAME `cname.vercel-dns.com` per a `www`, o l'A que indiqui) amb **proxy desactivat (DNS only)**, per evitar dos proxies encadenats.
3. **HTTPS:** automàtic a Vercel i a Cloudflare. Mode SSL/TLS "Full (strict)" si s'activa el proxy. HSTS ja el posa Vercel;
   a Cloudflare s'activa després de comprovar que tot funciona amb HTTPS (no el desactivis un cop posat en producció).
4. **Redireccions:** `www` → apex (o al revés) amb una única versió canònica; HTTP → HTTPS; el domini `vercel.app` redirigeix al definitiu.
5. **Domini canònic:** `NEXT_PUBLIC_SITE_URL=https://<domini>` (afecta `canonical`, sitemap, Open Graph i JSON-LD).
6. **Variables d'entorn** al proveïdor: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_INDEXABLE=true` (només quan s'autoritzi), i les de Supabase (vegeu `docs/SUPABASE.md`).
7. **Supabase Auth:** Authentication → URL Configuration: "Site URL" = domini definitiu; afegeix com a "Redirect URLs" només el domini definitiu (i `http://localhost:3100/**` per a desenvolupament). No posis comodins amplis.
8. **`sitemap.xml` / `robots.txt`:** es generen a partir de `NEXT_PUBLIC_SITE_URL`; amb `INDEXABLE=true` s'obren i anuncien el sitemap.
9. **Google Search Console:** propietat de domini, verificació per DNS (registre TXT), enviar `sitemap.xml`.
10. **Google Business Profile:** quan hi hagi accés, canviar l'enllaç web al domini definitiu (vegeu `docs/SEO.md`).
11. **Retirar `noindex`** només quan el propietari ho autoritzi explícitament. L'àrea privada es protegirà amb autenticació i autorització, no amb `noindex`.

## Fonts
Termes de Vercel (secció 4, Hobby); pàgines de preus i del pla Hobby de Vercel; preus de Cloudflare Workers; documentació d'OpenNext
per a Cloudflare; límits de Cloudflare Pages; guia de Next.js a Cloudflare Workers. Tot consultat el 7/12/2026.
