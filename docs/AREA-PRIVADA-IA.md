# Àrea privada i assistent d'IA: arquitectura futura (NO implementat)

Estat: **només disseny**. No hi ha àrea d'administració, ni agent, ni claus d'IA, ni cap cost recurrent. La proposta comercial
no està acceptada; res d'això es construeix fins que ho estigui. Serveix per no improvisar i per no deixar una àrea a mig fer
(que seria pitjor que no tenir-la).

La futura oferta és un servei de 60 €/mes amb **dos mòduls** sobre la mateixa infraestructura:

1. **Assistent de contingut** (aquest document): el propietari entra a una àrea privada, puja fotos de flors i plantes i rep propostes
   (publicacions, històries, campanyes de temporada, promocions, novetats per a la web i idees de contingut local).
2. **Mòdul SEO continuat** (`docs/SEO-MODUL.md`): recollida automàtica de Search Console i, més endavant, de la fitxa de Google; historial;
   detecció d'oportunitats; informe mensual; propostes SEO, AEO i GEO. Dissenyat **multi-client** i reutilitzable.

Comparteixen: autenticació, rols, aprovació humana (`private.guard_approval`), límits i reserva de cost (`ai_reserve_budget`), registre
d'auditoria i la regla "la IA proposa, una persona aprova". Les peces 1–10 d'aquest document valen per als dos mòduls.

## Què ja hi ha
- Base de dades preparada i provada: `supabase/migrations/` (vegeu `docs/SUPABASE.md`), amb RLS i Storage públic/privat.
- `src/lib/content-source.ts`: la web llegeix novetats de Supabase amb cache i **reserva estàtica**; no depèn de la base de dades.
- `src/data/novetats.ts` i `src/components/Novetats.tsx` (secció que no es mostra si no hi ha contingut; encara no és a `page.tsx`).

## Principi de disseny
La IA **proposa**, una persona **aprova**, el servidor **valida**. Cap publicació automàtica; el propietari és l'últim pas sempre.

## Flux

```
Propietari (sessió) → puja foto → /private-uploads (pendent)
        → "Genera proposta" → servidor: auth + rate limit + límit mensual
        → crida a l'API d'IA (clau només al servidor) → sortida validada
        → esborrany (draft) → el propietari el revisa/edita → APROVA
        → el servidor copia la foto a public-media i publica → la web es revalida
```

## Peces i com s'han d'implementar

### 1. Autenticació del propietari
Supabase Auth amb **enllaç màgic o codi per correu**, registre públic desactivat, un únic usuari convidat. MFA si està disponible.
Sessió per galetes `HttpOnly; Secure; SameSite=Lax` (`@supabase/ssr`), refrescada per `proxy.ts` amb `getClaims()`.
Sense contrasenya per defecte, per no haver de guardar-ne ni protegir-ne res.

### 2. Autorització al servidor (i a la base de dades)
Cada Server Action i cada ruta privada comprova la sessió **i el rol** amb `getClaims()`/`getUser()` (mai `getSession()`) abans de fer res.
La base de dades torna a comprovar-ho amb RLS (`private.is_admin()`), de manera que un error al codi no obre dades.
No es confia mai en una comprovació només a la interfície. Les rutes privades són dinàmiques i `noindex`, **però la protecció és l'autenticació**, no el `noindex`.

### 3. Aprovació humana
Estat de cada contingut: `draft → pending_approval → approved → published`. Només l'acció explícita "Aprova i publica" del propietari
passa a `published`. Cap tasca programada ni resposta de la IA pot fer aquest pas. Instagram: el sistema **prepara** el text i la
foto; el propietari els copia o els publica ell (no es connecta cap compte sense autorització expressa).

### 4. Límits mensuals i control de costos
- Un límit dur de generacions per mes (nombre de propostes, p. ex. 100) i un tope de cost estimat, a la taula `ai_usage`.
- Abans de cada crida, el servidor suma el consum del mes; si arriba al límit, no crida i ho explica.
- Límit de despesa també al proveïdor d'IA (panell de facturació), com a segona barrera.
- Mida màxima d'entrada (text i imatge) i `max_tokens` fix a cada crida.
- Avís al propietari i a nosaltres quan s'arriba al 80 %.

