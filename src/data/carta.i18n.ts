import { carta as base, type Carta, type CartaCategory, type CartaGroup, type CartaItem, type SizePrice } from "./carta.ts";
import type { Locale } from "@/lib/i18n";

/**
 * Carta en castellà i anglès. El català (`carta.ts`) és la font: aquí només hi ha el text traduït, per `id`.
 * Cada parell és [castellà, anglès]. Tot el que no hi és es queda en català (noms propis, marques).
 * ESTAT: traducció de treball, pendent de validar amb el negoci igual que la carta catalana.
 * «Te negre chai» i «Chai latte»: nom confirmat pel propietari (8 de desembre de 2026). Els altres noms dubtosos no s'han corregit fins a verificar-los.
 */
type T = [string, string];

const CAT: Record<string, { name?: T; tagline?: T; note?: T; highlight?: { title: T; text: T; price: T } }> = {
  tes: { name: ["Tés, infusiones y rooibos", "Teas, infusions and rooibos"] },
  entrepans: {
    name: ["Bocadillos", "Sandwiches"],
    tagline: ["Bocadillos hechos con carácter", "Sandwiches made with character"],
    highlight: {
      title: ["Desayuno con cava", "Breakfast with cava"],
      text: ["Empieza el día con el mejor sabor y una burbuja.", "Start the day with great flavour and a bubble."],
      price: ["por solo 3,5 € más", "for only €3.50 more"],
    },
  },
  tapes: { name: ["Tapas y aperitivos", "Tapas and snacks"] },
  amanides: { name: ["Ensaladas", "Salads"] },
  plats: { name: ["Platos", "Dishes"] },
  vermuts: { name: ["Vermuts", "Vermouths"], tagline: ["El placer de las cosas bien hechas", "The pleasure of things well made"] },
  "aperol-campari": { name: ["Aperol y Campari", "Aperol and Campari"] },
  "gin-tonics": { name: ["Gin tonics", "Gin and tonics"], tagline: ["El arte de la combinación perfecta", "The art of the perfect combination"] },
  cerveses: { name: ["Cerveza artesana", "Craft beer"] },
  "cava-sangries": { name: ["Cava y sangrías", "Cava and sangrias"] },
  cafes: { name: ["Cafés", "Coffees"] },
};

const GRP: Record<string, { title?: T; tagline?: T; note?: T }> = {
  "cafes-dolc": { title: ["Dulce", "Sweet"] },
  "tes-infusions": { note: ["Precios por confirmar con el local.", "Prices to be confirmed with the café."] },
  "entrepans-freds": { title: ["Fríos", "Cold"], note: ["Doble embutido: 0,5 € / 1,5 €", "Double filling: €0.50 / €1.50"] },
  "entrepans-calents": { title: ["Calientes", "Hot"], note: ["Doble embutido: 0,5 € / 1,5 €", "Double filling: €0.50 / €1.50"] },
  "plats-combinats": { title: ["Los platos combinados", "Combination plates"], note: ["Pan con tomate, huevo frito y ensalada de tomate.", "Tomato bread, fried egg and tomato salad."] },
  "vermuts-complement": { title: ["Nuestro complemento", "Our pairing"] },
  aperol: { tagline: ["El aperitivo perfecto para cada momento", "The perfect aperitif for every moment"] },
  campari: { tagline: ["Intenso. Amargo. Inconfundible. Para momentos que se quedan.", "Intense. Bitter. Unmistakable. For moments that stay."] },
  cava: { title: ["Copa de cava", "Glass of cava"], tagline: ["Brindemos por los buenos momentos", "Here's to the good moments"] },
  sangries: { title: ["Sangrías", "Sangrias"] },
};

