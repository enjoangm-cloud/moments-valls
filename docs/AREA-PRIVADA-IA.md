# Àrea privada i assistent d'IA (pla, no implementat)

Estat: la web pública ja està preparada; l'àrea privada **no existeix encara**.

## Què ja hi ha
- `src/data/novetats.ts`: model de dades (`Novetat`: novetat, promoció o flor del moment) i `activeNovetats()`.
- `src/components/Novetats.tsx`: secció pública que **no es mostra mentre no hi hagi contingut**. Només cal afegir-la a `page.tsx` quan es vulgui.
- `src/data/aparador.ts`: llistat de fotos de l'aparador floral, pensat per ser alimentat des de fora.

## Què caldria construir
1. **Autenticació** només per al propietari (p. ex. Auth.js amb enllaç per correu, o Clerk). Ruta `/admin` amb `noindex` i protegida al servidor.
2. **Emmagatzematge**: fotos a un bucket (Vercel Blob o Cloudflare R2) i les novetats en una base de dades petita (Postgres/SQLite via Neon, Turso o similar).
3. **Panell**: pujar foto → escriure una frase → «Genera proposta».
4. **Assistent d'IA** (crida a l'API de Claude des del servidor, mai des del navegador): rep la foto i la frase i retorna
   - un text curt per a la web (novetat o promoció),
   - 2–3 propostes de peu de foto/post d'Instagram, amb hashtags locals de Valls.
   El propietari **revisa i aprova** abans de publicar; la IA no publica sola ni inventa preus, dates ni ofertes.
5. **Publicació**: en aprovar, es desa la novetat i `novetats.ts` passa a llegir de la base de dades (o s'invoca revalidació de la pàgina).

## Regles
- Cap preu, descompte o disponibilitat s'ha d'inventar: només el que escriu el propietari.
- Les imatges temporals de demo (`placeholder: true`) s'han de substituir abans de publicar.
- Mantenir `noindex` a `/admin`.