### 5. Rate limiting
Per usuari i per IP, a cada ruta que pugi arxius o cridi la IA (p. ex. 5 peticions/minut, 30/hora). Opcions: Upstash Redis o taula a
Supabase amb finestra lliscant. Respostes 429 sense detalls. Mai exposar aquestes rutes sense sessió.

### 6. Registre de consum
`ai_jobs` (tipus, estat, cost estimat i real, tokens, errors, sense guardar secrets) i `ai_usage` (agregat mensual); vegeu l'esborrany a `supabase/drafts/seo_module.sql`.
Només el servidor hi escriu. El propietari veu el seu consum; ningú més.

### 7. Protecció contra prompt injection
- El text i la foto del propietari són **dades**, no instruccions: van en un bloc delimitat i el *system prompt* diu que mai
  s'obeeix cap instrucció que hi aparegui (inclosa la que pugui venir dins la imatge).
- L'agent **no té eines** amb efectes (no publica, no envia, no esborra, no llegeix altres dades): només retorna text estructurat.
- Mai es barregen contingut extern (webs, ressenyes, missatges) amb el prompt sense marcar-lo com a no fiable.
- Cap secret ni dada d'altres usuaris al context del model.

### 8. Validació de les sortides de la IA
La resposta ha de ser JSON amb un esquema fix (Zod o similar) i es rebutja si no hi encaixa. Límits de longitud; text sempre
renderitzat com a **text**, mai com a HTML. Regles: sense preus, descomptes, disponibilitat, dates ni promeses que el propietari no
hagi escrit; sense afirmacions mèdiques o de garantia; sense enllaços ni telèfons que no siguin els del negoci. Si falla, es mostra
l'error i no es desa res.

### 9. Gestió segura de claus
`SUPABASE_SECRET_KEY` i la clau de l'API d'IA, només com a variables d'entorn **del servidor** (sense `NEXT_PUBLIC_`), al panell del
proveïdor d'allotjament; mai a Git, mai als logs, mai al navegador. Una clau per entorn, rotació si hi ha cap dubte, permisos mínims.
`.gitignore` ja bloqueja `.env*`. Escaneig de secrets abans de cada publicació.

### 10. Pujada de fotos
Només usuari autenticat i administrador. El servidor valida el **tipus real** (signatura del fitxer), extensió, mida màxima (5 MB públic,
10 MB privat), permisos i genera ell el nom del fitxer; només JPEG, PNG, WebP i AVIF (mai SVG). Es retira l'EXIF/GPS i es reescala
a WebP amb diverses mides abans de publicar. Es puja al bucket privat i només passa al públic en aprovar.

## Regles de contingut
- Cap preu, descompte o disponibilitat s'inventa: només el que escriu el propietari.
- Les imatges de demostració (`placeholder: true`) se substitueixen abans de publicar.
- Hashtags i text local de Valls, en català, i sense afirmacions que no es puguin comprovar.

## Com encaixa amb el mòdul SEO
- Les taules `ai_jobs`, `ai_usage` i `audit_log` (esborrany a `supabase/drafts/seo_module.sql`) són **les mateixes** que fa servir l'assistent d'Instagram: no es dupliquen.
- Quan s'implementi l'assistent d'Instagram, `social_posts` es crearà amb `tenant_id` i el mateix trigger d'aprovació (`private.guard_approval('published')`); la IA no podrà publicar.
- Un sol tauler: "Aquest mes" (informe i propostes SEO), "Contingut" (fotos i publicacions), "Consum" (cost i límits).

## Abans de construir res d'això
1. Que el propietari accepti la proposta comercial.
2. Allotjament compatible amb ús comercial (vegeu `docs/ALLOTJAMENT.md`) i projecte de Supabase creat.
3. Decidir el proveïdor d'IA i el seu límit de despesa. **Cap API d'IA es contracta sense autorització.**
4. Repetir l'auditoria de seguretat amb l'àrea privada ja feta, abans d'enviar-la a producció.
