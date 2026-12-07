# Mòdul SEO continuat: arquitectura reutilitzable multi-client (NO implementat)

Estat: **només disseny i un esborrany de base de dades provat en local**. No hi ha cap integració amb Google, cap clau d'IA, cap
projecte de Supabase ni cap cost. No es construeix res fins que el client accepti la proposta (vegeu "Portes de decisió").

Forma part del servei de 60 €/mes junt amb l'assistent d'Instagram (`docs/AREA-PRIVADA-IA.md`). Comparteixen base de dades,
autenticació, aprovació humana, límits de cost i registre d'auditoria. El procediment manual que aquest mòdul automatitza és a
`docs/SEO.md` (secció "Procediment mensual").

## 1. Què farà i què no (abast honest)

| Fa | No fa |
|---|---|
| Descarrega cada dia les mètriques de Search Console i, més endavant, de la fitxa de Google, i les **guarda ell** | No toca la web, la fitxa de Google ni Instagram: tot és **només lectura** |
| Detecta oportunitats i problemes amb **regles deterministes** (SQL) | No publica ni canvia res sense una persona que ho aprovi |
| Fa servir la IA per **explicar, prioritzar i redactar** propostes a partir de xifres agregades | No promet posicions a Google ni que cap assistent d'IA recomani el negoci |
| Genera l'informe mensual en esborrany; una persona el revisa | No envia res al client automàticament (no hi ha proveïdor de correu contractat) |
| Mesura la presència en assistents d'IA amb una **mostra** de preguntes | No ofereix una "posició" a ChatGPT/Gemini: no existeix una dada oficial així |

El valor és la **continuïtat i el criteri**: Google només conserva 16 mesos de dades de rendiment, i sense un historial propi
no es poden comparar anys ni demostrar què ha funcionat.

## 2. Flux general

```
Google Search Console API ─┐                       (Fase 3)
Business Profile API ──────┼─► SYNC (cada dia) ─► Postgres (taules gsc_*, gbp_*) ─► REGLES SQL ─► findings
CSV manual (alternativa) ──┘        │ idempotent                                          │
                                    ▼                                                     ▼
                              sync_runs (estat, errors)               IA (opcional, amb límit de cost): rep xifres agregades,
                                                                      torna JSON validat ─► recommendations (draft)
                                                                                                 │
                    persona revisa ─► pending_approval ─► APROVA (propietari/admin, amb sessió) ─► applied
                                                                                                 │
                                          informe mensual (draft) ─► revisió ─► approved ─► sent (manualment)
```

Cada pas escriu a la base de dades i res depèn d'un pas següent: si la IA falla, les troballes i les xifres continuen disponibles.

## 3. Fonts de dades (xifres comprovades a la documentació de Google, des. 2026)

