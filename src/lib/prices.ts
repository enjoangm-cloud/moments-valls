import type { ProductPrice } from "@/data/prices";

const euro = new Intl.NumberFormat("ca-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export interface VisiblePrice {
  /** Import ja formatat, p. ex. «29,90 €». */
  amount: string;
  from: boolean;
  /** true = preu orientatiu de demostració: la UI ha de mostrar la nota. */
  isDemo: boolean;
}

/**
 * Decideix si un preu es pot ensenyar. Un preu de demostració NO es mostra mai quan la web és indexable
 * (producció): evita que un preu de mostra es llegeixi com un preu comercial confirmat.
 */
export function visiblePrice(price: ProductPrice, indexable: boolean): VisiblePrice | null {
  if (price.cents === null || price.status === "none") return null;
  if (price.status === "demo" && indexable) return null;
  return { amount: euro.format(price.cents / 100).replace(/ /g, " "), from: price.from, isDemo: price.status === "demo" };
}
