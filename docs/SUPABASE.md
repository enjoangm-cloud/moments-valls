# Supabase: arquitectura i posada en marxa

Estat: **preparat, no connectat**. No hi ha cap projecte de Supabase creat ni cap connexió autoritzada, així que no s'ha
creat res a l'exterior. Aquest document, `supabase/migrations/` i les proves són tot el que cal per crear-lo en 15 minuts.

## Principis

1. **La web pública no depèn de Supabase.** `src/lib/content-source.ts` llegeix el contingut amb cache i revalidació (5 min)
   i, si falta la configuració o Supabase no respon (per exemple, projecte pausat), torna al contingut estàtic. Les pàgines
   continuen sent estàtiques.
2. **Denegació per defecte.** RLS activada a totes les taules; els permisos (`grant`) es tornen a donar un per un.
3. **Cap secret al navegador.** Només la clau *publishable* (pública per disseny). La clau *secret* només al servidor.
4. **Només es crea el que es fa servir.** Sis taules ara; tres més documentades per al futur.

## Model de dades (taules creades)

| Taula | Per a què | Visitant (anon) | Administrador |
|---|---|---|---|
| `profiles` | Un perfil per usuari d'Auth; conté el rol (`member` o `admin`) | Res | Tots; el rol no es canvia des de l'API |
| `categories` | Categories de producte | Llegeix | Tot |
| `floral_products` | Productes de floristeria (preu opcional: `null` = "consulta'ns") | Només `published` | Tot |
| `promotions` | Promocions amb dates | Només publicades i vigents | Tot |
| `news` | Novetats, promocions i "flor del moment" | Només publicades i no caducades | Tot |
| `media_assets` | Metadades de fotos (el fitxer és a Storage) | Només aprovades i públiques | Tot |

Esquema `private` (no exposat a l'API): `is_admin()`, el trigger que crea el perfil i el que protegeix el rol.

## Taules futures (NO creades; documentades per no improvisar)

- **Mòdul SEO multi-client** (clients, mètriques de Google, troballes, propostes, informes, cost i auditoria): esborrany executable i provat a `supabase/drafts/seo_module.sql`, descrit a `docs/SEO-MODUL.md`. **No és a `migrations/`**: no s'aplica fins que el client accepti la proposta.
- `social_posts`: esborranys de publicacions d'Instagram (text, `media_asset_id`, estat `draft → pending_approval → approved → published`, qui l'aprova i quan). Mai publicació automàtica sense aprovació.
- Peticions a la IA i consum mensual: ja són a l'esborrany (`ai_jobs`, `ai_usage`, `tenant_limits`), amb reserva atòmica de pressupost; només el servidor hi escriu.

## Seguretat: com està resolt

- **Escalada de privilegis:** (1) `profiles.role` no té `grant update` per a `authenticated`; (2) un trigger bloqueja
  qualsevol canvi de rol que no vingui de `postgres`/`service_role`; (3) cada perfil neix com a `member`;
  (4) els registres públics estan desactivats (`supabase/config.toml` i a Authentication > Sign In / Providers del tauler). L'únic
  administrador es convida des del tauler i es promou amb SQL (vegeu més avall).
- **Públic vs privat:** les polítiques de lectura pública filtren per estat (`published`, `approved`, vigència). Les columnes
  `created_by` / `uploaded_by` no es poden llegir com a visitant (grants per columna).
- **Storage:** `public-media` (públic, sense llistat, 5 MB) i `private-uploads` (privat, 10 MB). Només JPEG, PNG, WebP i AVIF; cap
  SVG. Només administradors pugen, editen o esborren, i el nom de fitxer ha de ser segur (minúscules, xifres, `- _ . /`, sense `..`).
  Una foto pendent viu a `private-uploads`; en aprovar-la, el servidor la copia a `public-media` i marca el `media_assets` com a públic.
- **Quan s'implementi la pujada (encara no):** el servidor ha de validar el tipus REAL (signatura del fitxer, no la capçalera),
  extensió, mida, permisos i generar ell el nom. Storage només comprova el `Content-Type` declarat.
- **Funcions `security definer`:** a l'esquema `private`, amb `search_path = ''`, sense `execute` per a `public`.

## Proves (dades fictícies, sense tocar cap projecte real)

```bash
npm run test:db   # necessita PostgreSQL local; aixeca un clúster temporal, aplica les migracions i prova RLS
npm test          # cercador de la carta i origen de contingut
```
`supabase/tests/01_rls.test.sql` comprova visitant, usuari sense privilegis i administrador (lectura, escriptura, escalada de
rol, Storage, restriccions de dades). S'ha comprovat que les proves **detecten** els errors: trencant a propòsit el grant del rol
i el filtre de publicació, fallen. Limitació: s'executen en un Postgres normal amb un Supabase simulat (`00_stub_supabase.sql`);
repeteix-les a Supabase real (`supabase test db` o un projecte de prova) abans de tractar-ho com a definitiu.

