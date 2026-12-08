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
    title: "Moments Floristeria Cafeteria a Valls | Flors i cafè",
    description:
      "Floristeria i cafeteria a Valls, al carrer Vapor de Maó, 13. Rams de flors, plantes i detalls florals, i un cafè a la terrassa.",
    floristeriaTitle: "Floristeria a Valls: flors i plantes | Moments",
    floristeriaDescription:
      "Floristeria a Valls: rams de flors, plantes i detalls florals a Moments, carrer Vapor de Maó, 13. Truca'ns al 666 69 87 08.",
    cartaTitle: "Carta | Moments Floristeria Cafeteria, Valls",
    cartaDescription:
      "La carta de Moments, a Valls: cafès, entrepans, tapes, vermuts, còctels, plats i més. Cerca i navega per categories des del mòbil.",
  },
  nav: {
    label: "Navegació principal",
    links: [
      { href: "/floristeria", label: "Floristeria" },
      { href: "/#qui-som", label: "Qui som" },
      { href: "/#carta", label: "Carta" },
      { href: "/#ressenyes", label: "Ressenyes" },
      { href: "/#contacte", label: "Contacte" },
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
    // El nom accessible comença amb el text visible (4,4 de 5 a Google, 281 ressenyes, des. 2026): WCAG 2.5.3.
    ratingLabel: (value: string, count: number) => `${value} de 5 a Google ${count} ressenyes des. 2026. Obre la fitxa de Google Maps.`,
  },
  terrace: {
    title: ["Un racó per esmorzar,", "fer el vermut", "i triar flors."],
    body: "A Moments el cafè conviu amb les plantes i els rams. Pots esmorzar, fer el vermut al sol de la terrassa, compartir un àpat o endur-te un detall floral, tot al carrer Vapor de Maó.",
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
  floristeria: {
    crumbHome: "Inici",
    crumbHere: "Floristeria",
    title: "Floristeria a Valls",
    lead: "Moments és una floristeria i cafeteria al carrer Vapor de Maó, 13, a Valls. Hi trobaràs rams de flors, plantes, detalls florals i jardineria urbana, i pots acabar la visita amb un cafè o un vermut a la terrassa.",
    call: "Truca'ns",
    directions: "Com arribar-hi",
    whatTitle: "Què hi trobaràs",
    what: [
      { name: "Rams de flors", text: "Per regalar o per tenir a casa. Si busques unes flors concretes, truca'ns i et diem què hi ha." },
      { name: "Plantes", text: "Per endur-te una mica de verd a casa, a la terrassa o a l'entrada." },
      { name: "Detalls florals", text: "Per a un regal petit, perquè una flor sovint diu el que costa dir." },
      { name: "Jardineria urbana", text: "La façana de Moments es presenta com a «garden urbà & cafeteria»: flors i plantes a la botiga, i un racó per seure-hi." },
    ],
    photosTitle: "Mira què hi ha a la botiga",
    sampleTag: "mostra",
    photosNote: "Les imatges amb l'etiqueta «mostra» són d'exemple i no són rams de Moments: es canviaran per fotos reals de la floristeria.",
    faqTitle: "Preguntes freqüents",
    faq: [
      { q: "On és la floristeria de Moments?", a: "Al carrer Vapor de Maó, 13, 43800 Valls (Tarragona). Floristeria i cafeteria comparteixen espai." },
      { q: "Com puc saber si teniu unes flors concretes?", a: "El més ràpid és trucar al 666 69 87 08. Et diem què hi ha i, si cal, ho parlem." },
      // Mantén-ho en línia amb business.hours (src/data/business.ts).
      { q: "Quin és l'horari?", a: "Dilluns de 8:30 a 14:00, de dimecres a divendres de 8:30 a 14:30 i dissabte de 8:30 a 15:00. Diumenge tancat. El dimarts i els festius, truca'ns per confirmar-ho: l'horari pot variar." },
      { q: "Puc prendre alguna cosa mentre trio flors?", a: "Sí. Moments també és cafeteria, amb sala interior i terrassa exterior. Mira la carta digital per veure què hi ha." },
    ],
    moreTitle: "Floristeria i cafeteria, al mateix lloc",
    cartaLink: "Veure la carta",
    homeLink: "Conèixer Moments",
    instagram: "Segueix-nos a Instagram",
  },
  flowers: {
    title: ["Flors per regalar,", "plantes per tenir", "a casa."],
    body: "Rams de flors, plantes, detalls florals i jardineria urbana, al mateix espai on prens el cafè.",
    items: ["Rams de flors", "Plantes", "Detalls florals", "Jardineria urbana"],
    cta: "Truca per consultar disponibilitat",
    more: "Més sobre la floristeria",
    directions: "Com arribar-hi",
    next: "Foto següent",
    counter: (i: number, n: number) => `${i} de ${n}`,
    stackLabel: "Fotografies de la floristeria",
  },
  cataleg: {
    tag: "Rams, plantes i detalls que parlen per tu.",
    label: "Catàleg de la floristeria",
    hint: "Arrossega per descobrir els rams",
    prev: "Ram anterior",
    next: "Ram següent",
    position: (i: number, n: number) => `${i} de ${n}`,
    pick: (name: string, i: number, n: number) => `${name}, ${i} de ${n}`,
    jumpLabel: "Tria un ram o una planta",
    compositionDemo: "A la foto de mostra",
    composition: "Composició",
    noPrice: "Consulta el preu i la disponibilitat.",
    priceFrom: "Des de",
    referencePhoto: "Foto real de la botiga, d'un ram semblant. No vol dir que estigui disponible.",
    priceDemoNote: "Preu orientatiu de demostració.",
    availabilityPending: "Disponibilitat per confirmar.",
    availability: { available: "Disponible", limited: "Unitats limitades", "on-request": "Només sota encàrrec" },
    order: { ram: "Encarregar aquest ram", planta: "Encarregar aquesta planta", detall: "Encarregar aquest detall" },
    orderCall: "Truca per encarregar",
    orderAria: (cta: string, name: string) => `${cta}: ${name}. S'obre WhatsApp en una pestanya nova`,
    more: "Més sobre la floristeria",
    note: "Imatges i preus de mostra: no són rams ni tarifes confirmades de Moments. Encarregar no és comprar: no es paga res a la web, la floristeria et confirma preu, disponibilitat i data.",
    whatsappMessage: (p: { name: string; article: "el" | "la"; unit: "un" | "una" }) =>
      `Hola! He vist ${p.article} ${p.name.charAt(0).toLowerCase() + p.name.slice(1)} al catàleg de Moments i m'agradaria encarregar-ne ${p.unit}. Em podríeu confirmar el preu i la disponibilitat? Gràcies!`,
  },
  reviews: {
    title: "Què en diu qui hi ha vingut.",
    ofFive: "de 5 a Google, amb 281 ressenyes.",
    provided: "Dada facilitada, desembre de 2026.",
    given: (name: string, stars: number) => `${name} ha puntuat amb ${stars} de 5.`,
    link: "Llegeix les ressenyes a Google",
    tabsLabel: "Tria una ressenya",
  },
  contact: {
    hoursTitle: "Horari",
    hoursClosed: "Tancat",
    hoursUnknown: "Truca'ns",
    hoursToday: "avui",
    hoursNote: "L'horari pot variar els festius.",
    services: "A taula, per emportar i a domicili.",
    directions: "Com arribar-hi",
    call: "Truca'ns",
    whatsapp: "Escriu per WhatsApp",
    whatsappAria: "Escriu per WhatsApp a Moments. S'obre en una pestanya nova",
    whatsappMessage: "Hola! Us escric des de la web de Moments.",
    menu: "Consulta la carta",
    mapTitle: "Mapa de Google Maps amb la ubicació de Moments, al carrer Vapor de Maó, 13, Valls",
    mapOpen: "Obre a Google Maps",
    mapLoading: "Carregant el mapa…",
    mapConsent: "El mapa és de Google. Si el carregues, Google rebrà la teva adreça IP i podrà desar cookies al teu navegador.",
    mapLoad: "Carrega el mapa",
    mapMore: "Més informació",
  },
  footer: {
    blurb: "Floristeria i cafeteria a Valls.",
    navTitle: "Navegació",
    contactTitle: "Contacte",
    legalTitle: "Informació legal",
    legal: [
      { href: "/avis-legal", label: "Avís legal" },
      { href: "/politica-privacitat", label: "Privacitat" },
      { href: "/politica-cookies", label: "Cookies" },
    ],
  },
  mobileBar: {
    label: "Accessos ràpids",
    menu: "Catàleg",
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
    noExactTitle: (q: string) => `Cap resultat exacte per a «${q}».`,
    similarHelp: "Potser t'interessa:",
    alsoLike: "També et pot interessar",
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