const NAME: Record<string, T> = {
  cafe: ["Café", "Coffee"], tallat: ["Cortado", "Cortado"], "cafe-amb-llet": ["Café con leche", "White coffee"], "cafe-america": ["Café americano", "Americano"],
  "cafe-bombo": ["Café bombón", "Bombón coffee"], "cappuccino-vienes": ["Capuchino vienés", "Viennese cappuccino"], "xocolata-a-la-tassa": ["Chocolate a la taza", "Hot chocolate"],
  suis: ["Suizo", "Suís"], "croissant-mini-xoco": ["Croissant mini de chocolate", "Mini chocolate croissant"], "croissant-mini": ["Croissant mini", "Mini croissant"], melindros: ["Melindros", "Ladyfingers"],
  "til-la": ["Tila", "Linden"], "rooibos-copacabana": ["Infusión rooibos Copacabana", "Copacabana rooibos infusion"], "infusio-digest": ["Infusión Digest", "Digest infusion"],
  "infusio-fruites-del-bosc": ["Infusión frutas del bosque", "Forest fruits infusion"], "infusio-menta-poniol": ["Infusión menta poleo", "Pennyroyal mint infusion"], "infusio-camamilla": ["Infusión manzanilla", "Chamomile infusion"],
  "rooibos-alfabrega": ["Infusión rooibos albahaca", "Rooibos and basil infusion"], "te-verd-matxa": ["Té verde matcha", "Matcha green tea"],
  "te-pu-erh-maduixa-vainilla": ["Té Pu Erh rojo fresa-vainilla", "Red Pu Erh tea, strawberry-vanilla"], "te-negre-xai": ["Té negro chai", "Black chai tea"], "te-matxa-latte": ["Té matcha latte", "Matcha latte"],
  "te-verd-gingebre-llimona": ["Té verde con jengibre y limón", "Green tea with ginger and lemon"], "te-vermell-pu-erh-hibiscus": ["Té rojo Pu Erh hibisco y frutas", "Red Pu Erh tea with hibiscus and fruit"],
  "te-negre-somnis-de-canyella": ["Té negro Somnis de canyella", "Black tea Somnis de canyella"], "te-verd-menta": ["Té verde con menta", "Green tea with mint"],
  "fred-pernil-pais": ["Jamón del país", "Country ham"], "fred-pernil-iberic": ["Jamón ibérico", "Iberian ham"], "fred-formatge-manxec": ["Queso manchego", "Manchego cheese"],
  "fred-sobrassada": ["Sobrasada IGP Mallorca", "Mallorcan sobrassada (PGI)"], "fred-llonganissa-seca": ["Longaniza seca", "Dry-cured llonganissa sausage"], "fred-tonyina": ["Atún", "Tuna"],
  "fred-tonyina-olives": ["Atún con aceitunas", "Tuna with olives"], "fred-anxoves": ["Anchoas", "Anchovies"], "fred-botifarra-blanca": ["Butifarra blanca de Valls", "White butifarra sausage from Valls"],
  "fred-botifarra-negra": ["Butifarra negra de Valls", "Black butifarra sausage from Valls"], "fred-vegetal": ["Vegetal", "Vegetable"],
  "calent-baco-formatge": ["Beicon y queso", "Bacon and cheese"], "calent-xistorra": ["Chistorra", "Chistorra sausage"], "calent-tonyina-olives": ["Atún con aceitunas", "Tuna with olives"],
  "calent-bikini-pernil": ["Bikini de queso y jamón York", "Ham and cheese bikini"], "calent-bikini-sobrassada": ["Bikini de sobrasada IGP de Mallorca con queso", "Mallorcan sobrassada (PGI) and cheese bikini"],
  "calent-sobrassada-formatge": ["Sobrasada con queso", "Sobrassada with cheese"], "calent-llonganissa-valls": ["Longaniza de Valls", "Llonganissa sausage from Valls"], "calent-botifarra-negra": ["Butifarra negra de Valls", "Black butifarra sausage from Valls"],
  "calent-llonganissa-seca-formatge": ["Longaniza seca con queso", "Dry-cured llonganissa with cheese"], "calent-frankfurt": ["Frankfurt con pan de barra", "Frankfurter in a baguette"], "calent-llom-formatge": ["Lomo con queso", "Pork loin with cheese"],
  "calent-pernil-dolc-formatge": ["Jamón York y queso", "Ham and cheese"], "calent-calamars": ["Bocadillo de calamares", "Squid sandwich"],
  "patates-braves": ["Patatas bravas", "Patatas bravas"], anxoves: ["Anchoas", "Anchovies"], seito: ["Boquerones", "Fresh anchovies"], "sardina-fumada": ["Sardina ahumada (4 uds.)", "Smoked sardine (4 pcs)"],
  "pota-de-pop": ["Pata de pulpo", "Octopus leg"], "taula-pernil-iberic": ["Tabla de jamón ibérico con pan con tomate", "Iberian ham board with tomato bread"], "fingers-pollastre": ["Fingers de pollo con salsa", "Chicken fingers with sauce"],
  "hummus-cigro": ["Hummus de garbanzos", "Chickpea hummus"], burrata: ["Burrata con tomate", "Burrata with tomato"], "carpaccio-bou": ["Carpaccio de buey", "Beef carpaccio"],
  "favetes-botifarra": ["Habitas con butifarra de Valls", "Broad beans with Valls butifarra sausage"], croquetes: ["Croquetas (6 uds.)", "Croquettes (6 pcs)"], "taula-formatges": ["Tabla de quesos", "Cheese board"],
  "formatge-de-mao": ["Queso de Mahón", "Mahón cheese"], "llonganissa-seca": ["Longaniza seca", "Dry-cured llonganissa sausage"], "escopinyes-gegants": ["Berberechos gigantes 20/30", "Giant cockles 20/30"],
  "patates-de-xurro": ["Patatas de churro con fórmula", "Churro potatoes with formula"], "ametlles-salades": ["Almendras saladas", "Salted almonds"], "torreznos-soria": ["Torreznos de Soria (4 uds.)", "Torreznos from Soria (4 pcs)"],
  "taula-botifarres": ["Tabla de butifarras de Valls con pan con tomate", "Valls butifarra sausage board with tomato bread"],
  "amanida-catalana": ["Catalana", "Catalan"], "amanida-cabdells-endivies": ["De cogollos y endivias", "Lettuce hearts and chicory"], "amanida-tomaquet": ["Tomate", "Tomato"],
  callos: ["Callos", "Tripe stew (callos)"], "pota-de-pop-hummus": ["Pata de pulpo con hummus", "Octopus leg with hummus"], "llonganissa-plat": ["Longaniza", "Llonganissa sausage"],
  "peus-de-porc": ["Manitas de cerdo", "Pig's trotters"], cansalada: ["Panceta", "Pork belly"], "botifarra-negra-plat": ["Butifarra negra de Valls", "Black butifarra sausage from Valls"],
  "combinat-llonganissa": ["De longaniza de Valls", "With Valls llonganissa"], "combinat-llom": ["De lomo adobado", "With marinated pork loin"], "combinat-baco": ["De beicon", "With bacon"],
  "combinat-cansalada": ["De panceta", "With pork belly"], "combinat-baldana": ["De baldana", "With baldana"],
  "vermut-classic": ["Vermut clásico", "Classic vermouth"], "vermut-blanc": ["Vermut blanco", "White vermouth"], "vermut-premium": ["Vermut premium", "Premium vermouth"], "vermut-reserva": ["Vermut reserva", "Reserve vermouth"],
  "patates-xips": ["Patatas fritas (60 g)", "Crisps (60 g)"], "olives-farcides": ["Aceitunas rellenas", "Stuffed olives"],
  "aperol-tonic-premium": ["Aperol tónica premium", "Premium Aperol tonic"], "campari-tonic-premium": ["Campari tónica premium", "Premium Campari tonic"],
  "gt-classic": ["Clásico", "Classic"], "gt-citric": ["Cítrico", "Citrus"], "gt-fruits-vermells": ["Frutos rojos", "Red berries"], "gt-mediterrani": ["Mediterráneo", "Mediterranean"],
  negra: ["Negra", "Dark"], "rossa-sense-gluten": ["Rubia sin gluten", "Gluten-free blonde"],
  "sangria-vi": ["Sangría de vino (1 L)", "Wine sangria (1 L)"], "sangria-premium": ["Sangría premium (1 L)", "Premium sangria (1 L)"], "sangria-cava": ["Sangría de cava", "Cava sangria"], "sangria-cava-premium": ["Sangría de cava premium", "Premium cava sangria"],
  "copa-de-cava": ["Copa de cava", "Glass of cava"],
};

