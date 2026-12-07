/**
 * NOVETATS I PROMOCIONS (preparat per a l'àrea privada + assistent d'IA).
 *
 * Avui la llista és buida i la web NO mostra cap secció buida (vegeu `Novetats.tsx`).
 * Quan hi hagi àrea privada, el propietari podrà pujar fotos, generar una novetat o promoció
 * amb ajuda de la IA i publicar-la: només caldrà que aquest mòdul passi a llegir d'un endpoint
 * o base de dades en lloc d'aquest array. Vegeu `docs/AREA-PRIVADA-IA.md`.
 */
export type NovetatKind = "novetat" | "promocio" | "flor-del-moment";

export interface Novetat {
  id: string;
  kind: NovetatKind;
  title: string;
  /** Text curt, revisat i aprovat pel propietari. */
  body: string;
  /** Foto pujada pel propietari (URL pública). */
  image?: { src: string; alt: string; width: number; height: number };
  /** ISO 8601; si és present, la novetat es deixa de mostrar passada aquesta data. */
  validUntil?: string;
  publishedAt: string;
}

export const novetats: Novetat[] = [];

/** Només novetats vigents, més recents primer. */
export function activeNovetats(now: Date = new Date()): Novetat[] {
  return novetats
    .filter((n) => !n.validUntil || new Date(n.validUntil) >= now)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
