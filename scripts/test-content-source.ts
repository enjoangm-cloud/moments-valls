// Proves de l'origen de contingut amb dades FICTÍCIES i un fetch simulat (cap petició real).
import assert from "node:assert/strict";
import { getNovetats, toNovetat } from "../src/lib/content-source.ts";

const URL_OK = "https://abcdefgh.supabase.co";
const KEY = "sb_publishable_fictici";
const now = new Date("2026-12-07T12:00:00Z");
const row = (o: object = {}) => ({
  id: "n1", kind: "novetat", title: "Pivoines de temporada", body: "Text fictici.", valid_until: null,
  published_at: "2026-12-01T09:00:00Z", ...o,
});
const json = (data: unknown, status = 200) => async () => new Response(JSON.stringify(data), { status });

// 1. Sense configuració: no fa cap petició.
let called = 0;
const spy = async () => { called++; return new Response("[]"); };
assert.deepEqual(await getNovetats({ url: "", publishableKey: "", fetchImpl: spy, now }), []);
assert.equal(called, 0, "sense variables no hi ha petició");

// 2. URL sospitosa (no és *.supabase.co per https): no s'hi envia la clau.
await getNovetats({ url: "https://evil.example.com", publishableKey: KEY, fetchImpl: spy, now });
await getNovetats({ url: "http://abcdefgh.supabase.co", publishableKey: KEY, fetchImpl: spy, now });
assert.equal(called, 0, "no s'envia la clau a hosts que no són de Supabase");

// 3. Resposta correcta: valida, filtra caducades i descarta files invàlides.
const good = await getNovetats({
  url: URL_OK, publishableKey: KEY, now,
  fetchImpl: json([
    row(), row({ id: "n2", valid_until: "2026-12-01" }), row({ id: "n3", title: "" }),
    row({ id: "n4", kind: "inventat" }), null, "text", row({ id: "n5", body: "x".repeat(1001) }),
  ]),
});
assert.deepEqual(good.map((n) => n.id), ["n1"]);

// 4. La capçalera només porta la clau pública i apunta a la taula esperada.
let seen: { url: string; init: RequestInit } | undefined;
await getNovetats({ url: URL_OK, publishableKey: KEY, now, fetchImpl: async (u, init) => { seen = { url: u, init }; return new Response("[]"); } });
assert.ok(seen!.url.startsWith(`${URL_OK}/rest/v1/news?`));
assert.deepEqual(Object.keys(seen!.init.headers as object).sort(), ["Accept", "apikey"]);
assert.ok(!("Authorization" in (seen!.init.headers as object)));

// 5. Qualsevol error torna al contingut estàtic, sense llançar mai.
for (const bad of [json({ error: "x" }, 500), json("no és una llista"), async () => { throw new Error("xarxa caiguda"); },
                   async () => new Response("{trencat", { status: 200 })]) {
  assert.deepEqual(await getNovetats({ url: URL_OK, publishableKey: KEY, fetchImpl: bad, now }), []);
}

// 6. toNovetat no deixa passar HTML com a estructura (és text; React l'escapa) i exigeix tipus.
assert.equal(toNovetat({ ...row(), published_at: "no-data" }), null);
assert.equal(toNovetat(undefined), null);
assert.equal(toNovetat(row({ title: "<img src=x onerror=alert(1)>" }))?.title, "<img src=x onerror=alert(1)>");

console.log("content-source: tot correcte");
