import { carta, formatPrice, normalize, type CartaCategory, type CartaGroup, type CartaItem } from "@/data/carta";

export interface FlatItem {
  item: CartaItem;
  group: CartaGroup;
  category: CartaCategory;
}

export const flatten = (category: CartaCategory): FlatItem[] =>
  category.groups.flatMap((group) => group.items.map((item) => ({ item, group, category })));

export const allItems = (): FlatItem[] => carta.categories.flatMap(flatten);

export const countItems = (category: CartaCategory) => flatten(category).length;

/** Preu en text: import únic, "des de X" si té mides, o la nota de preu. Cap guió si no n'hi ha. */
export function priceText({ item, group }: Pick<FlatItem, "item" | "group">, from = "des de", locale: "ca" | "es" | "en" = "ca"): string {
  if (item.price != null) return formatPrice(item.price, locale);
  const sizes = item.sizes ?? group.sizes;
  if (sizes?.length) return `${from} ${formatPrice(Math.min(...sizes.map((s) => s.amount)), locale)}`;
  return item.priceNote ?? "";
}

export function search(q: string): FlatItem[] {
  const n = normalize(q.trim());
  if (!n) return [];
  return allItems().filter(({ item }) => normalize(`${item.name} ${item.description ?? ""}`).includes(n));
}
