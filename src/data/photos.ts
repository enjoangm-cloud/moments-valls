import type { Locale } from "@/lib/i18n";
import { photoText } from "./photos.i18n";
import manifest from "./photos.manifest.json";

/**
 * Fotografies optimitzades per `scripts/process-images.py` (WebP, mai ampliades).
 * Cada entrada té un text alternatiu descriptiu i un punt d'enquadrament (object-position).
 */
export type PhotoSlug = keyof typeof manifest;

interface PhotoMeta {
  alt: string;
  caption?: string;
  position?: string;
  /** Imatge de mostra (retocada o generada amb IA): no és un ram real de Moments i es marca com a tal a la web. */
  sample?: boolean;
}

export const photoMeta: Record<PhotoSlug, PhotoMeta> = {
  facana: {
    alt: "Façana de Moments: retolació verd llima, finestra amb el rètol «Jardineria Floristeria» i caixes de fusta amb plantes a la porta.",
    position: "88% 30%",
  },
  "vermut-olives-terrassa": {
    alt: "A la terrassa, un bol d'olives farcides amb pebrot, un vermut amb gel i un gerro de clavells rosa intens sota el sol.",
    caption: "Vermut a la terrassa",
    position: "50% 60%",
  },
  "clavells-terrassa": {
    alt: "Clavells rosa intens en un gerro de vidre a la terrassa, amb un para-sol de palla al fons.",
    caption: "Clavells a la terrassa",
    position: "50% 40%",
  },
  "patates-braves-aperol": {
    alt: "Plat de patates braves amb salsa i un còctel taronja amb palla a la terrassa de Moments, amb cadires de vímet.",
    caption: "Patates braves i un còctel al sol",
    position: "50% 70%",
  },
  "esmorzar-entrepans": {
    alt: "Esmorzar a la terrassa: un cafè, un te en got de vidre i dos entrepans de pa cruixent amb embotit, sobre una taula de vímet.",
    caption: "Esmorzar amb cafè i entrepans",
    position: "50% 50%",
  },
  "pota-de-pop": {
    alt: "Pota de pop a la brasa sobre un plat blanc amb tomàquets cherry confitats.",
    caption: "Pota de pop",
    position: "50% 40%",
  },
  roses: {
    alt: "Primer pla de roses grogues amb voreres vermelles, roses salmó i una rosa fúcsia, entre fulles verdes i varetes.",
    caption: "Roses",
    position: "50% 50%",
  },
  "cafe-galeta": {
    alt: "Tassa de cafè amb una galeta a la vora del plat, sobre una taula fosca amb un tapet de colors.",
    caption: "Un cafè amb galeta",
    position: "50% 45%",
  },
  "taulell-narcisos": {
    alt: "Taulell de marbre amb muffins i un pastís sota campanes de vidre, i un gerro amb narcisos blancs.",
    caption: "El taulell",
    position: "50% 55%",
  },
  esmorzar: {
    alt: "Dos plats d'esmorzar amb ous ferrats, llonganissa, pa amb tomàquet i olives.",
    caption: "Esmorzar",
    position: "50% 50%",
  },
  "plantes-entrada": {
    alt: "Boix en un test de terracota sobre gespa artificial, davant de la barra de caixes de fusta de l'entrada.",
    caption: "Plantes a l'entrada",
    position: "50% 50%",
  },
  "gerberes-fons": {
    alt: "Gerberes grogues i taronges amb tiges llargues i herba decorativa, damunt la taula de treball de la floristeria.",
    caption: "Gerberes a la taula de treball",
    position: "50% 42%",
  },
  "ram-gerberes-roses": {
    alt: "Centre de flors amb gerberes taronges, roses vermelles, strelitzies i lisiantus blancs, amb un llaç fúcsia, sobre marbre.",
    caption: "Gerberes i roses",
  },
  "ram-roses-lliris": {
    alt: "Ram rodó amb roses vermelles, lliris rosats, crisantems blancs i gypsophila, embolicat amb paper rosa i un llaç fúcsia.",
    caption: "Roses i lliris",
  },
  "ram-tulipes": {
    alt: "Tulipes vermelles i taronges entre fulles d'eucaliptus i falgueres.",
    caption: "Tulipes",
  },
  "ram-anthurium": {
    alt: "Centre amb anthuriums vermells, lliris rosats, gerberes grogues, roses i flors blanques en una caixa blava.",
    caption: "Centre d'anthuriums",
  },
  "ram-aparador": {
    alt: "Ram a l'aparador amb una rosa vermella, crisantems lila, gypsophila i falguera, amb el rètol «Floristeria» al vidre.",
    caption: "Ram a l'aparador",
  },
  "mostra-roses-eucaliptus": {
    alt: "Ram de tres roses vermelles amb eucaliptus, estàtice blanc i verd, embolicat amb paper de kraft i rafia.",
    caption: "Tres roses",
    sample: true,
  },
  "mostra-roses-lliris-gerro": {
    alt: "Gran centre de roses vermelles i lliris rosats amb gypsophila i un llaç rosa, en un gerro verd llima.",
    caption: "Roses i lliris en gerro",
    sample: true,
  },
  "mostra-lliris-blancs": {
    alt: "Ram amb lliris blancs, tres roses vermelles i crisantems rosa dins una xarxa de fibra, en una pot negre.",
    caption: "Lliris blancs i roses",
    sample: true,
  },
  "mostra-ram-llarg": {
    alt: "Ram llarg amb fulla de monstera, falguera, roses, crisantems de colors i lliris, embolicat amb paper de punta blanc.",
    caption: "Ram llarg de colors",
    sample: true,
  },
  "mostra-roses-rosa": {
    alt: "Ram de roses rosa i un lliri blanc, amb gypsophila i eucaliptus, dins un paper rosa calat.",
    caption: "Roses rosa",
    sample: true,
  },
};

/** Ordre de la galeria de /floristeria: primer les fotos de la botiga, al final les imatges de mostra. */
export const floristeriaGallery: PhotoSlug[] = [
  "roses",
  "ram-gerberes-roses",
  "clavells-terrassa",
  "ram-roses-lliris",
  "ram-tulipes",
  "plantes-entrada",
  "ram-anthurium",
  "ram-aparador",
  "mostra-roses-eucaliptus",
  "mostra-roses-lliris-gerro",
  "mostra-lliris-blancs",
  "mostra-ram-llarg",
  "mostra-roses-rosa",
];

export interface PhotoSource {
  slug: PhotoSlug;
  width: number;
  height: number;
  srcSet: string;
  src: string;
  alt: string;
  caption?: string;
  position: string;
  sample: boolean;
}

export function getPhoto(slug: PhotoSlug, locale: Locale = "ca"): PhotoSource {
  const tr = locale === "ca" ? undefined : photoText[locale][slug];
  const m = manifest[slug];
  const meta = photoMeta[slug];
  const biggest = m.variants[m.variants.length - 1];
  const mid = m.variants.find((v) => v.w >= 800) ?? biggest;
  return {
    slug,
    width: m.width,
    height: m.height,
    srcSet: m.variants.map((v) => `${v.src} ${v.w}w`).join(", "),
    src: mid.src,
    alt: tr?.alt ?? meta.alt,
    caption: tr?.caption ?? meta.caption,
    position: meta.position ?? "50% 50%",
    sample: meta.sample ?? false,
  };
}
