# Idiomes: català, castellà i anglès

Estat: **implementat el 8 de desembre de 2026**. Les traduccions són de treball: cal que les revisi una persona
(idealment el propietari, que coneix el to) abans de publicar.

## Com funciona

| Idioma | URL | Fitxer de textos |
| --- | --- | --- |
| Català (per defecte) | `/`, `/carta`, `/floristeria`… | `src/content/ca.ts` |
| Castellà | `/es`, `/es/carta`… | `src/content/es.ts` |
| Anglès | `/en`, `/en/carta`… | `src/content/en.ts` |

- El català **no porta prefix**: així no es trenca cap enllaç ni cap posició a Google. `src/proxy.ts` el reescriu
  internament a `/ca/...` i redirigeix (308) qualsevol `/ca/...` visible a la URL sense prefix.
- Totes les pàgines viuen a `src/app/[lang]/` i es generen estàtiques (`generateStaticParams`). Una ruta desconeguda
  dins d'un idioma mostra el 404 d'aquell idioma.
- `ca.ts` defineix el tipus `Dictionary`: si afegeixes un text al català i no el poses a `es.ts` i `en.ts`,
  **no compila**. `npm test` comprova a més que cap text sigui buit o una còpia del català.
- Selector d'idioma (`LanguageSwitcher`): enllaços reals a la mateixa pàgina en cada idioma; és a la barra, al menú
  mòbil, al peu i a `/carta`. Funciona sense JavaScript.
- SEO: `<html lang>`, canònica pròpia per idioma, `hreflang` (ca, es, en, x-default) a cada pàgina i al sitemap,
  `inLanguage` a les dades estructurades, `og:locale`. Segueix en `noindex` mentre és una demostració.

## On es canvia cada cosa

| Què | On |
| --- | --- |
| Textos de la interfície | `src/content/{ca,es,en}.ts` |
| Catàleg floral (nom, descripció, alt, composició) | `src/data/cataleg.i18n.ts` (el català és a `cataleg.ts`) |
| Carta (categories, grups, plats, descripcions, insígnies, mides) | `src/data/carta.i18n.ts`, per `id` de plat. El català és a `carta.ts` |
| Alt i llegenda de les fotos | `src/data/photos.i18n.ts` |
| Avís legal, privacitat, cookies | `src/content/legal/*.tsx` (un bloc per idioma) |
| Preus | el mateix import a tots els idiomes; només canvia el format («29,90 €» / «€29.90») |

**Plat nou a la carta:** afegeix-lo a `carta.ts` i posa'n el nom i la descripció a `carta.i18n.ts` (`NAME` i `DESC`).
Si no ho fas, es veurà en català a `/es` i `/en`, i `npm test` ho detecta tret que sigui un nom propi (llista `SAME_OK` del test).

## El cercador de la carta

Cerca dins del text de l'idioma de la pàgina, sense accents ni majúscules. Els sinònims canvien segons l'idioma
(en català entén «jamón» o «bocadillo»; en castellà «bocata»; en anglès «jamón» → *ham*). Les paraules buides
inclouen les tres llengües.

## Què falta o cal revisar

1. **Revisió humana** de totes les traduccions (to, termes gastronòmics: *llonganissa*, *botifarra*, *calçot*, *baldana*, *escopinyes*).
2. **Noms comercials dubtosos** («Te negre xai», «Xai latte», «Somnis de canyella»…): es tradueixen tal com són fins que el negoci els confirmi. No s'ha corregit cap nom.
3. **Textos legals**: continuen sent un esborrany base en els tres idiomes, pendents del titular o del seu assessor (vegeu `LEGAL.md`). Les dades del titular s'omplen a `src/data/legal.ts` i apareixen als tres idiomes.
4. **Ressenyes de Google**: es mostren en el seu idioma original (català), marcades amb `lang="ca"` i amb una nota a `/es` i `/en`. No s'han traduït perquè són textos reals de clients.
5. **Dades estructurades i fitxa de Google**: la descripció de la fitxa de Google Business Profile és un sol text; si es vol en altres idiomes, s'ha de fer allà.
6. **Hores i dies** (`contact.weekdays`): els dies de la setmana són a cada diccionari; l'horari en si és a `src/data/business.ts`.
