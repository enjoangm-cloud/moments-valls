/**
 * Origen del contingut dinàmic (novetats). Regla d'or: la web pública NO depèn de la base de dades.
 *
 *  - Sense variables de Supabase, o si Supabase no respon (projecte en pausa, xarxa, error), es fa servir
 *    el contingut estàtic de `src/data/novetats.ts`. La pàgina mai no falla ni queda buida per això.
 *  - Amb Supabase, es llegeix per l'API REST (PostgREST) amb la clau PÚBLICA (publishable) i només el que
 *    les polítiques RLS deixen veure al visitant (publicat i vigent). No hi ha cap clau secreta aquí.
 *  - Cache i revalidació de Next (`revalidate`): la pàgina continua sent estàtica i es refresca sola.
 *  - Res del que torna la base de dades es pinta com a HTML: es valida i es mostra com a text.
 */
import { activeNovetats, type Novetat } from "../data/novetats.ts";

const REVALIDATE_SECONDS = 300;
const TIMEOUT_MS = 3000;
const KINDS = new Set(["novetat", "promocio", "flor-del-moment"]);

type FetchLike = (url: string, init: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

interface Options {
  url?: string;
  publishableKey?: string;
  fetchImpl?: FetchLike;
  now?: Date;
}

const isStr = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;
const isDate = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Converteix una fila de la base de dades en una Novetat, o null si no és vàlida. */
export function toNovetat(row: unknown): Novetat | null {
  if (typeof row !== "object" || row === null) return null;
  const r = row as Record<string, unknown>;
  if (!isStr(r.id, 64) || !isStr(r.title, 120) || !isStr(r.body, 1000)) return null;
  if (typeof r.kind !== "string" || !KINDS.has(r.kind)) return null;
  if (!isDate(r.published_at)) return null;
  if (r.valid_until != null && !isDate(r.valid_until)) return null;
  return {
    id: r.id,
    kind: r.kind as Novetat["kind"],
    title: r.title,
    body: r.body,
    publishedAt: r.published_at,
    ...(r.valid_until ? { validUntil: r.valid_until as string } : {}),
  };
}

/** Novetats publicades: de Supabase si és possible; si no, les estàtiques. Mai llança errors. */
export async function getNovetats(opts: Options = {}): Promise<Novetat[]> {
  const url = opts.url ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = opts.publishableKey ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const now = opts.now ?? new Date();
  const fallback = () => activeNovetats(now);
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) return fallback();

  const doFetch: FetchLike = opts.fetchImpl ?? ((u, init) => fetch(u, init));
  try {
    const query = "select=id,kind,title,body,valid_until,published_at&order=published_at.desc&limit=20";
    const res = await doFetch(`${url}/rest/v1/news?${query}`, {
      headers: { apikey: key, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return fallback();
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return fallback();
    return data
      .map(toNovetat)
      .filter((n): n is Novetat => n !== null)
      .filter((n) => !n.validUntil || new Date(n.validUntil) >= now);
  } catch {
    return fallback();
  }
}
