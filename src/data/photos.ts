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
}

export const photoMeta: Record<PhotoSlug, PhotoMeta> = {
  facana: {
    alt: "Façana de Moments: retolació verd llima amb una planta i una tassa de cafè sobre un prestatge, finestra amb el rètol «Jardineria Floristeria» i una barra de caixes de fusta amb plantes davant la porta.",
    position: "88% 30%",
  },
  "cava-torradetes": {
    alt: "Copa de cava amb bombolles i, difuminades al fons, torradetes d'anxova sobre una safata.",
    caption: "Cava i torradetes",
    position: "55% 40%",
  },
  "anxoves-vermut": {
    alt: "Plat d'anxoves en oli i julivert, un bol d'olives verdes i un vermut amb gel i oliva.",
    caption: "Anxoves, olives i vermut",
    position: "50% 55%",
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
    alt: "Esmorzar a la terrassa: un cafè, un te en got de vidre i dos entrepans de pa cruixent, un d'ells tallat per la meitat amb embotit, sobre una taula de vímet.",
    caption: "Esmorzar amb cafè i entrepans",
    position: "50% 50%",
  },
  "escalivada-anxoves": {
    alt: "Vista des de dalt d'una taula de marbre amb dos plats d'escalivada amb anxoves i olives negres.",
    caption: "Escalivada amb anxoves",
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
};

export interface PhotoSource {
  slug: PhotoSlug;
  width: number;
  height: number;
  srcSet: string;
  src: string;
  alt: string;
  caption?: string;
  position: string;
}

export function getPhoto(slug: PhotoSlug): PhotoSource {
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
    alt: meta.alt,
    caption: meta.caption,
    position: meta.position ?? "50% 50%",
  };
}
