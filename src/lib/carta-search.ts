import type { CartaCategory, CartaGroup, CartaItem } from "../data/carta";

/**
 * Cercador de la carta (pur, sense dependències).
 *
 * - Insensible a majúscules, accents i signes («entrepà» = «entrepa», «col·legi» = «collegi»).
 * - Ignora paraules buides («de», «del», «amb», «i»…): «entrepà de pernil» = «entrepà pernil».
 * - Cada paraula pot coincidir amb el plat, la descripció, l'etiqueta, el títol del grup
 *   (Freds, Calents…) o el nom de la categoria (Entrepans…). Totes les paraules s'han de complir.
 * - Singular/plural i paraules començades («entrepa» troba «entrepans»; «pernils» troba «pernil»).
 * - Paraules en castellà d'ús comú («jamón», «bocadillo», «queso»…) es llegeixen en català.
 * - Si no hi ha coincidència exacta (o n'hi ha pocs), també es proposen plats semblants.
 * - Errades d'escriptura: si una paraula no existeix enlloc de la carta, es corregeix cap a la
 *   paraula més pròxima de la carta («permil» → «pernil») i la interfície ho explica.
 */

export interface SearchResult {
  /** Resultats que compleixen totes les paraules de la cerca. */
  categories: CartaCategory[];
  /**
   * Resultats «semblants»: plats que compleixen una part de la cerca (p. ex. «entrepà de rap» no existeix,
   * però «pernil» sí que hi surt). Només hi són quan els exactes són pocs; són com a molt SIMILAR_MAX plats.
   */
  similar: CartaCategory[];
  /** Fragments normalitzats a ressaltar dins del text. */
  terms: string[];
  /** Paraules que s'han corregit per una errada d'escriptura. */
  corrections: { from: string; to: string }[];
}

const STOP = new Set([
  "de", "del", "d", "el", "la", "l", "les", "els", "lo", "los", "las", "un", "una", "uns", "unes",
  "amb", "i", "y", "a", "al", "als", "per", "en", "con", "para", "que", "hi", "ha", "vull", "vols",
  "of", "the", "with", "and", "in", "on", "for", "to",
]);

/** Paraules castellanes (o variants) → paraula de la carta. Només es toca la paraula de la cerca. */
const SYNONYMS: Record<string, string> = {
  jamon: "pernil", bocadillo: "entrepa", bocadillos: "entrepa", bocata: "entrepa", bocatas: "entrepa", sandwich: "entrepa", sandvitx: "entrepa",
  queso: "formatge", quesos: "formatge", cerveza: "cervesa", cervezas: "cervesa", patatas: "patates", tortilla: "truita",
  agua: "aigua", zumo: "suc", calamares: "calamars", pulpo: "pop", anchoas: "anxoves", aceitunas: "olives", huevos: "ous",
  ensalada: "amanida", ensaladas: "amanida", croquetas: "croquetes", bebida: "beguda", leche: "llet", atun: "tonyina",
  pollo: "pollastre", cerdo: "porc", chocolate: "xocolata", calientes: "calents", caliente: "calents", frios: "freds", frio: "freds",
  dulce: "dolc", sangria: "sangria", gintonic: "gin",
};
/** Sinònims per a la carta en castellà i anglès: els que s'hi diuen d'una altra manera. */
const SYNONYMS_ES: Record<string, string> = { bocata: "bocadillo", bocatas: "bocadillo", bocadillos: "bocadillo", sandwich: "bocadillo", sandwiches: "bocadillo" };
const SYNONYMS_EN: Record<string, string> = { bocadillo: "sandwich", bocadillos: "sandwich", bocata: "sandwich", sandwiches: "sandwich", jamon: "ham", queso: "cheese", cerveza: "beer", cervesa: "beer", pernil: "ham", formatge: "cheese", entrepa: "sandwich", entrepans: "sandwich" };
const SYNONYM_TABLE: Record<"ca" | "es" | "en", Record<string, string>> = { ca: SYNONYMS, es: SYNONYMS_ES, en: SYNONYMS_EN };

