# Seguretat: correccions i nova auditoria (7/12/2026)

Segueix l'auditoria inicial (Fase A). Tot s'ha comprovat amb dades fictícies, sense proves d'explotació i sense dades reals.

## 1. Correccions aplicades

| # | Correcció | Estat | Com s'ha comprovat |
|---|---|---|---|
| 1 | Capçaleres de seguretat (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `COOP`, `Permissions-Policy`) | Fet | Capçaleres reals de producció llegides des del navegador, a `/`, `/carta` i `/floristeria` |
| 2 | `dangerouslySetInnerHTML` a `CountUp.tsx` | Eliminat | Text normal; test local i axe |
| 3 | URL d'Unsplash a `Stack.tsx` | Eliminades | `grep`: cap URL externa al codi, excepte Google Maps i els perfils socials |
| 4 | Content Security Policy | **Bloquejant** a producció | Primer Report-Only: 0 violacions locals i en viu; després enforcing: 0 violacions locals i web, mapa i animacions funcionant en viu |
| 5 | `npm audit` | **0 vulnerabilitats** (info/baixa/mitjana/alta/crítica = 0) | Executat dues vegades (inici i final). No s'ha fet servir `audit fix` |
| 6 | Capçaleres efectives de Vercel | Comprovades | Abans de la correcció: només HSTS (`max-age=63072000; includeSubDomains; preload`, el posa Vercel) i `X-Robots-Tag`. Ara, totes les anteriors |
| 7 | `.gitignore` | Reforçat | `.env*` (menys `.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `service-account*.json`, `.npmrc`, fitxers locals de Supabase; `git check-ignore` ho confirma |
| 8 | Privacitat de Google Maps i recursos externs | Millorat | `referrerPolicy` a `strict-origin-when-cross-origin` (Google ja no rep la URL sencera) i `sandbox` a l'iframe. Cap altre tercer: tipografies pròpies, cap analítica, cap galeta |

### La CSP i per què no és "perfecta"
```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; frame-src https://www.google.com https://maps.google.com; object-src 'none';
base-uri 'self'; form-action 'self'; frame-ancestors 'none'; manifest-src 'self'; worker-src 'self' blob:
```
- **Sense `unsafe-eval`, sense orígens externs** (excepte el mapa), `object-src` buit, `frame-ancestors 'none'`.
- **`script-src 'unsafe-inline'` és una concessió real.** Next.js insereix scripts en línia a les pàgines estàtiques. Una CSP amb *nonce*
  exigiria renderitzar cada pàgina al servidor i perdre l'estàtic. No he fet la web dinàmica només per això, tal com s'indicava.
  Mitigació: no hi ha cap entrada d'usuari renderitzada com a HTML, i les protegeixen les altres directives. Quan hi hagi àrea privada,
  es pot passar a *nonce* només en aquelles rutes.
- **`style-src 'unsafe-inline'`:** necessari per als atributs `style=""` de React i Motion.
- Si cal provar un canvi sense bloquejar res: variable d'entorn `CSP_REPORT_ONLY=true`.
- Només s'aplica en producció (a desenvolupament Next necessita `unsafe-eval`).

## 2. Nova auditoria: els 14 controls

| # | Control | Estat | Evidència |
|---|---|---|---|
| 1 | Protecció de /admin | NO APLICA | No existeix cap ruta d'administració ni cap àrea privada |
| 2 | Autorització per recurs / RLS | **OK (provat)** | RLS a les 6 taules; 40 comprovacions + 10 restriccions de dades, amb dades fictícies, a `supabase/tests/01_rls.test.sql`; un `must_fail` i un recompte per cada rol (anon, member, admin). Provat amb mutacions: si es trenca un grant o un filtre, les proves fallen. **No provat a Supabase real** |
| 3 | Credencials al navegador | OK | Només `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_INDEXABLE`, `NEXT_PUBLIC_SUPABASE_URL` i `..._PUBLISHABLE_KEY` (públiques per disseny). Cap clau secreta al codi (cerca de patrons al codi i a tots els commits: 0). `service_role`/`secret` només apareix com a nom de rol a l'SQL i a la documentació |
| 4 | Manipulació de preus | NO APLICA | No hi ha compra. `price_cents` és opcional i `>= 0` (restricció verificada) |
| 5 | Quantitats incorrectes | NO APLICA | No hi ha carret |
| 6 | Pagaments falsos | NO APLICA | No hi ha pagaments |
| 7 | Reutilització de cupons | NO APLICA | No hi ha cupons |
| 8 | Escalada de privilegis | **OK (provat)** | El rol no té `grant update`; un trigger bloqueja canviar-lo encara que algú donés el grant per error (provat); cada perfil neix `member`; registre públic desactivat a `config.toml` (**s'ha de desactivar també al tauler**: acció teva) |
| 9 | Protecció de login | NO APLICA | No hi ha login encara |
| 10 | Prompt injection / agent d'IA | NO APLICA | No hi ha agent; mesures documentades a `docs/AREA-PRIVADA-IA.md` |
| 11 | XSS | OK | 2 `dangerouslySetInnerHTML` (era 3): JSON-LD (amb `<` escapat, dades estàtiques) i un literal fix de 1 línia. Les dades de Supabase es validen (`toNovetat`) i es mostren com a text |
| 12 | Pujada d'arxius | NO APLICA | No hi ha pujada. Prevista: bucket sense SVG, nom segur i mida, validats a la base de dades; el tipus real s'haurà de validar al servidor |
| 13 | Secrets a Git | OK | Cap patró de clau a 18 commits ni a l'arbre; cap `.env` versionat (només `.env.example`). Només historial local (com abans) |
| 14 | Injecció SQL | OK | L'app no escriu SQL: l'única consulta és una URL fixa a PostgREST (`content-source.ts`), amb host validat (`*.supabase.co` per https). Les polítiques i funcions SQL usen `search_path = ''` i cap SQL dinàmic |

### Controls addicionals

| Àrea | Estat |
|---|---|
| Capçaleres i CSP | OK (amb la concessió `unsafe-inline` explicada) |
| Dependències | `npm audit` 0. Lockfile íntegre (`integrity` a tots els paquets). Dependència nova: cap (Supabase es consulta per `fetch`, sense `supabase-js`) |
| Formularis / antispam | Només 2 cercadors GET/locals; cap formulari que enviï dades |
| Validació d'entrada | `?q=` tractat com a text; la resposta de Supabase es valida camp per camp, longitud i tipus |
| Redireccions obertes | Cap |
| Enllaços externs | Tots `rel="noopener noreferrer"`; l'iframe del mapa té `sandbox` i referrer limitat |
| Dades personals | Cap dada personal als fitxers públics ni a les fotos (sense EXIF/GPS) |
| Galetes / sessions / CORS / CSRF | No n'hi ha |
| Sourcemaps | Cap de navegador (`0` a `.next/static`) |
| Funcions `security definer` | Només a l'esquema `private`, `search_path = ''`, sense `execute` per a `public` |
| Sense Supabase | La web funciona igual: si falten variables o Supabase no respon, torna al contingut estàtic (proves) |

## 3. Riscos que queden (ordenats)

1. **Mitjà, no és tècnic: Vercel Hobby no permet ús comercial** (Termes, secció 4). Vegeu `docs/ALLOTJAMENT.md`.
2. **Baix:** `script-src 'unsafe-inline'` (explicat més amunt).
3. **Baix:** repositori de GitHub **públic**. Hi ha només codi, fotos del negoci i documents; cap secret. Convé passar-lo a privat quan acabi la demo (no ho he canviat).
4. **Baix:** l'iframe de Google Maps carrega serveis de Google (galetes de tercers dins l'iframe) en arribar a la secció. Si el negoci vol complir estrictament la normativa de galetes, es pot canviar a "clic per carregar el mapa". No ho he fet perquè canvia l'experiència; decideix tu.
5. **Informatiu:** la CSP bloquejant s'ha provat al navegador integrat i a Chrome local. No s'ha provat a Safari ni Firefox.

## 4. Què NO s'ha verificat
- Les polítiques RLS i Storage **no s'han provat contra un projecte real de Supabase** (no n'hi ha). S'han provat en un Postgres 16 local amb un Supabase simulat. Cal repetir-ho en un projecte de prova abans de tractar-ho com a definitiu.
- `supabase/config.toml` no s'ha pogut validar amb la CLI de Supabase (no instal·lada aquí).
- Cap prova d'explotació ni escaneig actiu, tal com s'ha indicat.
- L'historial de Git només és el local.
- Les versions instal·lades no tenen CVE conegudes segons `npm audit` en aquest moment; això no garanteix res cap endavant: cal repetir-ho al seguiment mensual.

## 5. Accions teves
1. A Supabase (quan es creï el projecte): desactivar "Allow new users to sign up" i deixar `public` com a únic esquema exposat.
2. Decidir allotjament (vegeu `docs/ALLOTJAMENT.md`) abans de vendre.
3. Passar el repositori a privat quan acabi la demo.
4. Decidir si el mapa ha de ser "clic per carregar".
