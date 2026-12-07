-- RLS, permisos i Storage. Denegació per defecte: res no és accessible si no hi ha un permís i una política que ho permeti.

-- ---------------------------------------------------------------------------------------------
-- 1. RLS a totes les taules exposades
-- ---------------------------------------------------------------------------------------------
alter table public.profiles        enable row level security;
alter table public.media_assets    enable row level security;
alter table public.categories      enable row level security;
alter table public.floral_products enable row level security;
alter table public.promotions      enable row level security;
alter table public.news            enable row level security;

-- ---------------------------------------------------------------------------------------------
-- 2. Permisos (grants): partim de zero i només tornem el que cal a cada rol.
--    Una política sense grant no serveix de res, i un grant sense política no deixa passar cap fila.
-- ---------------------------------------------------------------------------------------------
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables    from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;

-- Visitants: només columnes de contingut (sense created_by / uploaded_by).
grant select (id, slug, name, sort_order)                                                         on public.categories      to anon;
grant select (id, category_id, slug, name, description, price_cents, media_asset_id, status, sort_order, published_at)
                                                                                                  on public.floral_products to anon;
grant select (id, title, body, product_id, media_asset_id, starts_on, ends_on, published_at)      on public.promotions      to anon;
grant select (id, kind, title, body, media_asset_id, valid_until, published_at)                   on public.news            to anon;
grant select (id, bucket, path, alt_text, mime_type, width, height)                               on public.media_assets    to anon;

-- Usuaris amb sessió: les polítiques decideixen qui és administrador.
grant select                         on public.categories, public.floral_products, public.promotions,
                                        public.news, public.media_assets, public.profiles to authenticated;
grant insert, update, delete         on public.categories, public.floral_products, public.promotions,
                                        public.news, public.media_assets to authenticated;
-- Del perfil, l'usuari només pot canviar el seu nom; mai el rol.
grant update (display_name)          on public.profiles to authenticated;

-- ---------------------------------------------------------------------------------------------
-- 3. Polítiques
-- ---------------------------------------------------------------------------------------------

-- profiles ----------------------------------------------------------------------------------
create policy "profiles: cadascú veu el seu" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: administradors veuen tots" on public.profiles
  for select to authenticated using ((select private.is_admin()));
create policy "profiles: cadascú edita el seu nom" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
-- Sense política d'insert ni de delete: els perfils els crea el trigger i s'esborren amb l'usuari.

-- categories --------------------------------------------------------------------------------
create policy "categories: lectura pública" on public.categories
  for select to anon, authenticated using (true);
create policy "categories: admin insereix" on public.categories
  for insert to authenticated with check ((select private.is_admin()));
create policy "categories: admin edita" on public.categories
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "categories: admin esborra" on public.categories
  for delete to authenticated using ((select private.is_admin()));

-- floral_products ---------------------------------------------------------------------------
create policy "productes: el públic només veu els publicats" on public.floral_products
  for select to anon, authenticated using (status = 'published');
create policy "productes: admin ho veu tot" on public.floral_products
  for select to authenticated using ((select private.is_admin()));
create policy "productes: admin insereix" on public.floral_products
  for insert to authenticated with check ((select private.is_admin()));
create policy "productes: admin edita" on public.floral_products
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "productes: admin esborra" on public.floral_products
  for delete to authenticated using ((select private.is_admin()));

-- promotions --------------------------------------------------------------------------------
create policy "promocions: el públic només veu les publicades i vigents" on public.promotions
  for select to anon, authenticated using (
    status = 'published'
    and (starts_on is null or starts_on <= current_date)
    and (ends_on   is null or ends_on   >= current_date)
  );
create policy "promocions: admin ho veu tot" on public.promotions
  for select to authenticated using ((select private.is_admin()));
create policy "promocions: admin insereix" on public.promotions
  for insert to authenticated with check ((select private.is_admin()));
create policy "promocions: admin edita" on public.promotions
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "promocions: admin esborra" on public.promotions
  for delete to authenticated using ((select private.is_admin()));

-- news --------------------------------------------------------------------------------------
create policy "novetats: el públic només veu les publicades i vigents" on public.news
  for select to anon, authenticated using (
    status = 'published' and (valid_until is null or valid_until >= current_date)
  );
create policy "novetats: admin ho veu tot" on public.news
  for select to authenticated using ((select private.is_admin()));
create policy "novetats: admin insereix" on public.news
  for insert to authenticated with check ((select private.is_admin()));
create policy "novetats: admin edita" on public.news
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "novetats: admin esborra" on public.news
  for delete to authenticated using ((select private.is_admin()));

-- media_assets ------------------------------------------------------------------------------
create policy "fotos: el públic només veu les aprovades i públiques" on public.media_assets
  for select to anon, authenticated using (visibility = 'public' and status = 'approved');
create policy "fotos: admin ho veu tot" on public.media_assets
  for select to authenticated using ((select private.is_admin()));
create policy "fotos: admin insereix" on public.media_assets
  for insert to authenticated with check ((select private.is_admin()));
create policy "fotos: admin edita" on public.media_assets
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "fotos: admin esborra" on public.media_assets
  for delete to authenticated using ((select private.is_admin()));

-- ---------------------------------------------------------------------------------------------
-- 4. Storage
--    public-media    : bucket públic (es serveix per URL, sense llistat). Només fotos aprovades.
--    private-uploads : bucket privat. Pujades pendents d'aprovació; només administradors.
--    Cap SVG ni format amb contingut actiu: només JPEG, PNG, WebP i AVIF.
--    El tipus REAL del fitxer, la mida i el nom es tornen a validar al servidor quan existeixi la pujada.
-- ---------------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media',    'public-media',    true,  5242880,  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('private-uploads', 'private-uploads', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Sense política de select per a anon: el llistat del bucket públic no és accessible (només les URL concretes).
create policy "storage: admin llegeix" on storage.objects
  for select to authenticated
  using (bucket_id in ('public-media', 'private-uploads') and (select private.is_admin()));

-- Noms segurs: minúscules, xifres i - _ . /, sense "..", màxim 200, amb extensió d'imatge.
create policy "storage: admin puja" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('public-media', 'private-uploads')
    and (select private.is_admin())
    and name ~ '^[a-z0-9][a-z0-9/_.-]{0,190}\.(jpe?g|png|webp|avif)$'
    and name !~ '\.\.'
  );

create policy "storage: admin edita" on storage.objects
  for update to authenticated
  using (bucket_id in ('public-media', 'private-uploads') and (select private.is_admin()))
  with check (
    bucket_id in ('public-media', 'private-uploads')
    and (select private.is_admin())
    and name ~ '^[a-z0-9][a-z0-9/_.-]{0,190}\.(jpe?g|png|webp|avif)$'
    and name !~ '\.\.'
  );

create policy "storage: admin esborra" on storage.objects
  for delete to authenticated
  using (bucket_id in ('public-media', 'private-uploads') and (select private.is_admin()));