const DESC: Record<string, T> = {
  volca: ["Aceitunas, almejas, mejillones en escabeche, salsa.", "Olives, clams, pickled mussels, sauce."],
  correfoc: ["Zamburiñas con salsa de vieira, almejas rosadas al natural y aceitunas rellenas.", "Queen scallops with scallop sauce, natural pink clams and stuffed olives."],
  volcanot: ["Aceitunas, berberechos gigantes, mejillones en escabeche, salsas.", "Olives, giant cockles, pickled mussels, sauces."],
  "amanida-moments": ["Brotes de lechuga, endivia, tomate, alcaparras, cherry, aceitunas negras, vinagreta y salsa de calçot.", "Lettuce sprouts, chicory, tomato, capers, cherry tomatoes, black olives, vinaigrette and calçot sauce."],
  "amanida-catalana": ["Brotes de lechuga, cogollos, endivia, tomate, cherry, aceitunas rellenas, embutido variado y vinagreta.", "Lettuce sprouts, lettuce hearts, chicory, tomato, cherry tomatoes, stuffed olives, mixed cured meats and vinaigrette."],
  "amanida-cabdells-endivies": ["Con anchoas o atún.", "With anchovies or tuna."],
  "amanida-tomaquet": ["Tomate con queso o anchoas. De temporada.", "Tomato with cheese or anchovies. Seasonal."],
  "amanida-hummus": ["Hummus de garbanzos, tomate, aceitunas y aceite de oliva virgen extra.", "Chickpea hummus, tomato, olives and extra virgin olive oil."],
  "botifarra-negra-plat": ["Guarnición: tomate, judías o pan con tomate.", "Side: tomato, beans or tomato bread."],
  "vermut-classic": ["Vermut negro, aceitunas y piel de naranja.", "Dark vermouth, olives and orange peel."],
  "vermut-blanc": ["Vermut blanco, aceituna y piel de limón.", "White vermouth, olive and lemon peel."],
  "vermut-premium": ["Vermut selección especial con aceituna rellena.", "Special selection vermouth with a stuffed olive."],
  "vermut-reserva": ["Vermut reserva con un toque de piel de naranja y especias.", "Reserve vermouth with a touch of orange peel and spices."],
  "aperol-spritz": ["Aperol, Prosecco, soda y una rodaja de naranja.", "Aperol, Prosecco, soda and an orange slice."],
  "aperol-spritz-rosato": ["Aperol, Prosecco rosé, soda y una rodaja de naranja.", "Aperol, rosé Prosecco, soda and an orange slice."],
  "aperol-tonic-premium": ["Aperol y tónica premium con una rodaja de naranja.", "Aperol and premium tonic with an orange slice."],
  "aperol-seltz": ["Aperol, agua con gas y una rodaja de naranja.", "Aperol, sparkling water and an orange slice."],
  "aperol-orange": ["Aperol y zumo de naranja natural con hielo.", "Aperol and fresh orange juice with ice."],
  "campari-soda": ["Campari, soda y una rodaja de naranja.", "Campari, soda and an orange slice."],
  "campari-orange": ["Campari y zumo de naranja natural con hielo.", "Campari and fresh orange juice with ice."],
  "campari-tonic-premium": ["Campari y tónica premium con una rodaja de naranja.", "Campari and premium tonic with an orange slice."],
  "campari-spritz": ["Campari, Prosecco, soda y una rodaja de naranja.", "Campari, Prosecco, soda and an orange slice."],
  negroni: ["Campari, ginebra, vermut rosso y una piel de naranja.", "Campari, gin, rosso vermouth and an orange peel."],
  "gt-classic": ["Ginebra, tónica, especias y limón.", "Gin, tonic, spices and lemon."],
  "gt-citric": ["Ginebra, tónica, lima y limón.", "Gin, tonic, lime and lemon."],
  "gt-fruits-vermells": ["Ginebra, tónica y frutos rojos.", "Gin, tonic and red berries."],
  "gt-mediterrani": ["Ginebra, tónica, romero y naranja.", "Gin, tonic, rosemary and orange."],
  "gt-premium": ["Ginebra premium, tónica especial y especias.", "Premium gin, special tonic and spices."],
  "blonde-ale": ["Suave, fresca y equilibrada.", "Smooth, fresh and balanced."],
  ipa: ["Intensa, con amargor, cítrica y afrutada.", "Intense, bitter, citrusy and fruity."],
  "pale-ale": ["Aromática, ligera y muy refrescante.", "Aromatic, light and very refreshing."],
  negra: ["Torrefacta, con cuerpo y notas de café y chocolate.", "Roasted and full-bodied, with notes of coffee and chocolate."],
  "rossa-sense-gluten": ["Ligera, clara y apta para celíacos.", "Light, clear and suitable for coeliacs."],
  "copa-de-cava": ["Cava brut nature seleccionado.", "Selected brut nature cava."],
  "sangria-vi": ["Vino tinto, fruta fresca, hielo y un toque secreto.", "Red wine, fresh fruit, ice and a secret touch."],
  "sangria-premium": ["Con un toque especial y frutas seleccionadas.", "With a special touch and selected fruit."],
  "sangria-cava": ["Cava, fruta fresca y un toque cítrico.", "Cava, fresh fruit and a citrus touch."],
  "sangria-cava-premium": ["Con cava reserva y frutas seleccionadas.", "With reserve cava and selected fruit."],
};

