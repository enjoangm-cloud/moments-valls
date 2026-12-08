import type { BotanicalItem } from "@/components/Botanica";

/**
 * Composicions botàniques. Només hi ha quatre elements, a la part alta de la pàgina (hero i floristeria):
 * la resta es va retirar a petició del client. Els altres retalls de public/botanica es poden tornar a usar
 * afegint-los aquí. Els valors de `mobile` fan la versió de telèfon.
 */

export const heroScene: BotanicalItem[] = [
  {
    name: "eucaliptus",
    pos: { left: "-120px", top: "46%" },
    width: 240,
    travel: [70, -90],
    rotate: [-8, 4],
    mobile: { hide: true },
  },
  {
    name: "camamilla-tija",
    pos: { right: "-60px", bottom: "-24px" },
    width: 190,
    travel: [50, -50],
    rotate: [10, -3],
    layer: "back",
    mobile: { pos: { right: "-30px", bottom: "-64px" }, width: 80 },
  },
];

export const seamHeroFlowers: BotanicalItem[] = [
  {
    name: "rosa-sola",
    pos: { right: "11%", top: "-120" },
    width: 112,
    travel: [34, -30],
    rotate: [5, -3],
    reveal: [0.28, 0.62],
    mobile: { hide: true },
  },
];

export const flowersScene: BotanicalItem[] = [
  {
    name: "eucaliptus",
    pos: { left: "-110px", top: "34%" },
    width: 210,
    travel: [60, -80],
    rotate: [-6, 6],
    flip: true,
    mobile: { hide: true },
  },
];
