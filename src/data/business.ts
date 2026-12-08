/**
 * Dades del negoci. Només hi ha informació facilitada pel client o verificada a fonts públiques
 * (Instagram i Facebook del negoci). Tot el que no s'ha pogut verificar queda fora d'aquí.
 */

const street = "Carrer Vapor de Maó, 13";
const postalCode = "43800";
const city = "Valls";
const region = "Tarragona";

export interface HoursRow {
  weekday: number;
  day: string;
  /** Franja d'obertura, "closed" si tanca tot el dia o `null` si encara no es coneix l'horari. */
  time: { open: string; close: string } | "closed" | null;
}

const mapsQuery =encodeURIComponent(`Moments Floristeria Cafeteria, ${street}, ${postalCode} ${city}`);

export const business = {
  name: "Moments Floristeria Cafeteria",
  shortName: "Moments",
  descriptor: "Garden urbà & cafeteria", // text de la retolació de la facana
  address: { street, postalCode, city, region, country: "ES" },
  phone: { display: "666 69 87 08", e164: "+34666698708" },
  priceRange: "10-20 € per persona",

  /**
   * WhatsApp per als encàrrecs del catàleg. `confirmed` = el propietari ha confirmat que el número
   * té WhatsApp (confirmat al desembre de 2026). Si passés a false, el catàleg torna a "Truca per encarregar".
   */
  whatsapp: { e164Digits: "34666698708", confirmed: true },

  /**
   * Horari tal com surt a la fitxa de Google Maps (captura del 8 de desembre de 2026). `weekday` segueix
   * Date#getDay (0 = diumenge). Dimarts: la captura era del festiu del 8 de desembre, que no és l'horari
   * habitual, així que queda `null` ("per confirmar") fins que el propietari digui l'horari normal.
   * Per això l'horari tampoc és a les dades estructurades (JSON-LD): un dia que falta es llegiria com a tancat.
   */
  hours: [
    { weekday: 1, day: "dilluns", time: { open: "8:30", close: "14:00" } },
    { weekday: 2, day: "dimarts", time: null },
    { weekday: 3, day: "dimecres", time: { open: "8:30", close: "14:30" } },
    { weekday: 4, day: "dijous", time: { open: "8:30", close: "14:30" } },
    { weekday: 5, day: "divendres", time: { open: "8:30", close: "14:30" } },
    { weekday: 6, day: "dissabte", time: { open: "8:30", close: "15:00" } },
    { weekday: 0, day: "diumenge", time: "closed" },
  ] as const satisfies readonly HoursRow[],

  /** Valoració de Google Maps facilitada per al projecte. NO s'actualitza en temps real. */
  rating: { value: 4.4, count: 281, source: "Google Maps", providedOn: "2026-12" },

  social: {
    instagram: { handle: "@floristeria.moments.valls", url: "https://www.instagram.com/floristeria.moments.valls/" },
    facebook: {
      label: "Moments Valls Cafeteria Floristeria",
      url: "https://www.facebook.com/people/Moments-Valls-Cafeteria-Floristeria/100069899500406/",
    },
  },

  maps: {
    /** Fitxa i ressenyes originals a Google Maps (cerca per nom i adreça, no depèn d'un identificador intern). */
    placeUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`,
    embedUrl: `https://www.google.com/maps?q=${mapsQuery}&hl=ca&z=17&output=embed`,
  },

  /** Serveis confirmats pel client. */
  services: [
    "A taula",
    "Per emportar",
    "A domicili",
    "Terrassa exterior",
    "Sala interior",
    "Flors i plantes",
    "Detalls florals",
    "Espai LGBTQ+ friendly",
  ],

  /** Dada d'una font pública (directori espainfo.com); pendent de confirmar amb el propietari. */
  stationDistance: "A uns 650 m de l'estació de tren de Valls.",

  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://moments-valls.vercel.app",
} as const;

export const telHref = `tel:${business.phone.e164}`;
