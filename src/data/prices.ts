/**
 * PREUS DEL CATÀLEG FLORAL: font única.
 *
 * Cap component conté un preu: tot surt d'aquí. Cada producte té un ESTAT de preu:
 *  - "none"      : sense preu → es mostra «Consulta el preu i la disponibilitat».
 *  - "demo"      : preu ORIENTATIU DE DEMOSTRACIÓ (no és un preu de Moments). Només es mostra mentre la web és
 *                  una demo (no indexable). Quan la web es publica (`NEXT_PUBLIC_INDEXABLE=true`) s'amaga sol, perquè
 *                  un preu de mostra no es pot presentar com a preu comercial confirmat.
 *  - "confirmed" : preu confirmat pel negoci → es mostra sempre, sense nota de demostració.
 * `from` indica «Des de» (preu mínim; el ram final pot variar). Els imports són en cèntims, com a `price_cents`.
 *
 * Per posar els preus reals: canvia `status` a "confirmed" i `cents` per producte. No es toca cap component.
 * Aquests preus NO van mai a les dades estructurades (JSON-LD Product/Offer): vegeu `src/lib/seo.ts`.
 */
export type PriceStatus = "none" | "demo" | "confirmed";

export interface ProductPrice {
  status: PriceStatus;
  /** En cèntims d'euro. null quan `status` és "none". */
  cents: number | null;
  /** true = «Des de X €». */
  from: boolean;
}

export const NO_PRICE: ProductPrice = { status: "none", cents: null, from: false };

const demo = (cents: number): ProductPrice => ({ status: "demo", cents, from: true });

/** Preus orientatius de demostració (proposats per a la demo; pendents de confirmació del propietari). */
export const PRODUCT_PRICES: Record<string, ProductPrice> = {
  "roses-vermelles": demo(2990),
  "lliris-blancs": demo(3290),
  tulipes: demo(2490),
  "flors-de-temporada": demo(2290),
  peonies: demo(3990),
  "detall-floral": demo(1990),
  "plantes-interior": demo(1690),
  orquidies: demo(2790),
};

export function priceOf(productId: string): ProductPrice {
  return PRODUCT_PRICES[productId] ?? NO_PRICE;
}
