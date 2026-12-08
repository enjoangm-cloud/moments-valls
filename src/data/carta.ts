/**
 * CARTA DIGITAL — única font de dades de /carta.
 *
 * Per substituir-la per la definitiva només cal editar aquest fitxer (cap component ho ha de tocar):
 *  - afegir/treure categories, grups i plats;
 *  - preus en euros (nombre). `sizes` és per a plats amb diverses mides;
 *  - `allergens`: identificadors verificats pel negoci (encara buit; la interfície ja el sap mostrar);
 *  - `badge`: etiqueta curta ("La més demanada", "Nou", ...).
 *
 * ESTAT: transcrita de les captures de la carta publicada a Google Maps. Està PENDENT DE VALIDAR
 * pel negoci (preus, descripcions, productes i disponibilitat). Les captures eren de baixa resolució;
 * els al·lèrgens (icones) no s'han transcrit.
 */

export type AllergenId = string;

export interface SizePrice {
  label: string;
  amount: number;
}

export interface CartaItem {
  id: string;
  name: string;
  description?: string;
  /** Preu únic, en euros. */
  price?: number;
  /** Preus per mides, quan el plat en té més d'una (substitueix el de grup). */
  sizes?: SizePrice[];
  /** Text lliure quan el preu no és un sol import. */
  priceNote?: string;
  badge?: string;
  allergens?: AllergenId[];
}

export interface CartaGroup {
  id: string;
  title?: string;
  tagline?: string;
  note?: string;
  /** Preus per mides compartits pels plats del grup (p. ex. entrepans petit/mitjà/gran). */
  sizes?: SizePrice[];
  items: CartaItem[];
}

export interface CartaCategory {
  id: string;
  name: string;
  tagline?: string;
  note?: string;
  highlight?: { title: string; text: string; price: string };
  groups: CartaGroup[];
}

export interface Carta {
  meta: {
    status: "transcrita-pendent-de-validar";
    source: string;
    currency: "EUR";
    footnote: string;
  };
  categories: CartaCategory[];
}

const it = (
  id: string,
  name: string,
  price?: number,
  extra: Partial<Omit<CartaItem, "id" | "name" | "price">> = {},
): CartaItem => ({ id, name, price, ...extra });

