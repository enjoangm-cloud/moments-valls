import type { PhotoSlug } from "./photos";

/**
 * APARADOR DE LA FLORISTERIA (secció «Aparador»).
 *
 * DEMO: ara només hi ha les fotos reals de Moments que s'han lliurat (4 de flors i plantes).
 * Quan el propietari en tingui més, s'afegeixen aquí. Les entrades amb `placeholder: true`
 * serien imatges temporals de demo (stock) i s'han de substituir abans de publicar.
 * A la web pública no es presenten com a contingut definitiu del negoci.
 *
 * Futur: aquest llistat, igual que `novetats.ts`, es podrà alimentar des de l'àrea privada.
 */
export interface AparadorItem {
  id: string;
  slug: PhotoSlug;
  /** Peu de foto descriptiu (només el que es veu a la imatge). */
  title: string;
  position?: string;
  placeholder?: boolean;
}

export const aparador: AparadorItem[] = [
  { id: "roses", slug: "roses", title: "Roses" },
  { id: "clavells", slug: "clavells-terrassa", title: "Clavells" },
  { id: "narcisos", slug: "taulell-narcisos", title: "Narcisos al taulell" },
  { id: "plantes", slug: "plantes-entrada", title: "Plantes a l'entrada" },
];
