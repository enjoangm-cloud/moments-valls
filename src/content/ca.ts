/**
 * Textos de la interfície en català (idioma principal).
 *
 * Preparat per al castellà: per afegir `es.ts` copia aquest fitxer, tradueix els valors i
 * exporta'l amb el mateix tipus (`Dictionary`). Els components reben el diccionari per props
 * o via `getDictionary(locale)` quan s'activin les rutes `/es/...` (vegeu README).
 */
export const ca = {
  locale: "ca",
  meta: {
    title: "Moments Floristeria Cafeteria a Valls | Cafeteria, vermut i flors",
    description:
      "Cafeteria, floristeria i vermut a Valls, al carrer Vapor de Maó, 13. Esmorzars, entrepans, tapes i flors en un mateix racó. Consulta la carta digital.",
    cartaTitle: "Carta | Moments Floristeria Cafeteria, Valls",
    cartaDescription:
      "La carta de Moments, a Valls: cafès, entrepans, tapes, vermuts, còctels, plats i més. Cerca i navega per categories des del mòbil.",
  },
  nav: {
    label: "Navegació principal",
    links: [
      { href: "#inici", label: "Inici" },
      { href: "#qui-som", label: "Qui som" },
      { href: "/carta", label: "Carta digital" },
      { href: "#floristeria", label: "Floristeria" },
      { href: "#ressenyes", label: "Ressenyes" },
      { href: "#contacte", label: "Contacte" },
    ],
    cta: "Consulta la carta",
    openMenu: "Obre el menú",
    closeMenu: "Tanca el menú",
    skip: "Salta al contingut",
  },
  hero: {
    title: "Hi ha moments que floreixen.",
    lead: "Una cafeteria, una floristeria i un racó de Valls per als petits plaers de cada dia.",
    primary: "Descobreix la carta",
    secondary: "Explora la floristeria",
    ratingText: (value: string, count: number) => `${value} sobre 5 a Google, ${count} ressenyes (des. 2026)`,
  },
  about: {
    title: "Un racó verd entre plantes i flors.",
    body: "A Moments el cafè conviu amb les plantes i els rams. Hi pots esmorzar, fer un vermut, compartir un àpat a la terrassa o endur-te un detall floral. L'ambient és tranquil i familiar, i l'atenció, propera: ho diuen les ressenyes de qui hi ha vingut.",
    servicesTitle: "Què hi trobaràs",
  },
  gastro: {
    title: "Del cafè del matí al vermut.",
    lead: "Una mostra del que trobaràs a la carta.",
    cta: "Obre la carta",
    peek: {
      title: "La carta, a la taula.",
      body: "Tota la carta, des del mòbil, sense instal·lar res.",
      cta: "Consulta la carta completa",
      sampleTitle: "Un tast de la carta",
      categoriesTitle: "Salta directament a",
    },
  },
  flowers: {
    title: "Flors per a cada moment.",
    lead: "Rams, plantes i detalls florals al mateix espai on prens el cafè.",
    items: [
      { name: "Rams de flors", text: "Per regalar o per tenir a casa." },
      { name: "Plantes", text: "Per portar-te una mica de verd." },
      { name: "Detalls florals", text: "Un detall petit per a un moment gran." },
      { name: "Jardineria urbana", text: "El verd també té lloc a la ciutat." },
    ],
    callPrompt: "Truca'ns per consultar disponibilitat o encarregar un detall floral.",
    callCta: (phone: string) => `Truca al ${phone}`,
  },
  reviews: {
    title: "Què en diu qui hi ha vingut.",
    summary: (value: string, count: number) => `Valoració a Google: ${value} sobre 5, amb ${count} ressenyes.`,
    link: "Llegeix les ressenyes originals",
  },
  contact: {
    title: "Ens trobaràs a Valls.",
    addressLabel: "Adreça",
    phoneLabel: "Telèfon",
    hoursLabel: "Horari",
    hoursText: "Per consultar l'horari, truca'ns.",
    directions: "Com arribar-hi",
    call: "Truca'ns",
    menu: "Consulta la carta",
    mapTitle: "Mapa de Google Maps amb la ubicació de Moments, al carrer Vapor de Maó, 13, Valls",
    mapFallback: "Obre el mapa",
    servicesLabel: "Serveis",
  },
  footer: {
    navTitle: "Navegació",
    contactTitle: "Contacte",
    socialTitle: "Xarxes",
    blurb: "Cafeteria, floristeria i jardineria urbana a Valls.",
  },
  mobileBar: {
    label: "Accessos ràpids",
    menu: "Carta",
    call: "Truca'ns",
    directions: "Com arribar-hi",
  },
  carta: {
    title: "Carta",
    back: "Torna a la web de Moments",
    callLabel: "Truca a Moments",
    searchLabel: "Cerca a la carta",
    searchPlaceholder: "Cerca un plat o una beguda",
    clear: "Esborra la cerca",
    categoriesLabel: "Categories de la carta",
    noResultsTitle: (q: string) => `Cap resultat per a «${q}».`,
    noResultsHelp: "Prova amb una paraula més curta o tria una categoria.",
    results: (n: number) => (n === 1 ? "1 resultat" : `${n} resultats`),
    allergens: "Si tens al·lèrgies o intoleràncies, consulta-ho amb el personal.",
    pricesFrom: "Preu",
    suggestions: ["Vermut", "Patates", "Cafè", "Pota de pop"],
  },
} as const;

export type Dictionary = typeof ca;

export function getDictionary(locale: "ca" = "ca"): Dictionary {
  // Quan s'afegeixi el castellà: return locale === "es" ? es : ca;
  void locale;
  return ca;
}