| Font | Què dóna | Límits i condicions comprovats |
|---|---|---|
| **Search Console API** (Search Analytics) | Clics, impressions, CTR i posició per data, consulta, pàgina, país, dispositiu, tipus de cerca. Dimensions documentades: `page`, `query`, `country`, `device`, `date`, `searchAppearance`, `brandedClassification`, `hour` | Màxim **25.000 files per petició** (paginació amb `startRow`); l'API exposa com a màxim **50.000 files per dia i tipus de cerca**; dades disponibles amb **2–3 dies de retard**; només **16 mesos** d'historial (no es pot recuperar res més antic); quota per lloc **1.200 consultes/minut**; permís `webmasters.readonly` |
| **URL Inspection API** (opcional) | Estat d'indexació d'una URL | **2.000 consultes/dia per lloc** |
| **Business Profile Performance API** | Mètriques diàries (p. ex. clics al web, trucades, sol·licituds d'indicacions) i paraules clau mensuals amb què et troben | Cal **sol·licitar accés** a Google (formulari) i esperar aprovació; abans la quota és 0; el compte ha de ser propietari o administrador de la fitxa |
| **Preguntes a assistents d'IA** (mostra) | Si el negoci s'esmenta en respostes a preguntes locals | Sense API oficial de "visibilitat"; resultats variables; vegeu secció 9 |

Detall que importa: demanar el total sense dimensions `page`/`query` dóna recomptes més exactes que sumar les files, així que es guarden
**dues taules**: totals diaris (`gsc_daily`) i detall per consulta i pàgina (`gsc_query_page_daily`).

**Accés al compte del client**
- Search Console, via compte de servei afegit com a usuari de només lectura a la propietat del client (un pas d'un minut per al client;
  sense *tokens* que caduquen). Alternativa: OAuth per client. *No he comprovat en aquesta sessió el mètode exacte a la documentació de Google;
  es valida amb el primer client de prova.* Si s'usa OAuth, comprova si l'app necessita verificació de Google.
- Business Profile: OAuth del propietari de la fitxa (el correu ha de constar com a propietari/administrador). Fins que Google aprovi
  l'accés, es treballa amb exportació manual mensual (CSV) a la mateixa taula.
- Secrets: a **Supabase Vault** o variables d'entorn del servidor; a la taula només hi ha la referència (`secret_id`). Mai al navegador.

## 4. Model de dades

Esborrany executable: `supabase/drafts/seo_module.sql` (no és a `migrations/`, no s'aplica a cap projecte). Proves:
`supabase/tests/02_seo_module.test.sql`, que `npm run test:db` executa en un Postgres local amb dades fictícies.

| Grup | Taules |
|---|---|
| Clients | `tenants`, `tenant_members` (rols `owner`, `editor`, `viewer`) |
| Configuració | `sites`, `integrations` (estat i referència al secret, mai el secret), `seasonal_events`, `aeo_probes` |
| Mètriques | `gsc_daily`, `gsc_query_page_daily`, `gbp_daily`, `sync_runs` |
| Anàlisi | `findings` (regles), `recommendations` (regles o IA), `reports` |
| Cost i control | `tenant_limits`, `ai_jobs`, `ai_usage`, `audit_log` |

Decisions de disseny:
- **`tenant_id` a totes les taules noves**, amb claus foranes compostes `(site_id, tenant_id)`: la base de dades rebutja una fila d'un
  client penjada del lloc d'un altre.
- **L'aïllament és RLS** (`private.is_tenant_member`), no la interfície. L'administrador de la plataforma (`profiles.role = 'admin'`) veu tots els clients.
- **El client no escriu mètriques.** Només el servidor, amb la clau secreta. El client només pot canviar l'estat de troballes i propostes.
- **Un client no pot llegir `secret_id`** (permís per columna). `ai_jobs` no té lectura per a clients.
- **Dades, no codi, per a cada vertical:** el calendari de temporada (Sant Jordi, Dia de la Mare, Tots Sants...) i les preguntes de la mostra
  d'IA són files per client. Un nou client és un conjunt de dades, no un fork.
- **Només les taules noves** porten `tenant_id`. Les de la web de Moments (`floral_products`...) no es modifiquen fins que un segon client necessiti catàleg.
- **Un sol projecte de Supabase per ara** (web de Moments + plataforma). Es reconsidera si hi ha 3 o més clients o si un client exigeix
  aïllament per contracte (llavors, un projecte per a la plataforma separat del de les webs).
- **Retenció:** les mètriques es guarden mentre dura el servei; en acabar, `delete from tenants` esborra tot en cascada (provat) i es lliura una exportació al client.
- Estimació meva (no mesurada): un negoci local genera de l'ordre de desenes de milers de files l'any a `gsc_query_page_daily`, uns pocs MB; el límit de 500 MB del pla gratuït no és el problema, la pausa per inactivitat sí que ho és en producció.

## 5. Recollida periòdica

- **Planificació:** Supabase Cron (`pg_cron`) crida una *Edge Function* cada dia; recomanació oficial: màxim 8 tasques alhora i menys de 10 minuts cadascuna.
- **Límits d'una Edge Function** (documentats): 150 s de temps de rellotge al pla gratuït i 400 s al Pro; **2 s de CPU** per execució; 256 MB. Conseqüència de disseny:
  una execució processa **un client i una finestra petita** i escriu per lots; el repartidor crea files `pending` a `sync_runs` i cada execució en consumeix una.
  Si algun volum de dades no hi cap, el pla B és un procés programat fora de Supabase (p. ex. GitHub Actions o un *worker*), amb la mateixa taula de control.
- **Finestra mòbil:** cada dia es tornen a demanar els darrers 10 dies (Google recomana buscar les dades disponibles més recents) i es fa *upsert*; així es corregeixen les xifres que Google acaba de fixar.
- **Idempotència:** `unique (integration_id, range_start, range_end)` i claus primàries per dia; reintentar mai duplica.
- **Alta d'un client:** una sola càrrega inicial de fins a 16 mesos; després, el procés diari.
- **Errors:** estat `error` a `integrations` i `sync_runs`, avís a l'administrador; la IA no s'executa sobre dades incompletes (regla `data_gap`).
- **Demo:** mentre `sites.indexable = false` no s'analitza res ni es generen propostes (la web té `noindex`).

## 6. Detecció d'oportunitats i problemes (regles, no IA)

Totes són SQL sobre les taules anteriors i escriuen a `findings` amb l'**evidència numèrica**. Els llindars són paràmetres que s'han de calibrar amb dades reals;
amb pocs clics, les variacions són soroll, per això cada regla exigeix un mínim d'impressions.

| Regla | Detecta | Proposta típica |
|---|---|---|
| `striking_distance` | Consultes amb posició mitjana 8–20 i impressions suficients | Reforçar o crear contingut (p. ex. `/floristeria`), enllaços interns |
| `low_ctr_for_position` | Pàgines a les primeres posicions amb CTR per sota de la mediana del propi lloc | Reescriure títol i descripció |
| `click_drop` | Pàgina o consulta amb caiguda gran de clics respecte al període anterior | Revisar canvis, estacionalitat, indexació |
| `new_queries` | Consultes noves amb impressions | Idees de contingut local |
| `cannibalization` | La mateixa consulta repartida entre dues pàgines | Unificar o diferenciar |
| `branded_split` | Pes de les consultes de marca (dimensió `brandedClassification`) | Distingir "ens coneixen" de "ens troben" |
| `gbp_drop` | Caiguda de trucades, indicacions o clics al web a la fitxa | Revisar fitxa, fotos, ressenyes |
| `seasonal_prep` | Esdeveniment proper (`lead_days`) sense proposta de campanya | Proposta de campanya i contingut |
| `data_gap` | Sense dades noves o sincronització fallida | Avisar abans d'analitzar |

## 7. Anàlisi amb IA (capa opcional per sobre de les regles)

**Què fa:** rep les troballes i xifres agregades del mes i retorna (a) un resum en llenguatge clar, (b) prioritats raonades i (c) esborranys de propostes
SEO, AEO, GEO, de contingut i de campanya de temporada. Les xifres sempre venen de SQL; la IA no les calcula.

**Garanties (heretades de `docs/AREA-PRIVADA-IA.md`):**
- Entrada: només dades agregades i text curt. Les consultes de cerca i els títols de pàgina són **dades no fiables**, es delimiten com a tals i el *system prompt* prohibeix obeir-hi instruccions.
- Cap eina amb efectes: la IA només retorna text estructurat.
- Sortida: JSON amb esquema fix, validat; es rebutja si no hi encaixa; text sempre renderitzat com a **text**; sense afirmacions de posició garantida ni xifres que no vinguin de l'entrada.
- Es desa `input_hash`: la mateixa entrada no es torna a pagar.
- Model: un de petit per classificar i un de mitjà per a l'informe mensual; l'API per lots (50 % més barata) és adequada perquè no és urgent. El proveïdor es decideix en contractar (**cap API d'IA es contracta sense autorització**).

## 8. Informes mensuals

Estat: `draft → pending_approval → approved → sent`. Contingut (plantilla a `docs/SEO.md`): clics, impressions, posició i CTR amb comparació amb el mes anterior i amb
l'any anterior quan hi hagi dades; pàgines i consultes que pugen i baixen; fitxa de Google; troballes obertes; 3–5 propostes prioritzades; calendari de temporada; què s'ha fet el mes anterior.
Format: HTML/PDF a un bucket privat per client, amb URL signada de curta durada. L'enviament és **manual** després d'aprovar (no hi ha proveïdor de correu).
Cap xifra s'inventa: si no hi ha dades suficients, l'informe ho diu.

## 9. Propostes SEO, AEO, GEO, contingut i campanyes

- **SEO local:** pàgines i textos nous, títols, descripcions, enllaços interns, dades estructurades vàlides i coherència del nom, adreça i telèfon.
- **AEO (respostes directes):** preguntes reals que fa la gent (a partir de consultes noves) contestades en text breu i verificable a la web; FAQ real, mai marcat artificial.
- **GEO (assistents d'IA):** el que sí es pot controlar: contingut clar i citable, dades estructurades, fitxa de Google al dia i coherència de dades. **El que es pot mesurar** és poc:
  una **mostra** mensual de preguntes (`aeo_probes`) amb el resultat (`mentioned`), verificada per una persona (`human_verified`). Es presenta com a "presència a la mostra", mai com a posició.
- **Campanyes de temporada:** el calendari per client (`seasonal_events`) dispara una proposta `lead_days` abans: text per a la web, idees per a Instagram i fotos a demanar al propietari.
  Els preus, descomptes i disponibilitat **només** els escriu el propietari.

## 10. Aprovació humana (la fa complir la base de dades)

| Pas | Qui el pot fer |
|---|---|
| Crear esborrany (`draft`) i enviar-lo a revisió | Servidor/IA, editor, propietari, administrador |
| Aprovar, rebutjar, marcar com a aplicat o enviat | **Només** propietari del client o administrador, **amb sessió humana** |

Trigger `private.guard_approval`: valida les transicions (`draft → pending_approval → approved → applied/sent`; cap salt ni retrocés),
posa ell `approved_by` i `approved_at` (no es poden falsejar) i escriu a `audit_log`. Un procés del servidor, que no té sessió, **no pot aprovar mai**; ho proven les proves.
Qualsevol canvi a la web el fa una persona (revisió i *pull request*); el sistema només proposa i registra.

## 11. Control de costos i límits

- `tenant_limits`: límit mensual de cost (per defecte 3 €), de peticions (per defecte 60), percentatge d'avís (80 %) i **interruptor d'emergència** per client.
- `ai_reserve_budget` **reserva** el cost estimat abans de cridar al proveïdor (bloqueig per fila: dues peticions simultànies no se salten el límit) i `ai_settle_job` el **liquida** amb el cost real. Només `service_role` les pot executar.
- Segon límit al panell de facturació del proveïdor d'IA; mida màxima d'entrada i `max_tokens` fixos; límit de peticions a rutes privades.
- Els costos de proveïdors (preus oficials, des. 2026) són: Supabase Pro des de 25 $/mes; IA: Haiku 5.5 a 0,10 $ entrada / 0,50 $ sortida i Sonnet 5.5 a 2 $ / 10 $ per milió de tokens, 50 % menys amb l'API per lots.

**Cost d'IA per client (estimació meva, no mesurada):** un informe amb unes 40.000 tokens d'entrada i 4.000 de sortida amb Sonnet 5.5 són uns 0,12 $ a preu estàndard
(0,06 $ per lots). Amb unes quantes crides més (propostes, mostra d'IA), l'ordre de magnitud és **menys d'1 $ al mes per client**; el límit de 3 € deixa marge ampli.
El cost real de la plataforma és el **temps humà**.

| Clients | Ingressos (60 €/mes cadascun) | Costos fixos aproximats* | Marge abans d'impostos i del teu temps |
|---|---|---|---|
| 1 | 60 | Supabase Pro 25 + allotjament 0–20 + IA ≈ 1 | ≈ 14–34 |
| 5 | 300 | 25 + 0–20 + IA ≈ 5 | ≈ 250–270 |
| 10 | 600 | 25 + 0–20 + IA ≈ 10 | ≈ 545–565 |

\* Xifres en la moneda que publica cada proveïdor, sense convertir ni IVA. L'allotjament depèn de la decisió pendent (`docs/ALLOTJAMENT.md`). No inclou l'assistent d'Instagram (la IA amb imatges costa més i no està estimada).
**Objectiu de treball manual:** menys de 45 minuts al mes per client (revisar l'informe, aprovar propostes, aplicar els canvis). Si s'excedeix, el preu de 60 € no és rendible; cal mesurar-ho amb els primers clients.

## 12. Seguretat i privacitat

- **Mínim privilegi:** permisos de només lectura a Google; clau *secret* de Supabase només al servidor, una per component, rotable.
- **Dades personals:** les mètriques de Search Console són agregades i Google omet per privacitat les consultes poc freqüents (comprovar en implementar); **no es recullen ressenyes ni dades de clients finals** al mòdul. Si algun dia es fa, cal revisar privacitat abans.
- **Contracte i RGPD:** quan hi hagi clients, caldrà un contracte d'encàrrec de tractament (tu com a encarregat) i política de conservació; regió de Supabase a la UE. Cal assessorament legal; aquest document no és assessorament legal.
- **Sortida del client:** exportació de les seves dades i esborrat en cascada.
- **Superfície:** les rutes del panell seran dinàmiques, amb autenticació i autorització al servidor (`getClaims()`), `noindex`, *rate limiting* i CSP; es repetirà l'auditoria abans de producció.
- **Aïllament demostrat en proves:** un client només veu les seves files; un visor no escriu res; un editor no aprova; el servidor no aprova; ningú llegeix `secret_id`; els límits de cost s'apliquen. *Provat en un Postgres local amb Supabase simulat; cal repetir-ho a Supabase real.*

## 13. Reutilitzar-ho per a un client nou

1. Crear `tenants`, `tenant_members` (propietari), `sites` i `tenant_limits`.
2. El client afegeix el compte de servei a Search Console (només lectura); es crea `integrations` i es fa la càrrega inicial.
3. Carregar el calendari de temporada i les preguntes de la mostra del seu sector (dades, no codi).
4. Activar regles i límits per defecte; revisar després d'un mes amb dades reals.
5. Business Profile: sol·licitar accés a l'API a Google (pot trigar) i, mentrestant, exportació manual.
Tot el que és específic d'un sector és una fila; la lògica és la mateixa.

## 14. Fases i portes de decisió

| Fase | Contingut | Condició per començar |
|---|---|---|
| 0 (feta) | Aquest document, esborrany SQL i proves locals | — |
| 1 | Projecte de Supabase, esquema aplicat, regles sobre dades **importades manualment** (CSV de Search Console) i informe en esborrany | Client accepta la proposta; projecte creat; web en domini real i indexable |
| 2 | Sincronització automàtica de Search Console, panell amb aprovació, límits de cost | Compte de Google Cloud i permís del client (accions teves) |
| 3 | Business Profile (lectura) | Accés a l'API aprovat per Google |
| 4 | IA: propostes i informe | **Proveïdor d'IA contractat amb límit de despesa (autorització expressa)** |
| 5 | Mostra d'assistents d'IA i plantilles per a nous sectors | Almenys un client amb dades reals |

**Mai sense autorització expressa:** crear projectes o comptes de Google Cloud, demanar accés a APIs, contractar IA o Supabase Pro, connectar la fitxa de Google, publicar res.

## 15. Què no està verificat

- Les polítiques RLS i les funcions només s'han provat en un Postgres local amb un Supabase simulat. Les proves detecten errors (s'han trencat a propòsit 4 regles i fallen), però no substitueixen una prova a Supabase real.
- Les Edge Functions, Cron, Vault i l'accés amb compte de servei a Search Console **no s'han provat**: els límits són els de la documentació.
- Els llindars de les regles són punts de partida sense calibrar; amb pocs clics donaran soroll.
- L'estimació de cost d'IA és un càlcul sobre preus oficials amb mides d'entrada suposades, no una mesura.
- Cap garantia de resultats: ni de posició a Google ni de recomanació en assistents d'IA.