/** Textos curts repetits (insígnies, notes de preu, mides i descripcions soltes), pel text en català. */
const STR: Record<string, T> = {
  Ecològic: ["Ecológico", "Organic"],
  "Consulta altres ibèrics": ["Consulta otros ibéricos", "Ask about other Iberian options"],
  "El més demanat": ["El más pedido", "Most popular"],
  "La més demanada": ["La más pedida", "Most popular"],
  "Et sorprendrà": ["Te sorprenderá", "It will surprise you"],
  Nou: ["Nuevo", "New"],
  "De temporada": ["De temporada", "Seasonal"],
  Boníssimes: ["Buenísimas", "Delicious"],
  "Les + grans": ["Las + grandes", "The biggest"],
  "La tapa més vermutera": ["La tapa más vermutera", "The ultimate vermouth tapa"],
  "De la casa": ["De la casa", "House special"],
  Petit: ["Pequeño", "Small"],
  Mitjà: ["Mediano", "Medium"],
  Gran: ["Grande", "Large"],
};

function pick(t: T | undefined, locale: Locale, fallback: string): string {
  if (!t || locale === "ca") return fallback;
  return locale === "es" ? t[0] : t[1];
}
function str(s: string | undefined, locale: Locale): string | undefined {
  return s === undefined ? s : pick(STR[s], locale, s);
}
function sizes(list: SizePrice[] | undefined, locale: Locale): SizePrice[] | undefined {
  return list?.map((z) => ({ ...z, label: str(z.label, locale) ?? z.label }));
}

