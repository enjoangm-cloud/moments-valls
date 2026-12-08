import improva from "./improva.manifest.json";

/**
 * CATÀLEG FLORAL (secció «Catàleg» de la pàgina d'inici).
 *
 * DEMO: tots els productes són d'EXEMPLE i les fotos són PROVISIONALS (Unsplash, carpeta
 * `public/improva/`). No hi ha preus ni disponibilitat: no se n'inventa cap (`price: null` =
 * «Consulta el preu i la disponibilitat»). Quan Moments tingui les fotos reals: afegir-les a
 * `scripts/process-images.py`, canviar `sample(...)` per la foto real i esborrar `public/improva/`,
 * `src/data/improva.manifest.json` i `scripts/process-improva.py` (guia a docs/CATALEG.md).
 *
 * Futur: aquest llistat vindrà de `public.floral_products` (Supabase), gestionat des de l'àrea privada.
 * Els camps ja coincideixen amb la taula (name, description, price_cents, availability, featured...).
 */
type ImprovaKey = keyof typeof improva;

export type Availability = "available" | "limited" | "on-request";

export interface ProductImage {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
  /** true = foto de mostra (no és de Moments). */
  sample: boolean;
}

export interface CatalogProduct {
  id: string;
  name: string;
  description: string;
  /** En cèntims d'euro. null = no confirmat: es mostra «Consulta el preu i la disponibilitat». */
  priceCents: number | null;
  /** null = desconegut: no es mostra res. */
  availability: Availability | null;
  image: ProductImage;
}

/** Foto de mostra provisional (carpeta public/improva). */
function sample(key: ImprovaKey, alt: string): ProductImage {
  const m = improva[key];
  const last = m.variants[m.variants.length - 1];
  return {
    src: last.src,
    srcSet: m.variants.map((v) => `${v.src} ${v.w}w`).join(", "),
    width: m.width,
    height: m.height,
    alt,
    sample: true,
  };
}

export const catalog: CatalogProduct[] = [
  {
    id: "roses-vermelles",
    name: "Ram de roses vermelles",
    description: "Roses vermelles amb fullatge verd, per a una declaració, un aniversari o simplement perquè sí.",
    priceCents: null,
    availability: null,
    image: sample("roses-vermelles", "Ram de roses vermelles de tija llarga amb fulles verdes i un embolcall de malla blanca."),
  },
  {
    id: "lliris-blancs",
    name: "Ram de lliris blancs",
    description: "Lliris blancs grans i elegants, amb molta presència a la taula o a l'entrada de casa.",
    priceCents: null,
    availability: null,
    image: sample("lliris-blancs", "Lliris blancs oberts en un gerro de vidre verd fosc."),
  },
  {
    id: "tulipes",
    name: "Ram de tulipes",
    description: "Tulipes rosades embolicades en paper kraft, amb aire de primavera i fàcils de portar.",
    priceCents: null,
    availability: null,
    image: sample("tulipes", "Ram de tulipes rosades embolicat en paper kraft damunt d'un banc de fusta."),
  },
  {
    id: "flors-de-temporada",
    name: "Ram de flors de temporada",
    description: "Un ram amb les flors que toquen a cada època de l'any, de colors vius i aire de camp. La composició canvia segons la temporada.",
    priceCents: null,
    availability: null,
    image: sample("flors-de-temporada", "Ram de flors variades vist des de dalt: gira-sol, margarides, flors vermelles i lila, sobre fusta."),
  },
  {
    id: "peonies",
    name: "Ram de peònies",
    description: "Peònies i flors en tons rosats i crema, amb un embolcall suau. Per a les ocasions especials.",
    priceCents: null,
    availability: null,
    image: sample("peonies", "Ram de peònies i flors rosades i crema, embolicat en paper clar, recolzat en una cadira blanca."),
  },
  {
    id: "detall-floral",
    name: "Detall floral a mida",
    description: "Un ram o un detall pensat per a una persona o una ocasió. Ens expliques què busques i en parlem.",
    priceCents: null,
    availability: null,
    image: sample("detall-floral", "Una mà sosté un ram de flors rosades i blanques de tija llarga davant d'un fons verd."),
  },
  {
    id: "plantes-interior",
    name: "Plantes d'interior",
    description: "Plantes de fulla verda per portar-te una mica de jardí a casa. Pregunta quines en tenim ara.",
    priceCents: null,
    availability: null,
    image: sample("plantes-interior", "Dues mans aixequen una planta de fulla gran en un test blanc sobre fons clar."),
  },
  {
    id: "orquidies",
    name: "Orquídies",
    description: "Orquídies en test, per tenir flors a casa durant setmanes.",
    priceCents: null,
    availability: null,
    image: sample("orquidies", "Orquídia amb flors fúcsia en un test blanc, sobre fons blanc."),
  },
];
