# Hero de la pàgina d'inici

**Concepte (proposta A, cinematogràfica):** la terrassa de Moments (foto real, clavells al gerro sota el para-sol) a **pantalla completa** i el titular
«Hi ha moments que *floreixen*.» a sobre, en gran, en blanc crema sobre un degradat fosc. Sense peces flotants ni il·lustracions: només la foto, el text i la valoració.

| Peça | Fitxer |
| --- | --- |
| Marcatge | `src/components/Hero.tsx` |
| Estils (foto, degradat, valoració, animacions) | `src/app/hero.css` |
| Textos (ca/es/en) | `src/content/*.ts`, clau `hero` |
| Foto | `clavells-terrassa` (`public/img`, `src/data/photos.ts`) |

- **Contingut comercial:** titular, una frase, botó «Explora la floristeria» (→ `/floristeria`), enllaç «Descobreix la carta» (→ `/carta`) i la valoració de Google (4,4 de 5, 281 ressenyes) com a peça integrada a la foto.
- **Llegibilitat:** degradat fosc a baix i a l'esquerra; l'anglès («There are moments») baixa una mica de cos perquè hi càpiga.
- **Moviment** (només amb `prefers-reduced-motion: no-preference`): la foto s'assenta (zoom 1,07 → 1), les línies del titular pugen, la frase i els botons entren, la valoració fa fade-in i compta de 0,0 a 4,4,
  i en fer scroll la foto va més lenta que la pàgina (`animation-timeline: scroll()`, on el navegador ho suporta). Sense moviment o sense JavaScript el hero es veu complet.
- **Sense decoració penjant:** s'han retirat les peces botàniques amb parallax (component `Botanica`) i els elements flotants del catàleg, a petició del client.
- **Tria entre tres propostes:** A cinematogràfica (aquesta), B editorial amb rètol llima i C botànica; es va triar la A a petició del client.

## Foto que cal demanar a la propietària

La foto actual és bona però només fa 1015 px d'ample, i a pantalla completa s'amplia ~1,4–1,9× (es veu una mica tova en pantalles grans). Per tenir-la nítida cal:

1. **Una foto horitzontal de la terrassa amb flors** (ram o gerro de clavells a la taula, para-sol i façana al fons), feta amb el mòbil a **màxima resolució** (mínim 2400 px d'ample),
   amb llum de matí o de tarda, sense gent identificable i sense text de tercers.
2. Opcional: la **propietària o el propietari al taulell** de la floristeria, en horitzontal, per a una segona versió del hero amb la cara de la botiga.

Quan arribi, es posa a `scripts/process-images.py` (clau nova a `JOBS`), s'executa i es canvia `slug` a `Hero.tsx`; res més.