function item(i: CartaItem, locale: Locale): CartaItem {
  return {
    ...i,
    name: pick(NAME[i.id], locale, i.name),
    description: i.description === undefined ? undefined : pick(DESC[i.id], locale, str(i.description, locale) ?? i.description),
    priceNote: str(i.priceNote, locale),
    badge: str(i.badge, locale),
    sizes: sizes(i.sizes, locale),
  };
}
function group(g: CartaGroup, locale: Locale): CartaGroup {
  const t = GRP[g.id];
  return {
    ...g,
    title: g.title === undefined ? undefined : pick(t?.title, locale, g.title),
    tagline: g.tagline === undefined ? undefined : pick(t?.tagline, locale, g.tagline),
    note: g.note === undefined ? undefined : pick(t?.note, locale, g.note),
    sizes: sizes(g.sizes, locale),
    items: g.items.map((i) => item(i, locale)),
  };
}
function category(c: CartaCategory, locale: Locale): CartaCategory {
  const t = CAT[c.id];
  return {
    ...c,
    name: pick(t?.name, locale, c.name),
    tagline: c.tagline === undefined ? undefined : pick(t?.tagline, locale, c.tagline),
    note: c.note === undefined ? undefined : pick(t?.note, locale, c.note),
    highlight: c.highlight && t?.highlight
      ? { title: pick(t.highlight.title, locale, c.highlight.title), text: pick(t.highlight.text, locale, c.highlight.text), price: pick(t.highlight.price, locale, c.highlight.price) }
      : c.highlight,
    groups: c.groups.map((g) => group(g, locale)),
  };
}

const FOOTNOTE: Record<Locale, string> = { ca: base.meta.footnote, es: "Precios sujetos a modificaciones.", en: "Prices subject to change." };
const cache = new Map<Locale, Carta>();

/** La carta en l'idioma demanat. Cada resultat es calcula un sol cop. */
export function getCarta(locale: Locale): Carta {
  if (locale === "ca") return base;
  const hit = cache.get(locale);
  if (hit) return hit;
  const out: Carta = { meta: { ...base.meta, footnote: FOOTNOTE[locale] }, categories: base.categories.map((c) => category(c, locale)) };
  cache.set(locale, out);
  return out;
}