export const carta: Carta = {
  meta: {
    status: "transcrita-pendent-de-validar",
    source: "Captures de la carta publicada a Google Maps (desembre de 2026)",
    currency: "EUR",
    footnote: "Preus subjectes a modificacions.",
  },

  categories: [
    {
      id: "cafes",
      name: "Cafès",
      tagline: "Cafè Brasilia",
      groups: [
        {
          id: "cafes-calents",
          items: [
            it("cafe", "Cafè", 1.6),
            it("tallat", "Tallat", 1.7),
            it("cafe-amb-llet", "Cafè amb llet", 1.9),
            it("cafe-america", "Cafè americà", 1.8),
            it("cappuccino", "Cappuccino", 2.4),
            it("cafe-bombo", "Cafè bombó", 2.0),
            it("moka-latte", "Moka latte", 2.5),
            it("cappuccino-vienes", "Cappuccino vienès", 2.5),
            it("xocolata-a-la-tassa", "Xocolata a la tassa", 3.0),
            it("suis", "Suís", 3.0),
            it("caramel-latte", "Caramel latte", 2.5),
          ],
        },
        {
          id: "cafes-dolc",
          title: "Dolç",
          items: [
            it("croissant", "Croissant", 2.1),
            it("croissant-mini-xoco", "Croissant mini xoco", 0.9),
            it("croissant-mini", "Croissant mini", 0.8),
            it("melindros", "Melindros", 1.5),
          ],
        },
      ],
    },

    {
      id: "tes",
      name: "Tes, infusions i rooibos",
      groups: [
        {
          id: "tes-infusions",
          note: "Preus per confirmar amb el local.", // la carta publicada indica 2,30 € / 1,80 € / 2,30 € sense assignar-los a cap ítem
          items: [
            it("til-la", "Til·la"),
            it("rooibos-copacabana", "Infusió rooibos Copacabana"),
            it("infusio-digest", "Infusió Digest"),
            it("infusio-fruites-del-bosc", "Infusió fruites del bosc"),
            it("infusio-menta-poniol", "Infusió menta poniol"),
            it("infusio-camamilla", "Infusió camamilla"),
            it("rooibos-alfabrega", "Infusió rooibos alfàbrega", undefined, { description: "Ecològic" }),
            it("te-verd-matxa", "Te verd matxa", undefined, { description: "Ecològic" }),
            it("te-pu-erh-maduixa-vainilla", "Te Pu Erh vermell maduixa-vainilla", undefined, { description: "Ecològic" }),
            it("te-negre-xai", "Te negre chai"),
            it("te-matxa-latte", "Te matxa latte"),
            it("xai-latte", "Chai latte"),
            it("te-verd-gingebre-llimona", "Te verd amb gingebre i llimona", undefined, { description: "Ecològic" }),
            it("te-vermell-pu-erh-hibiscus", "Te vermell Pu Erh hibiscus i fruites"),
            it("te-negre-somnis-de-canyella", "Te negre Somnis de canyella"),
            it("te-verd-menta", "Te verd amb menta"),
          ],
        },
      ],
    },

    {
      id: "entrepans",
      name: "Entrepans",
      tagline: "Entrepans fets amb caràcter",
      highlight: {
        title: "Esmorzar amb cava",
        text: "Comença el dia amb el millor sabor i una bombolla.",
        price: "per només 3,5 € més",
      },
      groups: [
        {
          id: "entrepans-freds",
          title: "Freds",
          note: "Doble embotit: 0,5 € / 1,5 €",
          sizes: [
            { label: "Petit", amount: 4.5 },
            { label: "Mitjà", amount: 5.9 },
            { label: "Gran", amount: 7.9 },
          ],
          items: [
            it("fred-pernil-pais", "Pernil país"),
            it("fred-pernil-iberic", "Pernil ibèric", undefined, {
              sizes: [
                { label: "Mitjà", amount: 5.9 },
                { label: "Gran", amount: 7.9 },
              ],
              badge: "Consulta altres ibèrics",
            }),
            it("fred-formatge-manxec", "Formatge manxec"),
            it("fred-sobrassada", "Sobrassada IGP Mallorca"),
            it("fred-llonganissa-seca", "Llonganissa seca"),
            it("fred-tonyina", "Tonyina"),
            it("fred-tonyina-olives", "Tonyina amb olives", undefined, { badge: "El més demanat" }),
            it("fred-anxoves", "Anxoves"),
            it("fred-botifarra-blanca", "Botifarra blanca de Valls"),
            it("fred-botifarra-negra", "Botifarra negra de Valls"),
            it("fred-vegetal", "Vegetal", undefined, {
              sizes: [
                { label: "Mitjà", amount: 5.9 },
                { label: "Gran", amount: 7.9 },
              ],
            }),
          ],
        },
        {
          id: "entrepans-calents",
          title: "Calents",
          note: "Doble embotit: 0,5 € / 1,5 €",
          sizes: [
            { label: "Petit", amount: 4.9 },
            { label: "Mitjà", amount: 6.5 },
            { label: "Gran", amount: 8.9 },
          ],
          items: [
            it("calent-baco-formatge", "Bacó i formatge"),
            it("calent-xistorra", "Xistorra"),
            it("calent-tonyina-olives", "Tonyina amb olives", undefined, { badge: "Et sorprendrà" }),
            it("calent-bikini-pernil", "Bikini de formatge i pernil dolç", 4),
            it("calent-bikini-sobrassada", "Bikini de sobrassada IGP de Mallorca amb formatge", 4.5),
            it("calent-sobrassada-formatge", "Sobrassada amb formatge"),
            it("calent-llonganissa-valls", "Llonganissa de Valls"),
            it("calent-botifarra-negra", "Botifarra negra de Valls"),
            it("calent-llonganissa-seca-formatge", "Llonganissa seca amb formatge"),
            it("calent-frankfurt", "Frankfurt amb pa de barra"),
            it("calent-llom-formatge", "Llom amb formatge"),
            it("calent-pernil-dolc-formatge", "Pernil dolç i formatge"),
            it("calent-calamars", "Entrepà de calamars", undefined, {
              sizes: [
                { label: "Mitjà", amount: 5.5 },
                { label: "Gran", amount: 7.9 },
              ],
              badge: "Nou",
            }),
          ],
        },
      ],
    },

    {
      id: "tapes",
      name: "Tapes i aperitius",
      groups: [
        {
          id: "tapes-llista",
          items: [
            it("patates-braves", "Patates braves", 7, { badge: "La més demanada" }),
            it("anxoves", "Anxoves", 12),
            it("seito", "Seitó", 12),
            it("sardina-fumada", "Sardina fumada (4 un.)", 14, { badge: "Et sorprendrà" }),
            it("pota-de-pop", "Pota de pop", 22),
            it("taula-pernil-iberic", "Taula de pernil ibèric amb pa amb tomàquet", 20),
            it("fingers-pollastre", "Fingers de pollastre amb salsa", 12),
            it("hummus-cigro", "Hummus de cigró", 8.5),
            it("burrata", "Burrata amb tomàquet", 14, { description: "De temporada" }),
            it("carpaccio-bou", "Carpaccio de bou", 14),
            it("favetes-botifarra", "Favetes amb botifarra de Valls", 12),
            it("croquetes", "Croquetes (6 un.)", 12, { badge: "Boníssimes" }),
            it("taula-formatges", "Taula de formatges", 14),
            it("formatge-de-mao", "Formatge de Maó", 9),
            it("llonganissa-seca", "Llonganissa seca", 6.5),
            it("escopinyes-gegants", "Escopinyes gegants 20/30", 14, { badge: "Les + grans" }),
            it("patates-de-xurro", "Patates de xurro amb fórmula", 4),
            it("volca", "Volcà", 14, {
              description: "Olives, cloïsses, musclos en escabetx, salsa.",
              badge: "La tapa més vermutera",
            }),
            it("correfoc", "Correfoc", 15, {
              description: "Zamburinyes amb salsa de vieira, cloïsses rosades al natural i olives farcides.",
            }),
            it("volcanot", "«Volcanot»", 22, {
              description: "Olives, escopinyes gegants, musclos en escabetx, salses.",
              badge: "La tapa més vermutera",
            }),
            it("ametlles-salades", "Ametlles salades", 4.5),
            it("torreznos-soria", "Torreznos de Sòria (4 un.)", 12, { badge: "Nou" }),
            it("taula-botifarres", "Taula de botifarres de Valls amb pa amb tomàquet", 16),
          ],
        },
      ],
    },

    {
      id: "amanides",
      name: "Amanides",
      groups: [
        {
          id: "amanides-llista",
          items: [
            it("amanida-moments", "Moments", 8.5, {
              description: "Brots d'enciam, endívia, tomàquet, tàperes, xerri, olives negres, vinagreta i salsa de calçot.",
              badge: "De la casa",
            }),
            it("amanida-catalana", "Catalana", 14, {
              description: "Brots d'enciam, cabdells, endívia, tomàquet, xerri, olives farcides, embotit variat i vinagreta.",
            }),
            it("amanida-cabdells-endivies", "De cabdells i endívies", 14, { description: "Amb anxoves o tonyina." }),
            it("amanida-tomaquet", "Tomàquet", 12, { description: "Tomàquet amb formatge o anxoves. De temporada." }),
            it("amanida-hummus", "Hummus", 8.5, { description: "Hummus de cigró, tomàquet, olives i oli verge extra." }),
          ],
        },
      ],
    },

    {
      id: "plats",
      name: "Plats",
      groups: [
        {
          id: "plats-llista",
          items: [
            it("callos", "Callos", 10),
            it("pota-de-pop-hummus", "Pota de pop amb hummus", 22),
            it("llonganissa-plat", "Llonganissa", 12),
            it("peus-de-porc", "Peus de porc", 14),
            it("cansalada", "Cansalada", 14),
            it("botifarra-negra-plat", "Botifarra negra de Valls", 14, {
              description: "Guarnició: tomàquet, fesols o pa amb tomàquet.",
            }),
          ],
        },
        {
          id: "plats-combinats",
          title: "Els plats combinats",
          note: "Pa amb tomàquet, ou ferrat i amanida de tomàquet.",
          items: [
            it("combinat-llonganissa", "De llonganissa de Valls", 12),
            it("combinat-llom", "De llom adobat", 12),
            it("combinat-baco", "De bacó", 12),
            it("combinat-cansalada", "De cansalada", 12),
            it("combinat-baldana", "De baldana", 12),
          ],
        },
      ],
    },

    {
      id: "vermuts",
      name: "Vermuts",
      tagline: "El plaer de les coses ben fetes",
      groups: [
        {
          id: "vermuts-llista",
          items: [
            it("vermut-classic", "Vermut clàssic", 3.5, { description: "Vermut negre, olives i pell de taronja." }),
            it("vermut-blanc", "Vermut blanc", 3.5, { description: "Vermut blanc, oliva i pell de llimona." }),
            it("vermut-premium", "Vermut premium", 4, { description: "Vermut selecció especial amb oliva farcida." }),
            it("vermut-reserva", "Vermut reserva", 4.5, { description: "Vermut reserva amb un toc de pell de taronja i espècies." }),
          ],
        },
        {
          id: "vermuts-complement",
          title: "El nostre complement",
          items: [
            it("patates-xips", "Patates xips (60 g)", 2.5),
            it("olives-farcides", "Olives farcides", 3.5),
            it("volca-complement", "Volcà", 14),
          ],
        },
      ],
    },

    {
      id: "aperol-campari",
      name: "Aperol i Campari",
      groups: [
        {
          id: "aperol",
          title: "Aperol",
          tagline: "L'aperitiu perfecte per a cada moment",
          items: [
            it("aperol-spritz", "Aperol Spritz", 7.5, { description: "Aperol, Prosecco, soda i una rodanxa de taronja." }),
            it("aperol-spritz-rosato", "Aperol Spritz Rosato", 7.5, {
              description: "Aperol, Prosecco rosé, soda i una rodanxa de taronja.",
            }),
            it("aperol-tonic-premium", "Aperol tònic premium", 8, { description: "Aperol i tònica premium amb una rodanxa de taronja." }),
            it("aperol-seltz", "Aperol Seltz", 7, { description: "Aperol, aigua amb gas i una rodanxa de taronja." }),
            it("aperol-orange", "Aperol Orange", 7.5, { description: "Aperol i suc de taronja natural amb gel." }),
          ],
        },
        {
          id: "campari",
          title: "Campari",
          tagline: "Intens. Bitter. Inconfusible. Per a moments que es queden.",
          items: [
            it("campari-soda", "Campari soda", 6.5, { description: "Campari, soda i una rodanxa de taronja." }),
            it("campari-orange", "Campari Orange", 7.5, { description: "Campari i suc de taronja natural amb gel." }),
            it("campari-tonic-premium", "Campari tònic premium", 8, { description: "Campari i tònica premium amb una rodanxa de taronja." }),
            it("campari-spritz", "Campari Spritz", 8.5, { description: "Campari, Prosecco, soda i una rodanxa de taronja." }),
            it("negroni", "Negroni", 8, { description: "Campari, ginebra, vermut rosso i una pell de taronja." }),
          ],
        },
      ],
    },

    {
      id: "gin-tonics",
      name: "Gin tònics",
      tagline: "L'art de la combinació perfecta",
      groups: [
        {
          id: "gin-tonics-llista",
          items: [
            it("gt-classic", "Clàssic", 8.5, { description: "Ginebra, tònica, espècies i llimona." }),
            it("gt-citric", "Cítric", 9, { description: "Ginebra, tònica, llima i llimona." }),
            it("gt-fruits-vermells", "Fruits vermells", 9.5, { description: "Ginebra, tònica i fruits vermells." }),
            it("gt-mediterrani", "Mediterrani", 9.5, { description: "Ginebra, tònica, romaní i taronja." }),
            it("gt-premium", "Premium", 11, { description: "Ginebra premium, tònica especial i espècies." }),
          ],
        },
      ],
    },

    {
      id: "cerveses",
      name: "Cervesa artesana",
      groups: [
        {
          id: "cerveses-llista",
          items: [
            it("blonde-ale", "Blonde Ale", 3.5, { description: "Suau, fresca i equilibrada." }),
            it("ipa", "IPA", 3.5, { description: "Intensa, amb amargor, cítrica i afruitada." }),
            it("pale-ale", "Pale Ale", 3.5, { description: "Aromàtica, lleugera i molt refrescant." }),
            it("negra", "Negra", 3.5, { description: "Torrefacte, amb cos i notes de cafè i xocolata." }),
            it("rossa-sense-gluten", "Rossa sense gluten", 3.5, { description: "Lleugera, clara i apta per a celíacs." }),
          ],
        },
      ],
    },

    {
      id: "cava-sangries",
      name: "Cava i sangries",
      groups: [
        {
          id: "cava",
          title: "Copa de cava",
          tagline: "Brindem pels bons moments",
          items: [it("copa-de-cava", "Copa de cava", 3.5, { description: "Cava brut nature seleccionat." })],
        },
        {
          id: "sangries",
          title: "Sangries",
          items: [
            it("sangria-vi", "Sangria de vi (1 L)", 14, { description: "Vi negre, fruita fresca, gel i un toc secret." }),
            it("sangria-premium", "Sangria premium (1 L)", 16, { description: "Amb un toc especial i fruites seleccionades." }),
            it("sangria-cava", "Sangria de cava", 20, { description: "Cava, fruita fresca i un toc cítric." }),
            it("sangria-cava-premium", "Sangria de cava premium", 25, { description: "Amb cava reserva i fruites seleccionades." }),
          ],
        },
      ],
    },
  ],
};

/* ---------- utilitats (no cal tocar-les en canviar la carta) ---------- */

const eur = {
  ca: new Intl.NumberFormat("ca-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }),
  es: new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }),
  en: new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }),
};
/** Preu amb el format de l'idioma: «29,90 €» en català i castellà, «€29.90» en anglès. */
export const formatPrice = (n: number, locale: "ca" | "es" | "en" = "ca") => eur[locale].format(n).replace(/\s/g, " ");

export function findItem(id: string): { item: CartaItem; category: CartaCategory } | undefined {
  for (const category of carta.categories) {
    for (const group of category.groups) {
      const item = group.items.find((i) => i.id === id);
      if (item) return { item, category };
    }
  }
  return undefined;
}

/** Normalitza per a cerques sense accents ni majúscules ("cafe" troba "Cafè"). */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/·/g, "");