export const SIMILAR_MAX = 6;

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[·.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const tokens = (s: string) => norm(s).split(" ").filter(Boolean);

/** Distància d'edició amb transposicions (Damerau–Levenshtein restringida). */
export function distance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array<number>(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[m][n];
}

const tolerance = (len: number) => (len < 4 ? 0 : len < 8 ? 1 : 2);

/** Coincidència «exacta»: igual, començada, plural/singular o fragment (≥3 lletres). */
function plainMatch(q: string, w: string): "text" | "word" | null {
  if (w === q || w.startsWith(q)) return "text";
  if (q.length >= 3 && w.includes(q)) return "text";
  if (w.length >= 4 && q.startsWith(w)) return "word";
  return null;
}

interface Index {
  vocab: string[];
}
const indexCache = new WeakMap<CartaCategory[], Index>();

function vocabOf(categories: CartaCategory[]): string[] {
  let idx = indexCache.get(categories);
  if (!idx) {
    const set = new Set<string>();
    for (const c of categories) {
      tokens(c.name).forEach((t) => set.add(t));
      for (const g of c.groups) {
        tokens(g.title ?? "").forEach((t) => set.add(t));
        for (const i of g.items) tokens([i.name, i.description ?? "", i.badge ?? ""].join(" ")).forEach((t) => set.add(t));
      }
    }
    idx = { vocab: [...set].filter((w) => !STOP.has(w)) };
    indexCache.set(categories, idx);
  }
  return idx.vocab;
}

interface Resolved {
  /** Paraules de la carta amb què pot coincidir aquesta paraula. */
  match: (w: string) => boolean;
  hl: string[];
  correctedTo?: string;
}

function resolve(q: string, vocab: string[]): Resolved {
  const plain = vocab.filter((w) => plainMatch(q, w));
  if (plain.length) {
    const reverse = plain.filter((w) => plainMatch(q, w) === "word");
    return { match: (w) => plainMatch(q, w) !== null, hl: [q, ...reverse] };
  }
  const tol = tolerance(q.length);
  if (tol) {
    let best = Infinity;
    let near: string[] = [];
    for (const w of vocab) {
      const dist = Math.min(Math.abs(w.length - q.length) <= tol ? distance(q, w) : Infinity, w.length > q.length ? distance(q, w.slice(0, q.length)) : Infinity);
      if (dist > tol) continue;
      if (dist < best) {
        best = dist;
        near = [w];
      } else if (dist === best) near.push(w);
    }
    if (near.length) {
      const set = new Set(near);
      return { match: (w) => set.has(w), hl: near, correctedTo: near[0] };
    }
  }
  return { match: () => false, hl: [q] };
}

interface Hit {
  item: CartaItem;
  group: CartaGroup;
  category: CartaCategory;
  /** Paraules de la cerca trobades al propi plat (nom, descripció, etiqueta). */
  own: number;
  /** Paraules trobades només al context (categoria o títol del grup). */
  ctx: number;
}

/** Agrupa plats (en l'ordre de la carta) en categories i grups, com la resta de la carta. */
function regroup(hits: Hit[], categories: CartaCategory[]): CartaCategory[] {
  const keep = new Set(hits.map((h) => h.item));
  return categories
    .map((c) => ({ ...c, groups: c.groups.map((g) => ({ ...g, items: g.items.filter((i) => keep.has(i)) })).filter((g) => g.items.length) }))
    .filter((c) => c.groups.length);
}

export function searchCarta(categories: CartaCategory[], query: string, locale: "ca" | "es" | "en" = "ca"): SearchResult {
  const table = SYNONYM_TABLE[locale];
  const canon = (w: string) => table[w] ?? w;
  const all = tokens(query);
  const qs = all.filter((t) => !STOP.has(t)).map(canon);
  const words = qs.length ? qs : all;
  if (!words.length) return { categories, similar: [], terms: [], corrections: [] };

  const vocab = vocabOf(categories);
  const resolved = words.map((q) => ({ q, r: resolve(q, vocab) }));

  const exact: Hit[] = [];
  const partial: Hit[] = [];
  for (const category of categories) {
    const catWords = tokens(category.name);
    for (const g of category.groups) {
      const ctxWords = [...catWords, ...tokens(g.title ?? "")];
      for (const item of g.items) {
        const own = tokens([item.name, item.description ?? "", item.badge ?? ""].join(" "));
        let ownHits = 0;
        let ctxHits = 0;
        for (const { r } of resolved) {
          if (own.some(r.match)) ownHits++;
          else if (ctxWords.some(r.match)) ctxHits++;
        }
        const hit: Hit = { item, group: g, category, own: ownHits, ctx: ctxHits };
        if (ownHits + ctxHits === resolved.length) exact.push(hit);
        else if (ownHits + ctxHits > 0) partial.push(hit);
      }
    }
  }

  // Semblants: només si els exactes són pocs. Primer els que coincideixen amb el propi plat; si no n'hi ha,
  // els de la categoria que ha coincidit pel nom («entrepà de rap» → alguns entrepans).
  let similar: Hit[] = [];
  if (exact.length < 4) {
    const byScore = (h: Hit) => h.own + h.ctx * 0.5;
    similar = partial.filter((h) => h.own > 0).sort((a, b) => byScore(b) - byScore(a));
    if (!similar.length && !exact.length) similar = partial.filter((h) => h.ctx > 0);
    similar = similar.slice(0, SIMILAR_MAX);
  }

  const corrections = resolved.filter(({ r }) => r.correctedTo).map(({ q, r }) => ({ from: q, to: r.correctedTo as string }));
  const terms = [...new Set(resolved.flatMap(({ r }) => r.hl))];
  return { categories: regroup(exact, categories), similar: regroup(similar, categories), terms, corrections };
}
