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

- `social_posts`: esborranys de publicacions d'Instagram (text, `media_asset_id`, estat `draft → pending_approval → approved → published`, qui l'aprova i quan). Mai publicació automàtica sense aprovació.
- `ai_generation_jobs`: cada petició a la IA (tipus, estat, entrada saneada, sortida validada, cost estimat, usuari).
- `ai_usage`: consum per mes (jobs, tokens, cost) per aplicar límits mensuals. Només el servidor hi escriu.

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

## Crear el projecte (accions teves)

1. supabase.com → New project. Pla **Free** (0 €): 500 MB de base de dades, 1 GB d'emmagatzematge, i el projecte es **pausa
   després d'1 setmana sense activitat** (la web seguiria funcionant gràcies al contingut estàtic). El Pro costa des de 25 $/mes
   i només té sentit quan hi hagi àrea privada en producció. *No s'ha contractat res.*
2. Regió: **Central EU (Frankfurt) `eu-central-1`** (o París `eu-west-3`). No es pot canviar després. Escull-la específica,
   no el grup genèric "Europe".
3. Authentication → desactiva "Allow new users to sign up". Convida el correu del propietari.
4. Aplica les migracions: `npx supabase link --project-ref <ref>` i `npx supabase db push`
   (o enganxa els dos `.sql` de `supabase/migrations/` a SQL Editor, en ordre).
5. Promou el propietari, un cop, a SQL Editor: `update public.profiles set role = 'admin' where id = '<uuid de l'usuari>';`
6. A Vercel (Settings → Environment Variables) afegeix `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   La clau `secret` encara no cal; quan calgui, sense prefix `NEXT_PUBLIC_`.
7. Settings → API → "Exposed schemas": deixa només `public`. **No** hi afegeixis `private`.
8. Tipus: `npx supabase gen types typescript --project-id <ref> > src/lib/supabase/database.types.ts`.

## Per quan hi hagi àrea privada (no implementat)

Paquets `@supabase/supabase-js` i `@supabase/ssr`; `proxy.ts` (Next 16) que refresca la sessió amb `getClaims()`; al servidor,
protegir cada pàgina i acció amb `getClaims()`/`getUser()` (mai `getSession()`); comprovar el rol a la base de dades, no
només a la interfície. Les rutes privades seran dinàmiques; les públiques continuaran estàtiques. Detalls i la resta de
l'agent d'IA a `docs/AREA-PRIVADA-IA.md`.
