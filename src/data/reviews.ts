/**
 * Ressenyes reals de Google facilitades pel client. No s'han d'inventar ni retocar.
 * Únic canvi: s'ha corregit la errada evident "excel·lelnt" -> "excel·lent" a la segona.
 */
export interface Review {
  author: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
}

export const reviews: Review[] = [
  {
    author: "Nil Barquet",
    stars: 5,
    text: "Aquest lloc em transmet confiança, el menjar és molt variat i original, l’ambient és tranquil i familiar, els treballadors són considerats i atents. Ho recomano molt!",
  },
  {
    author: "Silvia Fort Baz",
    stars: 5,
    text: "El lloc és molt acollidor, el menjar és molt bo i el servei és excel·lent. Ho recomano a tothom!",
  },
  {
    author: "Laia Buixens",
    stars: 5,
    text: "Atenció espectacular. Els entrepans no decepcionen mai. Sempre tindràs una bona experiència",
  },
];
