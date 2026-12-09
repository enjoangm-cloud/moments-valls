import type { BotanicalItem } from "@/components/Botanica";

/**
 * Composicions botàniques del hero. Els altres retalls de public/botanica es poden tornar a usar afegint-los aquí.
 * Els valors de `mobile` fan la versió de telèfon (al hero, només el retall del marge es manté a mòbil: cap).
 */

export const heroScene: BotanicalItem[] = [
  // una branca d'eucaliptus penja de dalt i travessa la vora de la foto
  { name: "eucaliptus", pos: { left: "40.5%", top: "-26px" }, width: 150, travel: [10, 60], rotate: [172, 182], layer: "front", hideTablet: true, mobile: { hide: true } },
  // la margarida surt de la foto per sota, com si fos al bol d'olives
  { name: "camamilla-flor", pos: { right: "36%", bottom: "-70px" }, width: 190, travel: [40, -70], rotate: [-10, 12], layer: "front", hideTablet: true, mobile: { hide: true } },
  { name: "eucaliptus", pos: { left: "-90px", top: "70%" }, width: 200, travel: [40, -60], rotate: [-8, 4], layer: "back", hideTablet: true, mobile: { hide: true } },
];
