-- Moments Floristeria Cafeteria: esquema inicial.
-- Principis: RLS a totes les taules exposades, denegació per defecte, només lectura pública
-- del contingut publicat, escriptura només per a administradors, cap privilegi modificable per l'usuari.
-- Taules futures (social_posts, ai_generation_jobs, ai_usage): documentades a docs/SUPABASE.md, NO creades.

-- ---------------------------------------------------------------------------------------------
-- Esquema privat: no s'exposa a l'API de dades (no l'afegeixis a "Exposed schemas").
-- ---------------------------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- profiles: una fila per usuari d'Auth. El rol NO el pot canviar l'usuari.
-- ---------------------------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  role         text not null default 'member' check (role in ('member', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();

-- Funció que decideix si l'usuari actual és administrador. Security definer perquè les polítiques
-- puguin llegir profiles sense recursió; a l'esquema privat i amb search_path buit.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Crea el perfil quan es crea l'usuari. SEMPRE com a 'member': ningú no neix administrador.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- Defensa en profunditat: encara que una política o un grant fallés, només el servidor
-- (rol de servei o propietari de la base de dades) pot canviar un rol.
create or replace function private.protect_profile_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    raise exception 'El rol només es pot canviar des del servidor' using errcode = '42501';
  end if;
  if new.id is distinct from old.id then
    raise exception 'L''identificador del perfil no es pot canviar' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function private.protect_profile_role();

-- ---------------------------------------------------------------------------------------------
-- media_assets: metadades de les fotografies. El fitxer és a Storage.
-- ---------------------------------------------------------------------------------------------
create table public.media_assets (
  id          uuid primary key default gen_random_uuid(),
  bucket      text not null check (bucket in ('public-media', 'private-uploads')),
  path        text not null check (char_length(path) between 1 and 200 and path !~ '(^/|\.\.|//)'),
  alt_text    text check (alt_text is null or char_length(alt_text) <= 300),
  mime_type   text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes  integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  width       integer check (width is null or width > 0),
  height      integer check (height is null or height > 0),
  -- 'public' + 'approved' = visible per a tothom; la resta només per als administradors.
  visibility  text not null default 'private' check (visibility in ('public', 'private')),
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (bucket, path),
  -- coherència: només el que és aprovat pot ser públic, i viu al bucket públic
  check (visibility = 'private' or (status = 'approved' and bucket = 'public-media'))
);
create trigger media_assets_updated_at before update on public.media_assets
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------------------------
-- categories i floral_products
-- ---------------------------------------------------------------------------------------------
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name       text not null check (char_length(name) between 1 and 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger categories_updated_at before update on public.categories
  for each row execute function private.set_updated_at();

create table public.floral_products (
  id             uuid primary key default gen_random_uuid(),
  category_id    uuid references public.categories (id) on delete set null,
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name           text not null check (char_length(name) between 1 and 120),
  description    text check (description is null or char_length(description) <= 1000),
  -- Preu opcional (en cèntims). Mai un valor inventat: NULL = "consulta'ns".
  price_cents    integer check (price_cents is null or price_cents >= 0),
  media_asset_id uuid references public.media_assets (id) on delete set null,
  status         text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  sort_order     integer not null default 0,
  published_at   timestamptz,
  created_by     uuid references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index floral_products_category_idx on public.floral_products (category_id);
create index floral_products_status_idx on public.floral_products (status);
create trigger floral_products_updated_at before update on public.floral_products
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------------------------
-- promotions i news
-- ---------------------------------------------------------------------------------------------
create table public.promotions (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 1 and 120),
  body           text not null check (char_length(body) between 1 and 600),
  product_id     uuid references public.floral_products (id) on delete set null,
  media_asset_id uuid references public.media_assets (id) on delete set null,
  starts_on      date,
  ends_on        date,
  status         text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at   timestamptz,
  created_by     uuid references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on),
  check (status <> 'published' or published_at is not null)
);
create index promotions_status_idx on public.promotions (status);
create trigger promotions_updated_at before update on public.promotions
  for each row execute function private.set_updated_at();

create table public.news (
  id             uuid primary key default gen_random_uuid(),
  kind           text not null default 'novetat' check (kind in ('novetat', 'promocio', 'flor-del-moment')),
  title          text not null check (char_length(title) between 1 and 120),
  body           text not null check (char_length(body) between 1 and 1000),
  media_asset_id uuid references public.media_assets (id) on delete set null,
  valid_until    date,
  status         text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at   timestamptz,
  created_by     uuid references auth.users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index news_status_idx on public.news (status);
create trigger news_updated_at before update on public.news
  for each row execute function private.set_updated_at();
