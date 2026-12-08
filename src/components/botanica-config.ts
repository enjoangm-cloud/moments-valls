import type { BotanicalItem } from "@/components/Botanica";

/**
 * Composicions botàniques per secció i costura. Cada element té una intenció:
 * - el hero i la floristeria anuncien el món floral (pocs elements, als marges);
 * - les costures són els fils que connecten seccions;
 * - la transició floristeria -> cafeteria canvia de flors a grans de cafè i camamilla (infusió);
 * - el tancament (contacte -> peu) torna a ajuntar-ho tot.
 * Els valors de `mobile` fan la versió de telèfon: menys elements, més petits, sense col·lisions.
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
  {
    name: "camamilla-flor",
    pos: { right: "-34px", bottom: "7%" },
    width: 150,
    hideTablet: true,
    travel: [30, -50],
    rotate: [-18, 12],
    mobile: { hide: true },
  },
];

export const seamFlowersCataleg: BotanicalItem[] = [
  {
    name: "ram-tulipes",
    pos: { right: "-2.5%", top: "-170" },
    width: "clamp(150px, 17vw, 250px)",
    travel: [46, -46],
    rotate: [-7, 4],
    mobile: { pos: { right: "-30px", top: "-100" }, width: 118 },
  },
];

export const catalegScene: BotanicalItem[] = [
  {
    name: "camamilla-tija",
    pos: { left: "-56px", bottom: "70px" },
    width: 170,
    travel: [40, -60],
    rotate: [-16, 4],
    mobile: { hide: true },
  },
];

export const seamCatalegTerrace: BotanicalItem[] = [
  {
    // les flors marxen...
    name: "ram-camp",
    pos: { right: "-48px", top: "-330" },
    width: 240,
    travel: [70, -130],
    rotate: [-4, 8],
    fade: [0, 0.02, 0.36, 0.7],
    mobile: { pos: { right: "-42px", top: "-230" }, width: 128 },
  },
  {
    // ...i arriba el cafè (es mou en sentit contrari a l'scroll)
    name: "cafe-sols",
    pos: { right: "11%", top: "-30" },
    width: 150,
    hideTablet: true,
    travel: [-80, 90],
    rotate: [-24, 26],
    fade: [0.34, 0.6, 0.96, 1],
    mobile: { pos: { right: "20px", top: "28" }, width: 86 },
  },
];

export const seamTerraceKitchen: BotanicalItem[] = [
  {
    name: "camamilla-flor",
    pos: { right: "-48px", top: "-120" },
    width: 150,
    travel: [30, -40],
    rotate: [-20, 16],
    fade: [0.1, 0.35, 0.8, 1],
    mobile: { pos: { right: "-30px", top: "-80" }, width: 90 },
  },
];

export const kitchenScene: BotanicalItem[] = [
  {
    name: "cafe-grans",
    pos: { left: "-150px", top: "50%" },
    width: "clamp(150px, 13vw, 200px)",
    hideTablet: true,
    travel: [-90, 80],
    rotate: [-14, 16],
    mobile: { pos: { right: "-34px", bottom: "26%" }, width: 110 },
  },
];

export const seamContactFooter: BotanicalItem[] = [
  {
    name: "eucaliptus",
    pos: { right: "-86px", top: "-300" },
    width: 220,
    hideTablet: true,
    travel: [60, -70],
    rotate: [6, -8],
    flip: true,
    mobile: { pos: { right: "-60px", top: "-150" }, width: 130 },
  },
  {
    name: "camamilla-tija",
    pos: { right: "-34px", top: "-70" },
    width: 140,
    hideTablet: true,
    travel: [30, -40],
    rotate: [-12, 8],
    mobile: { hide: true },
  },
];
