import cutouts from "./cataleg.manifest.json";
import floats from "./cataleg-floats.manifest.json";
import botanica from "./botanica.manifest.json";
import { priceOf, type ProductPrice } from "./prices";
import type { PhotoSlug } from "./photos";

/**
 * CATÀLEG FLORAL (secció «Catàleg» de la pàgina d'inici).
 *
 * DEMO: els 8 productes són d'EXEMPLE i les imatges són PROVISIONALS: retalls transparents fets amb
 * fotos d'Unsplash (llicència Unsplash, ús comercial permès) que NO són rams de Moments.
 * Els preus són ORIENTATIUS DE DEMOSTRACIÓ i viuen a `src/data/prices.ts` (font única, amb estat none/demo/confirmed). La disponibilitat no es coneix: `availability: null` + `availabilityPending`.
 *
 * Aquest fitxer només descriu CONTINGUT i configuració visual de cada producte (color, elements flotants);
 * el carrusel (`src/components/Cataleg.tsx`) no sap res de rams concrets. Per substituir un producte de mostra
 * pel real: canvia `image`, `floatingElements`, `isDemo: false`, `floralComposition` i, si cal, `themeColor`
 * (guia a docs/CATALEG.md). El carrusel no es toca.
 *
 * Futur: aquest llistat vindrà de `public.floral_products` (Supabase), gestionat des de l'àrea privada.
 * Els camps ja coincideixen amb la taula (name, description, price_cents, availability, featured...).
 * Cap migració nova: `themeColor` i `floatingElements` són presentació i viuen aquí fins que calguin a la base de dades.
 */
export type Availability = "available" | "limited" | "on-request";

export type ProductCategory = "ram" | "planta" | "detall";

export interface CutoutImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/**
 * Flor, fulla o pètal que acompanya el ram actiu. La posició és relativa a la mida `S` del ram central
 * (així la composició és la mateixa en escriptori i en mòbil): `x` = desplaçament horitzontal del centre
 * (+ dreta), `y` = alçada del centre sobre la base del ram, `scale` = amplada. Es col·loquen al voltant de
 * la silueta del ram, mai a sobre.
 */
export interface FloatingElement {
  asset: { src: string; width: number; height: number };
  position: { x: number; y: number };
  scale: number;
  /** Graus. */
  rotation: number;
  opacity: number;
  /** Recorregut del moviment orgànic, en px. */
  motionAmplitude: number;
  mobileVisibility: "show" | "hide";
  flip?: boolean;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ProductCategory;
  image: CutoutImage;
  /** Color de fons quan el producte és el central (paleta apagada; text sempre ≥ 4.5:1). */
  themeColor: string;
  foregroundColor: string;
  /** Només el que es veu o s'ha confirmat. Buit = no es mostra la composició. */
  floralComposition: string[];
  floatingElements: FloatingElement[];
  /** Preu i estat (none/demo/confirmed) des de `prices.ts`. `priceCents` en cèntims com a `price_cents` de la base de dades. */
  price: ProductPrice;
  priceCents: number | null;
  /** null = desconegut: no es mostra res. */
  availability: Availability | null;
  /** true = la disponibilitat encara no s'ha confirmat amb el negoci (el missatge d'encàrrec la demana). */
  availabilityPending: boolean;
  /** Article i quantitat per al missatge d'encàrrec («el ram…» / «la planta…»; «un» / «una»). */
  article: "el" | "la";
  unit: "un" | "una";
  published: boolean;
  displayOrder: number;
  /** true = producte i imatge d'exemple (no són de Moments). */
  isDemo: boolean;
  /**
   * Foto REAL de la botiga d'un ram de referència semblant (no és el producte exacte ni vol dir que estigui disponible).
   * Procedència: foto facilitada pel negoci (vegeu `photos.ts`). Els retalls del carrusel continuen sent d'Unsplash.
   */
  referencePhoto?: PhotoSlug;
}

type CutoutKey = keyof typeof cutouts;
type FloatKey = keyof typeof floats;

const INK = "#203125";
const NO_PRICE_PLACEHOLDER = priceOf("");

function cutout(key: CutoutKey, alt: string): CutoutImage {
  const m = cutouts[key];
  return { src: m.src, width: m.width, height: m.height, alt };
}

