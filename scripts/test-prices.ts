// Proves: preus de demostració ocults en producció, preus confirmats sempre visibles, sense preu = null.
import assert from "node:assert/strict";
import { PRODUCT_PRICES, NO_PRICE, type ProductPrice } from "../src/data/prices.ts";
import { visiblePrice } from "../src/lib/prices.ts";

const demo: ProductPrice = { status: "demo", cents: 2990, from: true };
const confirmed: ProductPrice = { status: "confirmed", cents: 2990, from: true };

assert.deepEqual(visiblePrice(demo, false), { amount: "29,90 €", from: true, isDemo: true });
assert.equal(visiblePrice(demo, true), null, "un preu de demostració no es pot mostrar a producció");
assert.deepEqual(visiblePrice(confirmed, true), { amount: "29,90 €", from: true, isDemo: false });
assert.equal(visiblePrice(NO_PRICE, false), null);
assert.equal(visiblePrice({ status: "demo", cents: null, from: false }, false), null);

const expected: Record<string, number> = { "roses-vermelles": 2990, "lliris-blancs": 3290, tulipes: 2490, "flors-de-temporada": 2290, peonies: 3990, "detall-floral": 1990, "plantes-interior": 1690, orquidies: 2790 };
for (const [id, cents] of Object.entries(expected)) assert.equal(PRODUCT_PRICES[id]?.cents, cents, id);
for (const [id, p] of Object.entries(PRODUCT_PRICES)) assert.ok(p.status !== "confirmed", `${id}: cap preu de demostració pot estar marcat com a confirmat sense autorització`);
console.log("test-prices: ok");
