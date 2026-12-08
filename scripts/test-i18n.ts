// Proves de les versions en català, castellà i anglès: mateixes claus, rutes, carta, catàleg i fotos traduïts, cercador per idioma.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { localePath, stripLocale, languageAlternates, isLocale } from "../src/lib/i18n.ts";
import { ca } from "../src/content/ca.ts";
import { es } from "../src/content/es.ts";
import { en } from "../src/content/en.ts";
import { carta } from "../src/data/carta.ts";
import { getCarta } from "../src/data/carta.i18n.ts";
import { photoText } from "../src/data/photos.i18n.ts";
import { searchCarta } from "../src/lib/carta-search.ts";

// ---- rutes
assert.equal(localePath("ca", "/carta"), "/carta");
assert.equal(localePath("es", "/"), "/es");
assert.equal(localePath("en", "/carta"), "/en/carta");
assert.equal(localePath("es", "/#contacte"), "/es#contacte");
assert.equal(localePath("en", "https://wa.me/34"), "https://wa.me/34");
assert.equal(stripLocale("/es/carta"), "/carta");
assert.equal(stripLocale("/en"), "/");
assert.equal(stripLocale("/carta"), "/carta");
assert.deepEqual(languageAlternates("/carta"), { ca: "/carta", es: "/es/carta", en: "/en/carta", "x-default": "/carta" });
assert.ok(isLocale("es") && !isLocale("fr") && !isLocale(undefined));

// ---- diccionaris: mateixa forma (claus i tipus) en els tres idiomes
function shape(v: unknown, path = ""): string[] {
  if (Array.isArray(v)) return [`${path}[] len=${v.length}`, ...v.flatMap((x, i) => shape(x, `${path}[${i}]`))];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`));
  return [`${path}:${typeof v}`];
}
const base = shape(ca);
for (const [name, d] of [["es", es], ["en", en]] as const) {
  const s = shape(d);
  const missing = base.filter((x) => !s.includes(x));
  const extra = s.filter((x) => !base.includes(x));
  assert.deepEqual({ missing, extra }, { missing: [], extra: [] }, `diccionari ${name}`);
}
// cap text en blanc, i les traduccions no són còpies del català (excepte noms propis/números/telèfons)
function strings(v: unknown, path = ""): [string, string][] {
  if (typeof v === "string") return [[path, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, `${path}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => strings(x, `${path}.${k}`));
  return [];
}
const caS = new Map(strings(ca));
for (const [name, d] of [["es", es], ["en", en]] as const) {
  const same: string[] = [];
  for (const [p, s] of strings(d)) {
    assert.ok(s.trim().length > 0, `${name}${p} és buit`);
    if (caS.get(p) === s && !p.endsWith(".href") && /[a-zàèéíòóúç]{4,}/i.test(s)) same.push(p);
  }
  // castellà i català comparteixen paraules (Carta, Menú, Cookies…); en anglès gairebé cap text pot ser igual
  assert.ok(same.length <= (name === "es" ? 12 : 3), `${name}: massa textos idèntics al català (${same.length}): ${same.join(", ")}`);
}
assert.ok(es.cataleg.title === "Catálogo" && en.cataleg.title === "Catalogue" && ca.cataleg.title === "Catàleg");

