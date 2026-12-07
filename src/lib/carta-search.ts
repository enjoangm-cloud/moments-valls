import type { CartaCategory } from "../data/carta";

/**
 * Cercador de la carta (pur, sense dependències).
 *
 * - Insensible a majúscules, accents i signes («entrepà» = «entrepa», «col·legi» = «collegi»).
 * - Ignora paraules buides («de», «del», «amb», «i»…): «entrepà de pernil» = «entrepà pernil».
 * - Cada paraula pot coincidir amb el plat, la descripció, l'etiqueta, el títol del grup
 *   (Freds, Calents…) o el nom de la categoria (Entrepans…). Totes les paraules s'han de complir.
 * - Singular/plural i paraules començades («entrepa» troba «entrepans»; «pernils» troba «pernil»).
 * - Errades d'escriptura: si una paraula no existeix enlloc de la carta, es corregeix cap a la
 *   paraula més pròxima de la carta («permil» → «pernil») i la interfície ho explica.
 */

export interface SearchResult {
  categories: CartaCategory[];
  /** Fragments normalitzats a ressaltar dins del text. */
  terms: string[];
  /** Paraules que s'han corregit per una errada d'escriptura. */
  corrections: { from: string; to: string }[];
}

const STOP = new Set([
  "de", "del", "d", "el", "la", "l", "les", "els", "lo", "los", "las", "un", "una", "uns", "unes",
  "amb", "i", "y", "a", "al", "als", "per", "en", "con", "para", "que", "hi", "ha", "vull", "vols",
]);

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

interface Doc {
  words: string[];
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

export function searchCarta(categories: CartaCategory[], query: string): SearchResult {
  const all = tokens(query);
  const qs = all.filter((t) => !STOP.has(t));
  const words = qs.length ? qs : all;
  if (!words.length) return { categories, terms: [], corrections: [] };

  const vocab = vocabOf(categories);
  const resolved = words.map((q) => ({ q, r: resolve(q, vocab) }));

  const out: CartaCategory[] = [];
  for (const category of categories) {
    const catWords = tokens(category.name);
    const groups = category.groups
      .map((g) => {
        const gWords = tokens(g.title ?? "");
        const items = g.items.filter((i) => {
          const doc: Doc = { words: [...catWords, ...gWords, ...tokens([i.name, i.description ?? "", i.badge ?? ""].join(" "))] };
          return resolved.every(({ r }) => doc.words.some(r.match));
        });
        return { ...g, items };
      })
      .filter((g) => g.items.length > 0);
    if (groups.length) out.push({ ...category, groups });
  }

  const corrections = resolved.filter(({ r }) => r.correctedTo).map(({ q, r }) => ({ from: q, to: r.correctedTo as string }));
  const terms = [...new Set(resolved.flatMap(({ r }) => r.hl))];
  return { categories: out, terms, corrections };
}
