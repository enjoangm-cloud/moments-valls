/**
 * Tipus de la base de dades (només lectura pública), escrits a mà a partir de supabase/migrations.
 * Quan el projecte de Supabase existeixi, regenera'ls amb `npm run db:types` (CLI de Supabase)
 * i substitueix aquest fitxer: la forma és la mateixa.
 */
export type PublishStatus = "draft" | "published" | "archived";
export type NewsKind = "novetat" | "promocio" | "flor-del-moment";

/** Columnes que el visitant (rol anon) pot llegir de public.news. */
export interface NewsPublicRow {
  id: string;
  kind: NewsKind;
  title: string;
  body: string;
  media_asset_id: string | null;
  valid_until: string | null; // date (YYYY-MM-DD)
  published_at: string; // timestamptz
}

/** Columnes públiques de public.floral_products. */
export interface FloralProductPublicRow {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  price_cents: number | null; // null = "consulta'ns"; mai un preu inventat
  media_asset_id: string | null;
  status: "published";
  sort_order: number;
  published_at: string;
}

/** Columnes públiques de public.media_assets (només fotos aprovades i públiques). */
export interface MediaAssetPublicRow {
  id: string;
  bucket: "public-media";
  path: string;
  alt_text: string | null;
  mime_type: "image/jpeg" | "image/png" | "image/webp" | "image/avif";
  width: number | null;
  height: number | null;
}