// ---- carta: cada plat té traducció i l'estructura (ids, preus) no canvia
const ids = (c: typeof carta) => c.categories.flatMap((x) => x.groups.flatMap((g) => g.items.map((i) => `${i.id}:${i.price ?? ""}:${(i.sizes ?? []).map((z) => z.amount).join("/")}`)));
const caIds = ids(carta);
for (const l of ["es", "en"] as const) {
  const t = getCarta(l);
  assert.deepEqual(ids(t), caIds, `${l}: ids i preus iguals que el català`);
  assert.deepEqual(t.categories.map((c) => c.id), carta.categories.map((c) => c.id));
  // Noms que s'escriuen igual en tots els idiomes (noms propis, préstecs, marques). Qualsevol altre plat nou ha d'estar traduït.
  const SAME_OK = new Set(["cappuccino", "moka-latte", "caramel-latte", "croissant", "croissant-mini", "melindros", "xai-latte", "suis", "volca", "correfoc", "volcanot", "amanida-moments", "amanida-hummus", "amanida-catalana", "volca-complement", "callos", "fred-vegetal", "combinat-baldana", "vermut-premium", "vermut-reserva", "aperol-spritz", "aperol-spritz-rosato", "aperol-seltz", "aperol-orange", "campari-soda", "campari-orange", "campari-spritz", "negroni", "gt-premium", "blonde-ale", "ipa", "pale-ale", "negra", "copa-de-cava"]);
  const loose: string[] = [];
  carta.categories.forEach((c, ci) => c.groups.forEach((g, gi) => g.items.forEach((i, ii) => {
    const x = t.categories[ci].groups[gi].items[ii];
    if (x.name === i.name && !SAME_OK.has(i.id)) loose.push(`${i.id} (nom)`);
    if (i.description && x.description === i.description && i.id !== "burrata") loose.push(`${i.id} (descripció)`);
  })));
  assert.deepEqual(loose, [], `${l}: plats sense traduir`);
  for (const c of t.categories) for (const g of c.groups) for (const i of g.items) assert.ok(i.name.trim(), `${l} ${i.id} sense nom`);
}
const es1 = getCarta("es"), en1 = getCarta("en");
assert.equal(getCarta("es"), es1, "la carta traduïda es calcula un sol cop");
const allNames = (c: typeof carta) => c.categories.flatMap((x) => x.groups.flatMap((g) => g.items.map((i) => i.name)));
assert.ok(allNames(es1).includes("Jamón ibérico") && allNames(en1).includes("Iberian ham") && allNames(carta).includes("Pernil ibèric"));

// ---- cercador per idioma
const hits = (c: typeof carta, q: string, l: "ca" | "es" | "en") => searchCarta(c.categories, q, l).categories.flatMap((x) => x.groups.flatMap((g) => g.items.map((i) => i.name)));
assert.ok(hits(es1, "bocadillo de jamon", "es").includes("Jamón ibérico"), "es: bocadillo de jamón");
assert.ok(hits(es1, "JAMÓN", "es").length >= 2, "es: jamón (accents)");
assert.ok(hits(en1, "ham sandwich", "en").includes("Iberian ham"), "en: ham sandwich");
assert.ok(hits(en1, "cheese", "en").length >= 1, "en: cheese");
assert.ok(hits(carta, "bocadillo de jamón", "ca").includes("Pernil ibèric"), "ca: sinònims castellans encara funcionen");

// ---- catàleg i fotos: cada entrada té text en tots els idiomes (comprovació sobre el codi font, sense carregar els JSON d'imatges)
const catSrc = readFileSync(new URL("../src/data/cataleg.ts", import.meta.url), "utf8");
const catI18n = readFileSync(new URL("../src/data/cataleg.i18n.ts", import.meta.url), "utf8");
const productIds = [...catSrc.matchAll(/^\s+id: "([\w-]+)",/gm)].map((m) => m[1]);
assert.ok(productIds.length >= 8, "ids del catàleg");
for (const id of productIds) assert.ok(catI18n.split(`"${id}": {`).length === 3 || catI18n.split(`${id}: {`).length === 3, `catàleg: ${id} sense traducció a es i en`);

const photoSrc = readFileSync(new URL("../src/data/photos.ts", import.meta.url), "utf8");
const slugsWithAlt = [...photoSrc.matchAll(/^\s+(?:"([\w-]+)"|(\w+)): \{\s*\n\s*alt:/gm)].map((m) => m[1] ?? m[2]);
assert.ok(slugsWithAlt.length >= 20, "fotos amb alt");
for (const l of ["es", "en"] as const) {
  assert.deepEqual(Object.keys(photoText[l]).sort(), slugsWithAlt.sort(), `fotos ${l}`);
  for (const [k, v] of Object.entries(photoText[l])) assert.ok(v.alt.length > 20 && v.caption.length > 2, `${l} ${k}`);
}
console.log("test-i18n: tot correcte");