function fl(
  key: FloatKey | `botanica:${keyof typeof botanica}`,
  x: number,
  y: number,
  scale: number,
  rotation: number,
  opts: { opacity?: number; amp?: number; mobile?: "show" | "hide"; flip?: boolean } = {},
): FloatingElement {
  let asset: FloatingElement["asset"];
  if (key.startsWith("botanica:")) {
    const name = key.slice("botanica:".length) as keyof typeof botanica;
    asset = { src: `/botanica/${name}.webp`, width: botanica[name].w, height: botanica[name].h };
  } else {
    const m = floats[key as FloatKey];
    asset = { src: m.src, width: m.width, height: m.height };
  }
  return {
    asset,
    position: { x, y },
    scale,
    rotation,
    opacity: opts.opacity ?? 1,
    motionAmplitude: opts.amp ?? 10,
    mobileVisibility: opts.mobile ?? "hide",
    flip: opts.flip,
  };
}

const rawCatalog: CatalogProduct[] = [
  {
    id: "roses-vermelles",
    slug: "roses-vermelles",
    name: "Ram de roses vermelles",
    description: "Roses vermelles amb fullatge verd, per a una declaració, un aniversari o simplement perquè sí.",
    category: "ram",
    image: cutout("roses-vermelles", "Ram de roses vermelles de tija llarga amb fulles verdes."),
    themeColor: "#E5BFC2",
    foregroundColor: INK,
    floralComposition: ["Roses vermelles", "Fullatge verd"],
    floatingElements: [
      fl("botanica:rosa-sola", -0.78, 0.78, 0.15, -22, { amp: 11, mobile: "show" }),
      fl("botanica:eucaliptus", 0.84, 0.74, 0.19, 10, { amp: 9 }),
      fl("roses-vermelles/petal", 0.66, 0.1, 0.09, 28, { amp: 10, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 1,
    isDemo: true,
  },
  {
    id: "lliris-blancs",
    slug: "lliris-blancs",
    name: "Ram de lliris blancs",
    description: "Lliris blancs grans i elegants, amb molta presència a la taula o a l'entrada de casa.",
    category: "ram",
    image: cutout("lliris-blancs", "Lliris blancs oberts en un gerro de vidre verd fosc."),
    themeColor: "#E8DDBF",
    foregroundColor: INK,
    floralComposition: ["Lliris blancs"],
    floatingElements: [
      fl("lliris-blancs/lliri-a", 0.82, 0.8, 0.24, -12, { amp: 11, mobile: "show" }),
      fl("lliris-blancs/poncella", -0.8, 0.74, 0.17, 24, { amp: 9 }),
      fl("lliris-blancs/petal", -0.62, 0.1, 0.09, 20, { amp: 10, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 2,
    isDemo: true,
  },
  {
    id: "tulipes",
    slug: "tulipes",
    name: "Ram de tulipes",
    description: "Tulipes rosades embolicades en paper kraft, amb aire de primavera i fàcils de portar.",
    category: "ram",
    image: cutout("tulipes", "Ram de tulipes rosades embolicat en paper kraft."),
    themeColor: "#F6D3B8",
    foregroundColor: INK,
    floralComposition: ["Tulipes rosades", "Paper kraft"],
    floatingElements: [
      fl("botanica:eucaliptus", -0.82, 0.78, 0.19, -14, { amp: 9, mobile: "show" }),
      fl("tulipes/cap-c", 0.8, 0.76, 0.14, 16, { amp: 10 }),
      fl("tulipes/cap-b", 0.62, 0.1, 0.08, -20, { amp: 9, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 3,
    isDemo: true,
  },
  {
    id: "flors-de-temporada",
    slug: "flors-de-temporada",
    name: "Ram de flors de temporada",
    description: "Un ram amb les flors que toquen a cada època de l'any, de colors vius i aire de camp. La composició canvia segons la temporada.",
    category: "ram",
    image: cutout("flors-de-temporada", "Ram de flors variades vist des de dalt: gira-sol, margarides i flors de camp."),
    themeColor: "#F3E3A0",
    foregroundColor: INK,
    floralComposition: ["Gira-sol", "Margarides", "Flors de camp"],
    floatingElements: [
      fl("botanica:camamilla-flor", 0.84, 0.78, 0.17, 20, { amp: 11, mobile: "show" }),
      fl("flors-de-temporada/margarida", -0.82, 0.74, 0.12, -16, { amp: 9 }),
      fl("botanica:camamilla-tija", -0.62, 0.12, 0.13, 38, { amp: 9, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 4,
    isDemo: true,
  },
  {
    id: "peonies",
    slug: "peonies",
    name: "Ram de peònies",
    description: "Peònies i flors en tons rosats i crema, amb un embolcall suau. Per a les ocasions especials.",
    category: "ram",
    image: cutout("peonies", "Ram de peònies i flors rosades i crema, embolicat en paper clar."),
    themeColor: "#EFCDD3",
    foregroundColor: INK,
    floralComposition: ["Peònies", "Clavells rosats", "Roses empolvorades"],
    floatingElements: [
      fl("botanica:eucaliptus", -0.82, 0.76, 0.19, -10, { amp: 9, mobile: "show" }),
      fl("peonies/petal", 0.78, 0.78, 0.13, 18, { amp: 11 }),
      fl("peonies/petal", 0.58, 0.1, 0.08, -40, { amp: 9, flip: true, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 5,
    isDemo: true,
  },
  {
    id: "detall-floral",
    slug: "detall-floral",
    name: "Detall floral personalitzat",
    description: "Un ram o un detall pensat per a una persona o una ocasió. Ens expliques què busques i en parlem.",
    category: "detall",
    image: cutout("detall-floral", "Ram de flors rosades i blanques de tija llarga."),
    themeColor: "#D9CFE8",
    foregroundColor: INK,
    floralComposition: ["Flors rosades i blanques de tija llarga"],
    floatingElements: [
      fl("botanica:eucaliptus", 0.84, 0.76, 0.19, 12, { amp: 9, mobile: "show" }),
      fl("detall-floral/petal", -0.78, 0.76, 0.12, -20, { amp: 11 }),
      fl("detall-floral/petal", -0.6, 0.1, 0.08, 34, { amp: 9, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 6,
    isDemo: true,
  },
  {
    id: "plantes-interior",
    slug: "plantes-interior",
    name: "Planta d'interior",
    description: "Plantes de fulla verda per portar-te una mica de jardí a casa. Pregunta quines en tenim ara.",
    category: "planta",
    image: cutout("plantes-interior", "Planta de fulla gran en un test blanc."),
    themeColor: "#BFCDAE",
    foregroundColor: INK,
    floralComposition: ["Planta de fulla gran", "Test blanc"],
    floatingElements: [
      fl("plantes-interior/fulla-c", 0.84, 0.78, 0.16, 24, { amp: 10, mobile: "show" }),
      fl("plantes-interior/fulla-b", -0.82, 0.74, 0.12, -18, { amp: 9, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 7,
    isDemo: true,
  },
  {
    id: "orquidies",
    slug: "orquidies",
    name: "Orquídia",
    description: "Orquídies en test, per tenir flors a casa durant setmanes.",
    category: "planta",
    image: cutout("orquidies", "Orquídia amb flors fúcsia en un test blanc."),
    themeColor: "#D6BCCB",
    foregroundColor: INK,
    floralComposition: ["Orquídia amb flors fúcsia", "Test blanc"],
    floatingElements: [
      fl("orquidies/flor-a", -0.8, 0.74, 0.19, 12, { amp: 10 }),
      fl("orquidies/flor-b", 0.82, 0.78, 0.13, -10, { amp: 11, mobile: "show" }),
      fl("orquidies/petal", 0.6, 0.1, 0.08, 30, { amp: 9, mobile: "show" }),
    ],
    price: NO_PRICE_PLACEHOLDER,
    priceCents: null,
    availability: null,
    availabilityPending: true,
    article: "el",
    unit: "un",
    published: true,
    displayOrder: 8,
    isDemo: true,
  },
];

/** Femení per al missatge d'encàrrec (la resta és «el … un»). */
const FEMININE = new Set(["plantes-interior", "orquidies"]);

/** Fotos reals de la botiga que il·lustren un ram semblant (cap retall: són primers plans, no es toquen). */
const REFERENCE_PHOTOS: Record<string, PhotoSlug> = { tulipes: "ram-tulipes", "flors-de-temporada": "ram-gerberes-roses" };

/** Catàleg final: aplica preus (font única `prices.ts`) i gènere gramatical a cada producte. */
export const catalog: CatalogProduct[] = rawCatalog.map((p) => {
  const price = priceOf(p.id);
  const feminine = FEMININE.has(p.id);
  return { ...p, price, priceCents: price.cents, referencePhoto: REFERENCE_PHOTOS[p.id], article: feminine ? "la" : "el", unit: feminine ? "una" : "un" };
});
