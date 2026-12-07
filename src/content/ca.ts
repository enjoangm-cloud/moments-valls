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
    title: "Moments Floristeria Cafeteria a Valls | Flors, plantes i cafè",
    description:
      "Floristeria i cafeteria a Valls, al carrer Vapor de Maó, 13. Rams de flors, plantes i detalls florals, i un cafè o un vermut al mateix racó. Consulta també la carta digital.",
    cartaTitle: "Carta | Moments Floristeria Cafeteria, Valls",
    cartaDescription:
      "La carta de Moments, a Valls: cafès, entrepans, tapes, vermuts, còctels, plats i més. Cerca i navega per categories des del mòbil.",
  },
  nav: {
    label: "Navegació principal",
    links: [
      { href: "#floristeria", label: "Floristeria" },
      { href: "#qui-som", label: "Qui som" },
      { href: "#carta", label: "Carta" },
      { href: "#ressenyes", label: "Ressenyes" },
      { href: "#contacte", label: "Contacte" },
    ],
    cta: "Truca'ns",
    menu: "Menú",
    close: "Tanca",
    menuLabel: "Menú de navegació",
    skip: "Salta al contingut",
  },
  hero: {
    title: ["Hi ha moments", "que", "floreixen."],
    lead: "Flors, plantes i detalls florals a Valls, i un cafè per quedar-t'hi una estona.",
    primary: "Explora la floristeria",
    secondary: "Descobreix la carta",
    ratingOf: "de 5 a Google",
    ratingCountWord: "ressenyes",
    ratingCount: (count: number) => `${count} ressenyes`,
    ratingDate: "des. 2026",
    ratingLabel: (value: string, count: number) => `Valoració a Google: ${value} sobre 5, ${count} ressenyes, dada de desembre de 2026. Obre'n la fitxa.`,
  },
  terrace: {
    title: ["Un vermut,", "una conversa,", "una pausa."],
    body: "A Moments el cafè conviu amb les plantes i els rams. Pots esmorzar, fer el vermut al sol de la terrassa, compartir un àpat o endur-te un detall floral, tot al mateix racó del carrer Vapor de Maó.",
    services: "A taula, per emportar i a domicili. Terrassa i sala interior. Flors i plantes. Espai LGBTQ+ friendly.",
  },
  kitchen: {
    title: "El gust de les petites coses.",
    lead: "Del primer cafè del matí al vermut del migdia. Una mostra del que s'hi pot tastar.",
    cta: "Mira la carta",
  },
  taste: {
    title: ["La carta,", "sempre", "a mà."],
    lead: "Cerca un plat o tria una categoria, des del mòbil i sense descarregar res.",
    cta: "Obre la carta completa",
    tabsLabel: "Categories de la carta",
    more: (n: number) => `Veure'n els ${n} a la carta`,
    seeAll: (n: number) => `Veure tota la categoria (${n})`,
    from: "des de",
  },
  flowers: {
    title: ["Hi ha coses que", "només les", "flors", "saben dir."],
    body: "Rams per regalar o per tenir a casa, plantes per endur-te una mica de verd, detalls florals i jardineria urbana, al mateix espai on prens el cafè.",
    items: ["Rams de flors", "Plantes", "Detalls florals", "Jardineria urbana"],
    cta: "Truca per consultar disponibilitat",
    directions: "Com arribar-hi",
    next: "Foto següent",
    counter: (i: number, n: number) => `${i} de ${n}`,
    stackLabel: "Fotografies de la floristeria",
  },
  aparador: {
    title: "Rams, plantes i detalls que parlen per tu.",
    lead: "Un aparador de mostra amb la floristeria de Moments: flors, plantes i racons de la botiga.",
    label: "Aparador de la floristeria",
    prev: "Anterior",
    next: "Següent",
    counter: (i: number, n: number) => `${i} de ${n}`,
    note: "Aparador de demostració amb les fotos disponibles ara. Aquí hi aniran els rams i les novetats que vagi pujant la floristeria.",
  },
  reviews: {
    title: "Què en diu qui hi ha vingut.",
    ofFive: "de 5 a Google, amb 281 ressenyes.",
    provided: "Dada facilitada, desembre de 2026.",
    allFive: "Les tres ressenyes són de cinc estrelles.",
    link: "Llegeix les ressenyes a Google",
    tabsLabel: "Tria una ressenya",
  },
  contact: {
    hours: "Horari: truca'ns i t'ho diem.",
    services: "A taula, per emportar i a domicili.",
    directions: "Com arribar-hi",
    call: "Truca'ns",
    menu: "Consulta la carta",
    mapTitle: "Mapa de Google Maps amb la ubicació de Moments, al carrer Vapor de Maó, 13, Valls",
    mapOpen: "Obre a Google Maps",
    mapLoading: "Carregant el mapa…",
  },
  footer: {
    blurb: "Floristeria i cafeteria a Valls.",
    navTitle: "Navegació",
    contactTitle: "Contacte",
  },
  mobileBar: {
    label: "Accessos ràpids",
    menu: "Floristeria",
    call: "Truca",
    directions: "Com arribar-hi",
  },
  carta: {
    title: "Carta",
    back: "Torna a la web de Moments",
    callLabel: "Truca a Moments",
    searchLabel: "Cerca a la carta",
    searchPlaceholder: "Cerca a la carta",
    clear: "Esborra la cerca",
    categoriesLabel: "Categories de la carta",
    noResultsTitle: (q: string) => `Cap resultat per a «${q}».`,
    noResultsHelp: "Prova amb una paraula més curta o tria una categoria.",
    corrected: (c: { from: string; to: string }[]) => `Hem entès ${c.map((x) => `«${x.from}» com a «${x.to}»`).join(" i ")}.`,
    results: (n: number) => (n === 1 ? "1 resultat" : `${n} resultats`),
    allergens: "Si tens al·lèrgies o intoleràncies, consulta-ho amb el personal.",
    pricesFrom: "Preu",
    footnote: "Preus subjectes a modificacions.",
    categories: "Categories",
    closeSheet: "Tanca les categories",
    count: (n: number) => `${n} productes`,
    suggestions: ["Vermut", "Patates", "Cafè", "Pota de pop"],
  },
} as const;

export type Dictionary = typeof ca;

export function getDictionary(locale: "ca" = "ca"): Dictionary {
  // Quan s'afegeixi el castellà: return locale === "es" ? es : ca;
  void locale;
  return ca;
}
