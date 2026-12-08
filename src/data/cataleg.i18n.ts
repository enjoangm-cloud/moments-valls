import { catalog as base, type CatalogProduct } from "./cataleg";
import type { Locale } from "@/lib/i18n";

/**
 * Textos del catàleg per idioma (el català és a `cataleg.ts`). Només canvia el text: preu, colors i imatges són els mateixos.
 * Per a un producte nou: afegeix-hi una entrada aquí o es mostrarà en català.
 */
interface ProductText {
  name: string;
  description: string;
  alt: string;
  composition: string[];
}

const es: Record<string, ProductText> = {
  "roses-vermelles": {
    name: "Ramo de rosas rojas",
    description: "Rosas rojas con follaje verde, para una declaración, un aniversario o simplemente porque sí.",
    alt: "Ramo redondo de rosas rojas con gerberas, bayas y follaje verde, visto desde arriba.",
    composition: ["Rosas rojas", "Follaje verde"],
  },
  "lliris-blancs": {
    name: "Ramo de lirios blancos",
    description: "Lirios blancos grandes y elegantes, con mucha presencia en la mesa o en la entrada de casa.",
    alt: "Lirios blancos abiertos en un jarrón de cristal verde oscuro.",
    composition: ["Lirios blancos"],
  },
  tulipes: {
    name: "Ramo de tulipanes",
    description: "Tulipanes rosados envueltos en papel kraft, con aire de primavera y fáciles de llevar.",
    alt: "Ramo de tulipanes rosados envuelto en papel kraft.",
    composition: ["Tulipanes rosados", "Papel kraft"],
  },
  "flors-de-temporada": {
    name: "Ramo de flores de temporada",
    description: "Un ramo con las flores que tocan en cada época del año, de colores vivos y aire de campo. La composición cambia según la temporada.",
    alt: "Ramo de flores variadas visto desde arriba: girasol, margaritas y flores de campo.",
    composition: ["Girasol", "Margaritas", "Flores de campo"],
  },
  peonies: {
    name: "Ramo de peonías",
    description: "Peonías y flores en tonos rosados y crema, con un envoltorio suave. Para las ocasiones especiales.",
    alt: "Ramo de peonías y flores rosadas y crema, envuelto en papel claro.",
    composition: ["Peonías", "Claveles rosados", "Rosas empolvadas"],
  },
  "detall-floral": {
    name: "Detalle floral personalizado",
    description: "Un ramo o un detalle pensado para una persona o una ocasión. Nos cuentas qué buscas y lo hablamos.",
    alt: "Ramo de flores rosadas y blancas de tallo largo.",
    composition: ["Flores rosadas y blancas de tallo largo"],
  },
  "plantes-interior": {
    name: "Planta de interior",
    description: "Plantas de hoja verde para llevarte un poco de jardín a casa. Pregunta cuáles tenemos ahora.",
    alt: "Planta de hoja grande en una maceta blanca.",
    composition: ["Planta de hoja grande", "Maceta blanca"],
  },
  orquidies: {
    name: "Orquídea",
    description: "Orquídeas en maceta, para tener flores en casa durante semanas.",
    alt: "Orquídea con flores fucsia en una maceta blanca.",
    composition: ["Orquídea con flores fucsia", "Maceta blanca"],
  },
};

const en: Record<string, ProductText> = {
  "roses-vermelles": {
    name: "Red rose bouquet",
    description: "Red roses with green foliage, for a declaration, a birthday or simply because.",
    alt: "Round bouquet of red roses with gerberas, berries and green foliage, seen from above.",
    composition: ["Red roses", "Green foliage"],
  },
  "lliris-blancs": {
    name: "White lily bouquet",
    description: "Large, elegant white lilies with plenty of presence on the table or in the hallway.",
    alt: "Open white lilies in a dark green glass vase.",
    composition: ["White lilies"],
  },
  tulipes: {
    name: "Tulip bouquet",
    description: "Pink tulips wrapped in kraft paper, with a spring feel and easy to carry.",
    alt: "Bouquet of pink tulips wrapped in kraft paper.",
    composition: ["Pink tulips", "Kraft paper"],
  },
  "flors-de-temporada": {
    name: "Seasonal flower bouquet",
    description: "A bouquet with the flowers of the moment, in bright colours with a countryside feel. The composition changes with the season.",
    alt: "Bouquet of mixed flowers seen from above: sunflower, daisies and wildflowers.",
    composition: ["Sunflower", "Daisies", "Wildflowers"],
  },
  peonies: {
    name: "Peony bouquet",
    description: "Peonies and flowers in pink and cream tones, with soft wrapping. For special occasions.",
    alt: "Bouquet of peonies and pink and cream flowers wrapped in light paper.",
    composition: ["Peonies", "Pink carnations", "Dusty roses"],
  },
  "detall-floral": {
    name: "Personalised floral gift",
    description: "A bouquet or a small gesture made for a person or an occasion. Tell us what you are after and we will talk it through.",
    alt: "Bouquet of long-stemmed pink and white flowers.",
    composition: ["Long-stemmed pink and white flowers"],
  },
  "plantes-interior": {
    name: "Indoor plant",
    description: "Green-leaved plants to bring a little garden home. Ask which ones we have right now.",
    alt: "Large-leaved plant in a white pot.",
    composition: ["Large-leaved plant", "White pot"],
  },
  orquidies: {
    name: "Orchid",
    description: "Potted orchids, to have flowers at home for weeks.",
    alt: "Orchid with fuchsia flowers in a white pot.",
    composition: ["Orchid with fuchsia flowers", "White pot"],
  },
};

const TEXTS: Partial<Record<Locale, Record<string, ProductText>>> = { es, en };

const cache = new Map<Locale, CatalogProduct[]>();

/** Catàleg en l'idioma demanat (el que no té traducció es queda en català). */
export function getCatalog(locale: Locale): CatalogProduct[] {
  if (locale === "ca") return base;
  const hit = cache.get(locale);
  if (hit) return hit;
  const texts = TEXTS[locale] ?? {};
  const out = base.map((p) => {
    const t = texts[p.id];
    if (!t) return p;
    return { ...p, name: t.name, description: t.description, floralComposition: t.composition, image: { ...p.image, alt: t.alt } };
  });
  cache.set(locale, out);
  return out;
}
