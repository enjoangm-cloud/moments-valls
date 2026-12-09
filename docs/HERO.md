# Hero de la pàgina d'inici

**Concepte:** la terrassa de Moments (foto real) a sang, i el titular «Hi ha moments que *floreixen*.» dins d'un **rètol llima** —com el de la façana—
que travessa la vora de la foto. Hi ha una branca d'eucaliptus que penja de dalt, una margarida que surt de la foto per sota (és al bol d'olives) i
una branca més al marge esquerre, a profunditats diferents amb parallax suau.

| Peça | Fitxer |
| --- | --- |
| Marcatge | `src/components/Hero.tsx` |
| Estils (foto, rètol, valoració, animacions) | `src/app/hero.css` |
| Peces botàniques (talls fotogràfics amb parallax) | `src/components/botanica-config.ts` (`heroScene`) |
| Textos (ca/es/en) | `src/content/*.ts`, clau `hero` |
| Foto | `vermut-olives-terrassa` (`public/img`, `src/data/photos.ts`) |

- **Contingut comercial:** titular, una frase (què és Moments i on), CTA primari «Explora la floristeria» (→ `/floristeria`), secundari «Descobreix la carta» (→ `/carta`)
  i la valoració de Google (4,4 de 5, 281 ressenyes) com una peça integrada a la foto, amb la mateixa dada i etiqueta accessible de sempre.
- **Escriptori (≥ 1024 px):** la foto ocupa el 56 % dret, de dalt a baix; el rètol hi entra uns 400 px. **Mòbil i tauleta:** la foto ocupa tota la primera
  pantalla i el text (rètol llima + frase + botons + valoració) va a sota sobre un degradat fosc; el botó primari passa a llima. Contrast comprovat amb axe.
- **Moviment** (només amb `prefers-reduced-motion: no-preference`): la foto s'assenta (zoom 1,07 → 1), el rètol es revela d'esquerra a dreta, les línies del titular pugen,
  la frase i els botons entren, la valoració fa fade-in i compta de 0,0 a 4,4. En fer scroll la foto va més lenta que la pàgina (CSS `animation-timeline: scroll()`,
  només on el navegador ho suporta) i les peces botàniques es mouen a velocitats diferents. Sense moviment (o sense JavaScript) el hero es veu complet en posició de repòs.
- **Tria entre tres propostes:** A cinematogràfica (foto a pantalla completa amb el titular a sobre), B editorial amb rètol llima i C botànica
  (façana amb el propietari i talls florals grans). Guanya la B: la foto es mostra a la seva resolució (la A obligava a ampliar-la ~1,4–1,9× i es veia tova), el rètol
  enllaça amb la façana real i el text és sempre llegible (tinta sobre llima); la C era la composició convencional amb una foto petita.

## Foto que cal demanar a la propietària

La foto actual és bona però **vertical** (1015 × 1549 px) i es retalla a un rectangle. Perquè el hero sigui realment panoràmic i nítid en pantalles grans cal:

1. **Una foto horitzontal de la terrassa amb flors** (ram o gerro de clavells a la taula, para-sol i façana al fons), feta amb el mòbil a **màxima resolució** (mínim 2400 px d'ample),
   amb llum de matí o de tarda, sense gent identificable i sense text de tercers.
2. Opcional: la **propietària o el propietari al taulell** de la floristeria, en horitzontal, per a una segona versió del hero amb la cara de la botiga.

Quan arribi, es posa a `scripts/process-images.py` (clau nova a `JOBS`), s'executa i es canvia `slug` a `Hero.tsx`; res més.