## Crear el projecte (accions teves, pas a pas)

Només es crea **un** projecte, per a Moments. L'esborrany del mòdul SEO (`supabase/drafts/seo_module.sql`) **no s'hi aplica** fins que el client accepti la proposta.
*No he vist el tauler en viu: els noms dels botons poden haver canviat.*

1. **Compte i organització.** supabase.com → Sign in (amb GitHub o correu; activa la verificació en dos passos al compte) → crea una organització amb nom del teu negoci, no el del client.
2. **New project.** Nom: `moments-valls`. Pla: **Free** (0 €). Limitacions: 500 MB de base de dades, 1 GB d'emmagatzematge, i el projecte es **pausa després d'1 setmana sense activitat**
   (la web continua gràcies al contingut estàtic). El Pro (des de 25 $/mes) només té sentit amb l'àrea privada en producció. No s'ha contractat res.
3. **Contrasenya de la base de dades.** Genera-la al formulari i **desa-la al gestor de contrasenyes**. No l'enganxis enlloc més ni me la passis a mi: no cal.
4. **Regió.** Una d'específica de la UE, no el grup genèric "Europe": **París `eu-west-3`** (la més propera de les opcions de la UE; Frankfurt `eu-central-1` també serveix).
   No es pot canviar després.
5. **Opcions de seguretat del formulari.** Deixa activada l'API de dades (la web llegeix per aquí). Si el formulari ofereix "RLS automàtica" per a taules noves, activa-la; si ofereix
   "exposar automàticament les taules noves", **desactiva-ho**: les nostres migracions ja donen els permisos un per un.
6. **Authentication → Sign In / Providers:** desactiva "Allow new users to sign up" (registre públic). Encara no convidis ningú.
7. **Aplica les migracions, en ordre.** SQL Editor → enganxa i executa `supabase/migrations/20261207100000_core_schema.sql` `20261207100100_rls_policies_storage.sql` i `20261208100000_catalog_orders.sql` (catàleg i sol·licituds d'encàrrec).
   Cada una ha d'acabar amb "Success". (Alternativa amb CLI: `npx supabase link --project-ref <ref>` i `npx supabase db push`; demana la contrasenya del pas 3 al teu terminal, mai en un xat.)
8. **Comprova a Table Editor** que hi ha 7 taules (les 6 de contingut i `order_requests`) i que totes diuen RLS activada; a Storage, dos buckets (`public-media` públic, `private-uploads` privat).
9. **Claus.** Botó **Connect** del projecte (o Settings → API Keys): copia la **Project URL** i la clau **publishable** (`sb_publishable_...`). Aquestes dues són públiques per disseny.
   La clau **secret** (`sb_secret_...`) no la copiïs enlloc ara: no cal fins que hi hagi àrea privada.
10. **Dades exposades.** A la configuració de l'API de dades (Integrations → Data API, o Settings → API segons la versió del tauler) deixa exposat només l'esquema `public`. **No** hi afegeixis `private`.
11. **Vercel** (Settings → Environment Variables, entorn Production i Preview): `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Redesplega.
12. **Prova que RLS fa la seva feina** (la secció Novetats encara no és a la web, així que es prova l'API directament). A SQL Editor insereix una novetat publicada i un esborrany:
    `insert into public.news (title, body, status, published_at) values ('Prova publicada', 'text', 'published', now()), ('Prova esborrany', 'text', 'draft', null);`
    Des del teu terminal: `curl "https://<ref>.supabase.co/rest/v1/news?select=title" -H "apikey: <clau publishable>"` ha de tornar **només** "Prova publicada".
    `.../rest/v1/profiles?select=*` ha de tornar un error de permisos o una llista buida, mai dades. Esborra després les files de prova (`delete from public.news where title like 'Prova%';`).
13. **Tipus:** `npx supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts` (substitueix els tipus escrits a mà).
14. **Quan hi hagi àrea privada:** convida el propietari des d'Authentication → Users i promou-lo una sola vegada amb SQL: `update public.profiles set role = 'admin' where id = '<uuid-de-l-usuari>';`.

Després, repeteix les proves de RLS contra Supabase real (`supabase test db` o un projecte de prova) abans de tractar-ho com a definitiu.

## Per quan hi hagi àrea privada (no implementat)

Paquets `@supabase/supabase-js` i `@supabase/ssr`; `proxy.ts` (Next 16) que refresca la sessió amb `getClaims()`; al servidor,
protegir cada pàgina i acció amb `getClaims()`/`getUser()` (mai `getSession()`); comprovar el rol a la base de dades, no
només a la interfície. Les rutes privades seran dinàmiques; les públiques continuaran estàtiques. Detalls i la resta de
l'agent d'IA a `docs/AREA-PRIVADA-IA.md`.
