// Proves del cercador de la carta. Execució: node --experimental-strip-types scripts/test-carta-search.ts
import assert from "node:assert/strict";
import { searchCarta, distance, norm } from "../src/lib/carta-search.ts";
import { carta } from "../src/data/carta.ts";

const names = (q: string) => searchCarta(carta.categories, q).categories.flatMap((c) => c.groups.flatMap((g) => g.items.map((i) => i.name)));
const cats = (q: string) => searchCarta(carta.categories, q).categories.map((c) => c.name);

// utilitats
assert.equal(distance("permil", "pernil"), 1);
assert.equal(distance("pernli", "pernil"), 1); // transposició
assert.equal(norm("Col·lecció d'Entrepà"), "colleccio d entrepa");

// el cas real: l'entrepà de pernil ha d'aparèixer, amb o sense errada
for (const q of ["entrepà de pernil", "entrepa de pernil", "entrepà de permil", "ENTREPA PERNIL", "pernil entrepans"]) {
  const r = names(q);
  assert.ok(r.includes("Pernil país") && r.includes("Pernil ibèric"), `${q} → ${r.join(" | ")}`);
  assert.deepEqual(cats(q), ["Entrepans"], q);
}
assert.deepEqual(searchCarta(carta.categories, "entrepà de permil").corrections, [{ from: "permil", to: "pernil" }]);
assert.deepEqual(searchCarta(carta.categories, "entrepà de pernil").corrections, []);

// singular/plural i categories senceres
assert.ok(cats("entrepans").includes("Entrepans"));
assert.ok(names("pernils").some((n) => n.includes("pernil")));
assert.ok(names("calents").length > 0);
// pernil a tota la carta (entrepans + taula)
assert.ok(cats("pernil").length >= 2);

// la resta de cerques típiques continuen funcionant
for (const q of ["vermut", "patates", "cafè", "cafe", "pota de pop", "bikini", "cava"]) assert.ok(names(q).length > 0, q);
// accents i paraules buides sense efecte
assert.deepEqual(names("cafe"), names("cafè"));
assert.deepEqual(names("pernil dolç i formatge"), names("pernil dolc formatge"));
// sense resultats absurds
assert.equal(names("zzzzqqq").length, 0);
assert.equal(searchCarta(carta.categories, "   ").categories.length, carta.categories.length);
// una errada no ha de portar a coincidències aleatòries: paraula llarga sense res a prop
assert.equal(names("hamburguesa").length, 0);
console.log("carta-search: tot correcte");
